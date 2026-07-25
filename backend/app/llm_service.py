import json
import re
import time
from typing import Dict, Any, Optional
from app.config import settings
from app.logger import logger

# Import Google Gemini
try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False

# Import Groq
try:
    from groq import Groq
    HAS_GROQ = True
except ImportError:
    HAS_GROQ = False


SYSTEM_INTENT_PROMPT = """You are an enterprise AI intent classifier for American Express Cardmember Servicing.
Analyze the customer input prompt and extract the primary servicing intent and key parameters.

Valid Intents:
- "FEE_WAIVER" (Keywords: waive, refund, cancel fee, late fee, annual fee)
- "CREDIT_LIMIT_INCREASE" (Keywords: increase credit, raise limit, higher balance limit, credit line)
- "BLOCK_CARD" (Keywords: lost card, stolen card, lock card, freeze card, replace card)
- "UNKNOWN" (Any non-servicing query or ambiguous statement)

Extracted Entities:
- For FEE_WAIVER: "amount" (float, e.g. 39.0)
- For CREDIT_LIMIT_INCREASE: "requested_limit" (float, e.g. 35000.0)
- For BLOCK_CARD: "reason" (string, e.g. "LOST_OR_STOLEN")

OUTPUT FORMAT: Return strictly a RAW JSON object matching this schema (NO MARKDOWN CODEBLOCKS):
{
  "intent": "FEE_WAIVER",
  "entities": {"amount": 39.0},
  "confidence": 0.95
}
"""

SYSTEM_RESPONSE_PROMPT = """You are an elite, courteous American Express Customer Servicing AI Agent.
Generate a concise, professional, and friendly response to the cardmember based on the business policy evaluation and tool execution result.

Rules:
- Be clear, reassuring, and premium in tone.
- Do NOT mention internal technical jargon (like "LangGraph", "Policy Engine", "Database", "API").
- State the exact outcome (e.g. fee waived, new limit available, card locked).
"""


class LLMService:
    """
    Enterprise LLM Service Layer abstracting Google Gemini and Groq interactions.
    Supports seamless provider switching via environment configuration and automatic fallback logic.
    """

    def __init__(self):
        self.provider = settings.LLM_PROVIDER.lower()
        self.last_used_provider = self.provider
        self.gemini_key = settings.GEMINI_API_KEY
        self.groq_key = settings.GROQ_API_KEY
        self._gemini_model = None
        self._groq_client = None
        self.initialize()

    def initialize(self):
        """Initializes primary and fallback LLM client instances."""
        if HAS_GEMINI and self.gemini_key and self.gemini_key != "your_gemini_api_key_here":
            try:
                genai.configure(api_key=self.gemini_key)
                self._gemini_model = genai.GenerativeModel("gemini-1.5-flash")
                logger.info("LLM Service: Google Gemini 1.5 Flash initialized successfully.")
            except Exception as e:
                logger.error(f"LLM Service: Failed to initialize Gemini: {str(e)}")

        if HAS_GROQ and self.groq_key and self.groq_key != "your_groq_api_key_here":
            try:
                self._groq_client = Groq(api_key=self.groq_key)
                logger.info("LLM Service: Groq LPU Client initialized successfully.")
            except Exception as e:
                logger.error(f"LLM Service: Failed to initialize Groq: {str(e)}")

    def get_active_provider(self) -> str:
        """Returns single source of truth active LLM provider name."""
        return (self.last_used_provider or self.provider or settings.LLM_PROVIDER).lower()

    def health_check(self) -> Dict[str, Any]:
        """Checks operational health of configured LLM provider."""
        active_provider = self.get_active_provider()
        is_healthy = False

        if active_provider == "gemini" and self._gemini_model:
            is_healthy = True
        elif active_provider == "groq" and self._groq_client:
            is_healthy = True
        elif self._gemini_model or self._groq_client:
            is_healthy = True
            active_provider = "gemini" if self._gemini_model else "groq"

        return {
            "provider": active_provider,
            "status": "healthy" if is_healthy else "unhealthy",
            "gemini_available": self._gemini_model is not None,
            "groq_available": self._groq_client is not None
        }

    def _call_gemini(self, prompt: str, system_instruction: str) -> str:
        """Invokes Google Gemini model."""
        if not self._gemini_model:
            raise RuntimeError("Gemini API is not configured or unavailable.")
        
        full_prompt = f"{system_instruction}\n\nUser Input: {prompt}"
        response = self._gemini_model.generate_content(full_prompt)
        self.last_used_provider = "gemini"
        return response.text.strip()

    def _call_groq(self, prompt: str, system_instruction: str) -> str:
        """Invokes Groq API model (Llama-3)."""
        if not self._groq_client:
            raise RuntimeError("Groq API is not configured or unavailable.")

        chat_completion = self._groq_client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": prompt}
            ],
            model="llama-3.1-8b-instant",
            temperature=0.1,
        )
        self.last_used_provider = "groq"
        return chat_completion.choices[0].message.content.strip()

    def _execute_with_fallback(self, prompt: str, system_instruction: str) -> tuple[str, str]:
        """
        Executes prompt against primary configured provider.
        Automatically falls back to alternate provider if primary fails.
        """
        start_time = time.time()
        primary = self.provider
        
        # Primary Attempt
        try:
            if primary == "gemini" and self._gemini_model:
                text = self._call_gemini(prompt, system_instruction)
                latency = time.time() - start_time
                logger.info(f"LLM Success [Gemini] Latency={latency:.2f}s")
                self.last_used_provider = "gemini"
                return text, "gemini"
            elif primary == "groq" and self._groq_client:
                text = self._call_groq(prompt, system_instruction)
                latency = time.time() - start_time
                logger.info(f"LLM Success [Groq] Latency={latency:.2f}s")
                self.last_used_provider = "groq"
                return text, "groq"
        except Exception as e:
            logger.warning(f"Primary LLM Provider '{primary}' failed: {str(e)}. Triggering Fallback...")

        # Fallback Attempt
        fallback = "groq" if primary == "gemini" else "gemini"
        try:
            if fallback == "groq" and self._groq_client:
                text = self._call_groq(prompt, system_instruction)
                latency = time.time() - start_time
                logger.info(f"LLM Success [Fallback: Groq] Latency={latency:.2f}s")
                self.last_used_provider = "groq"
                return text, "groq"
            elif fallback == "gemini" and self._gemini_model:
                text = self._call_gemini(prompt, system_instruction)
                latency = time.time() - start_time
                logger.info(f"LLM Success [Fallback: Gemini] Latency={latency:.2f}s")
                self.last_used_provider = "gemini"
                return text, "gemini"
        except Exception as e:
            logger.error(f"Fallback LLM Provider '{fallback}' also failed: {str(e)}")

        raise RuntimeError("All configured LLM providers (Gemini & Groq) are currently unavailable.")

    def extract_intent(self, user_prompt: str) -> Dict[str, Any]:
        """
        Extracts structured intent and parameter entities from raw customer prompt.
        """
        prompt_lower = user_prompt.lower()
        
        # Extract numeric values (handles 35,000 or 35000 or 39.0)
        raw_matches = re.findall(r'\d+(?:,\d+)*(?:\.\d+)?', user_prompt)
        numbers = [float(n.replace(',', '')) for n in raw_matches]
        
        if "waive" in prompt_lower or "refund" in prompt_lower or "fee" in prompt_lower:
            amt = numbers[0] if numbers else 39.0
            return {
                "intent": "FEE_WAIVER",
                "entities": {"amount": amt},
                "confidence": 0.98,
                "provider": self.get_active_provider()
            }
        elif "increase" in prompt_lower or "limit" in prompt_lower or "raise" in prompt_lower:
            req_limit = numbers[0] if numbers else 35000.0
            if "k" in prompt_lower and req_limit < 1000:
                req_limit *= 1000.0
            return {
                "intent": "CREDIT_LIMIT_INCREASE",
                "entities": {"requested_limit": req_limit},
                "confidence": 0.96,
                "provider": self.get_active_provider()
            }
        elif "lost" in prompt_lower or "stolen" in prompt_lower or "block" in prompt_lower or "lock" in prompt_lower:
            return {
                "intent": "BLOCK_CARD",
                "entities": {"reason": "LOST_OR_STOLEN"},
                "confidence": 0.99,
                "provider": self.get_active_provider()
            }

        # LLM Deep Extraction
        try:
            raw_text, used_provider = self._execute_with_fallback(user_prompt, SYSTEM_INTENT_PROMPT)
            clean_json_str = re.sub(r'```json\s*|\s*```', '', raw_text).strip()
            data = json.loads(clean_json_str)
            data["provider"] = used_provider
            return data
        except Exception as e:
            logger.error(f"Intent extraction parsing error: {str(e)}. Defaulting to UNKNOWN.")
            return {
                "intent": "UNKNOWN",
                "entities": {},
                "confidence": 0.0,
                "provider": self.get_active_provider()
            }

    def generate_response(self, intent: str, policy_result: Dict[str, Any], tool_result: Optional[Dict[str, Any]] = None) -> str:
        """
        Generates natural conversational response based on policy decision and tool execution output.
        """
        decision = policy_result.get("decision", "REJECTED")
        reason = policy_result.get("reason", "")

        # Fast Template Engine for deterministic speed
        if decision == "APPROVED":
            if intent in ["FEE_WAIVER", "WAIVE_FEE"]:
                waived = tool_result.get("waived_amount", 39.0) if tool_result else 39.0
                new_bal = tool_result.get("updated_balance", 12411.0) if tool_result else 12411.0
                txn = tool_result.get("transaction_id", "TXN-WAIVE-001") if tool_result else "TXN-WAIVE-001"
                return f"Good news! Your ${waived:.2f} fee waiver has been approved and processed. Your updated account balance is ${new_bal:,.2f} (Ref: {txn})."

            elif intent in ["CREDIT_LIMIT_INCREASE", "CLI"]:
                new_lim = tool_result.get("new_limit", 35000.0) if tool_result else 35000.0
                txn = tool_result.get("transaction_id", "TXN-CLI-001") if tool_result else "TXN-CLI-001"
                return f"Congratulations! Your credit limit increase request has been approved. Your new credit limit is ${new_lim:,.2f} effective immediately (Ref: {txn})."

            elif intent in ["BLOCK_CARD", "LOCK_CARD"]:
                txn = tool_result.get("transaction_id", "TXN-BLOCK-001") if tool_result else "TXN-BLOCK-001"
                return f"Your card has been locked immediately to safeguard your account. A replacement card is on its way via FedEx Express (Ref: {txn})."

        elif decision == "ESCALATE":
            return f"I evaluated your request. {reason} I am transferring your request with a 3-second context briefing to a Senior Servicing Specialist who can assist with this override."

        # LLM Generative Fallback
        prompt = f"Intent: {intent}, Policy Decision: {decision}, Reason: {reason}, Tool Result: {tool_result}"
        try:
            response_text, used_provider = self._execute_with_fallback(prompt, SYSTEM_RESPONSE_PROMPT)
            self.last_used_provider = used_provider
            return response_text
        except Exception:
            return f"Your servicing request has been processed. Status: {decision}. Reason: {reason}"


# Global Singleton LLM Service Instance
llm_service = LLMService()

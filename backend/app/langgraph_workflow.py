import time
from typing import TypedDict, Dict, Any, Optional
from langgraph.graph import StateGraph, END
from app.llm_service import llm_service
from app.policy_engine import evaluate_policy
from app import mock_services
from app.database import SessionLocal
from app.crud import create_rich_audit_log, create_chat_session
from app.config import settings
from app.logger import logger


class ServicingState(TypedDict):
    """
    Strongly typed state schema for the SentinelServicing orchestration graph.
    Includes llm_provider to maintain provider audit traceability across all nodes.
    """
    customer_request: str
    user_id: str
    session_id: str
    intent: str
    entities: Dict[str, Any]
    policy_result: Dict[str, Any]
    tool_result: Optional[Dict[str, Any]]
    final_response: str
    escalation_summary: Optional[Dict[str, Any]]
    workflow_status: str  # "APPROVED", "ESCALATED", "REJECTED"
    llm_provider: str     # "gemini" or "groq"
    execution_time: float


# Node 1: Intent & Entity Extraction Node
def intent_extraction_node(state: ServicingState) -> Dict[str, Any]:
    """
    Invokes LLM Service layer to classify customer intent and extract parameter entities.
    Captures exact executing LLM provider into workflow state.
    """
    logger.info(f"LangGraph [IntentNode]: Processing request: '{state['customer_request']}'")
    extraction = llm_service.extract_intent(state["customer_request"])
    executing_provider = llm_service.get_active_provider()
    return {
        "intent": extraction.get("intent", "UNKNOWN"),
        "entities": extraction.get("entities", {}),
        "llm_provider": executing_provider
    }


# Node 2: Deterministic Policy Evaluation Node
def policy_evaluation_node(state: ServicingState) -> Dict[str, Any]:
    """
    Queries current cardmember account state and passes params to Policy Engine.
    """
    logger.info(f"LangGraph [PolicyNode]: Evaluating rules for Intent='{state['intent']}', Entities={state['entities']}")
    
    db = SessionLocal()
    try:
        user_ctx = mock_services.get_account_summary(db, state.get("user_id"))
    finally:
        db.close()

    policy_res = evaluate_policy(
        intent=state["intent"],
        request_data=state["entities"],
        user_context=user_ctx
    )

    decision = policy_res.get("decision", "REJECTED")
    return {
        "policy_result": policy_res,
        "workflow_status": decision
    }


# Node 3: Mock Banking Tool Execution Node (APPROVED Flow)
def tool_execution_node(state: ServicingState) -> Dict[str, Any]:
    """
    Executes mock banking backend write operations when policy checks pass.
    """
    intent = state["intent"]
    entities = state["entities"]
    user_id = state.get("user_id", "")
    provider = state.get("llm_provider") or llm_service.get_active_provider()
    
    logger.info(f"LangGraph [ToolNode]: Executing write API for Intent='{intent}' [Provider: {provider}]")
    db = SessionLocal()
    tool_res = None
    txn_id = None
    try:
        if intent in ["FEE_WAIVER", "WAIVE_FEE"]:
            amount = float(entities.get("amount", 39.0))
            tool_res = mock_services.waive_fee(db, user_id=user_id, amount=amount)
            txn_id = tool_res.get("transaction_id")
        elif intent in ["CREDIT_LIMIT_INCREASE", "CLI"]:
            requested_limit = float(entities.get("requested_limit", 35000.0))
            tool_res = mock_services.increase_credit_limit(db, user_id=user_id, new_limit=requested_limit)
            txn_id = tool_res.get("transaction_id")
        elif intent in ["BLOCK_CARD", "LOCK_CARD"]:
            reason = str(entities.get("reason", "LOST_OR_STOLEN"))
            tool_res = mock_services.block_card(db, user_id=user_id, reason=reason)
            txn_id = tool_res.get("transaction_id")
            
        # Record Rich Audit Log with actual executing provider
        if state.get("session_id"):
            create_rich_audit_log(
                db=db,
                session_id=state["session_id"],
                user_id=user_id,
                user_prompt=state["customer_request"],
                intent=intent,
                entities=entities,
                rule_evaluated=state["policy_result"].get("rule", "AUTOMATED_TOOL"),
                status="APPROVED",
                decision_reason=f"Executed {intent} transaction {txn_id}",
                llm_provider=provider,
                tool_executed=txn_id,
                is_escalated=False,
                is_override=False,
                execution_time=state.get("execution_time", 0.0)
            )
    except Exception as e:
        logger.error(f"Tool execution error: {str(e)}")
        tool_res = {"success": False, "error": str(e)}
    finally:
        db.close()

    return {"tool_result": tool_res}


# Node 4: Human Agent Escalation Node (ESCALATED Flow)
def escalation_node(state: ServicingState) -> Dict[str, Any]:
    """
    Constructs structured 3-Second Human Agent Briefing Digest when policy limits are exceeded.
    """
    logger.info(f"LangGraph [EscalationNode]: Building 3-Sec Briefing Packet for Session {state.get('session_id')}")
    policy_res = state["policy_result"]
    provider = state.get("llm_provider") or llm_service.get_active_provider()
    
    digest = {
        "status": "ESCALATED",
        "summary": {
            "session_id": state.get("session_id", ""),
            "customer_request": state["customer_request"],
            "intent": state["intent"],
            "entities": state["entities"],
            "policy_rule": policy_res.get("rule", "UNKNOWN_POLICY"),
            "reason": policy_res.get("reason", "Threshold exceeded."),
            "recommended_action": "Senior Specialist Review & Manual Override"
        }
    }

    # Record Escalation Rich Audit Log with actual executing provider
    if state.get("session_id"):
        db = SessionLocal()
        try:
            create_rich_audit_log(
                db=db,
                session_id=state["session_id"],
                user_id=state.get("user_id"),
                user_prompt=state["customer_request"],
                intent=state.get("intent"),
                entities=state.get("entities"),
                rule_evaluated=policy_res.get("rule", "POLICY_EXCEPTION"),
                status="ESCALATED",
                decision_reason=policy_res.get("reason", "Escalated to human agent portal."),
                llm_provider=provider,
                tool_executed=None,
                is_escalated=True,
                is_override=False,
                execution_time=state.get("execution_time", 0.0)
            )
        finally:
            db.close()

    return {
        "escalation_summary": digest,
        "tool_result": None
    }


# Node 5: Response Generation Node
def response_generation_node(state: ServicingState) -> Dict[str, Any]:
    """
    Invokes LLM Service layer to generate conversational natural language response.
    Records audit log if status is REJECTED (since REJECTED bypasses tool_node and escalation_node).
    """
    logger.info(f"LangGraph [ResponseNode]: Generating customer response for Status='{state['workflow_status']}'")
    provider = state.get("llm_provider") or llm_service.get_active_provider()

    if state["workflow_status"] == "REJECTED" and state.get("session_id"):
        db = SessionLocal()
        try:
            policy_res = state.get("policy_result", {})
            create_rich_audit_log(
                db=db,
                session_id=state["session_id"],
                user_id=state.get("user_id"),
                user_prompt=state["customer_request"],
                intent=state.get("intent"),
                entities=state.get("entities"),
                rule_evaluated=policy_res.get("rule", "REJECTED_POLICY"),
                status="REJECTED",
                decision_reason=policy_res.get("reason", "Request rejected by enterprise policy engine."),
                llm_provider=provider,
                tool_executed=None,
                is_escalated=False,
                is_override=False,
                execution_time=state.get("execution_time", 0.0)
            )
        finally:
            db.close()

    response_text = llm_service.generate_response(
        intent=state["intent"],
        policy_result=state["policy_result"],
        tool_result=state.get("tool_result")
    )
    return {"final_response": response_text}


# Conditional Edge Router
def policy_routing_decision(state: ServicingState) -> str:
    """
    Conditional edge router determining workflow execution path based on Policy Engine decision.
    """
    status = state["workflow_status"]
    if status == "APPROVED":
        return "tool_node"
    elif status == "ESCALATE":
        return "escalation_node"
    else:
        return "response_node"


# Build & Compile StateGraph Workflow
def build_servicing_workflow():
    """
    Constructs and compiles the stateful LangGraph workflow engine.
    """
    graph = StateGraph(ServicingState)

    # Add Execution Nodes
    graph.add_node("intent_node", intent_extraction_node)
    graph.add_node("policy_node", policy_evaluation_node)
    graph.add_node("tool_node", tool_execution_node)
    graph.add_node("escalation_node", escalation_node)
    graph.add_node("response_node", response_generation_node)

    # Set Entry Point
    graph.set_entry_point("intent_node")

    # Add Fixed Edge
    graph.add_edge("intent_node", "policy_node")

    # Add Conditional Edges from Policy Node
    graph.add_conditional_edges(
        "policy_node",
        policy_routing_decision,
        {
            "tool_node": "tool_node",
            "escalation_node": "escalation_node",
            "response_node": "response_node"
        }
    )

    # Add Edges to Response Node & END
    graph.add_edge("tool_node", "response_node")
    graph.add_edge("escalation_node", "response_node")
    graph.add_edge("response_node", END)

    return graph.compile()


# Compiled Singleton Workflow Instance
servicing_workflow = build_servicing_workflow()


def process_servicing_workflow(user_prompt: str, user_id: Optional[str] = None) -> Dict[str, Any]:
    """
    Executes the complete end-to-end servicing workflow for a customer request.
    """
    start_time = time.time()
    
    db = SessionLocal()
    session_id = ""
    try:
        user_summary = mock_services.get_account_summary(db, user_id)
        current_user_id = user_summary["user_id"]
        chat_session = create_chat_session(db, current_user_id)
        session_id = chat_session.id
    except Exception as e:
        logger.error(f"Error initializing chat session: {str(e)}")
        current_user_id = user_id or "demo_user"
    finally:
        db.close()

    initial_state: ServicingState = {
        "customer_request": user_prompt,
        "user_id": current_user_id,
        "session_id": session_id,
        "intent": "",
        "entities": {},
        "policy_result": {},
        "tool_result": None,
        "final_response": "",
        "escalation_summary": None,
        "workflow_status": "PENDING",
        "llm_provider": llm_service.get_active_provider(),
        "execution_time": 0.0
    }

    try:
        final_state = servicing_workflow.invoke(initial_state)
        elapsed = round(time.time() - start_time, 4)
        final_state["execution_time"] = elapsed
        logger.info(f"Completed Servicing Workflow in {elapsed:.3f}s - Status: [{final_state['workflow_status']}] Provider: [{final_state.get('llm_provider')}]")
        return final_state
    except Exception as e:
        logger.error(f"Servicing Workflow execution error: {str(e)}")
        return {
            "customer_request": user_prompt,
            "user_id": current_user_id,
            "session_id": session_id,
            "intent": "UNKNOWN",
            "entities": {},
            "policy_result": {"decision": "REJECTED", "reason": f"System execution error: {str(e)}"},
            "tool_result": None,
            "final_response": f"I encountered a system issue processing your request: {str(e)}. Please try again.",
            "escalation_summary": None,
            "workflow_status": "ERROR",
            "llm_provider": llm_service.get_active_provider(),
            "execution_time": round(time.time() - start_time, 4)
        }


def process_agent_override(
    session_id: str,
    intent: str,
    entities: Dict[str, Any],
    user_id: Optional[str] = None,
    override_reason: str = "Manual approval by senior support specialist"
) -> Dict[str, Any]:
    """
    Executes a 1-Click Human Agent Override for an escalated request.
    Runs backend write tool APIs, generates rich audit log, and constructs updated response.
    """
    start_time = time.time()
    db = SessionLocal()
    try:
        user_summary = mock_services.get_account_summary(db, user_id)
        target_user_id = user_summary["user_id"]
        
        tool_res = None
        txn_id = None
        if intent in ["FEE_WAIVER", "WAIVE_FEE"]:
            amt = float(entities.get("amount", 500.0))
            tool_res = mock_services.waive_fee(db, user_id=target_user_id, amount=amt)
            txn_id = tool_res.get("transaction_id")
        elif intent in ["CREDIT_LIMIT_INCREASE", "CLI"]:
            req_limit = float(entities.get("requested_limit", 45000.0))
            tool_res = mock_services.increase_credit_limit(db, user_id=target_user_id, new_limit=req_limit)
            txn_id = tool_res.get("transaction_id")
        elif intent in ["BLOCK_CARD", "LOCK_CARD"]:
            reason = str(entities.get("reason", "LOST_OR_STOLEN"))
            tool_res = mock_services.block_card(db, user_id=target_user_id, reason=reason)
            txn_id = tool_res.get("transaction_id")

        policy_res = {
            "decision": "APPROVED",
            "rule": "HUMAN_AGENT_OVERRIDE",
            "reason": f"Approved via Senior Agent Override: {override_reason}",
            "requires_escalation": False
        }

        elapsed = round(time.time() - start_time, 4)
        active_provider = llm_service.get_active_provider()

        # Create Rich Override Audit Log with actual active provider
        if session_id:
            create_rich_audit_log(
                db=db,
                session_id=session_id,
                user_id=target_user_id,
                user_prompt=f"Override for {intent}",
                intent=intent,
                entities=entities,
                rule_evaluated="HUMAN_AGENT_OVERRIDE",
                status="OVERRIDDEN_PASS",
                decision_reason=f"Override Approved by Senior Specialist: {override_reason}",
                llm_provider=active_provider,
                tool_executed=txn_id,
                is_escalated=False,
                is_override=True,
                execution_time=elapsed
            )

        # Generate Agent Response
        final_text = llm_service.generate_response(
            intent=intent,
            policy_result=policy_res,
            tool_result=tool_res
        )

        logger.info(f"Human Agent Override Executed Successfully for Session {session_id} - Ref: {txn_id}")

        return {
            "customer_request": f"Override for {intent}",
            "user_id": target_user_id,
            "session_id": session_id,
            "intent": intent,
            "entities": entities,
            "policy_result": policy_res,
            "tool_result": tool_res,
            "final_response": f"Update from Senior Support Specialist: {final_text}",
            "escalation_summary": None,
            "workflow_status": "APPROVED",
            "llm_provider": active_provider,
            "execution_time": elapsed
        }
    finally:
        db.close()

import React, { useState, useEffect } from "react";
import Head from "next/head";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ChatWindow } from "../components/ChatWindow";
import { MessageItem } from "../components/ChatMessage";
import { CustomerSummaryCard } from "../components/CustomerSummaryCard";
import { PolicyDecisionCard } from "../components/PolicyDecisionCard";
import { EscalationSummaryCard } from "../components/EscalationSummaryCard";
import { ExplainabilityPanel } from "../components/ExplainabilityPanel";
import {
  WorkflowProgressWidget,
  IntentDetectionWidget,
  ExecutionMetricsWidget,
  SystemHealthWidget,
  QuickStatisticsWidget,
  RecentActivityWidget,
  ActivityItem,
} from "../components/widgets";
import {
  fetchAccountSummary,
  fetchLLMHealth,
  executeWorkflow,
  executeOverride,
  AccountSummary,
  WorkflowResponse,
} from "../services/api";

export default function Home() {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [account, setAccount] = useState<AccountSummary | null>(null);
  const [latestWorkflow, setLatestWorkflow] = useState<WorkflowResponse | null>(null);
  const [llmProvider, setLlmProvider] = useState<string>("UNKNOWN");
  const [loading, setLoading] = useState<boolean>(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Statistics counters
  const [totalRequests, setTotalRequests] = useState<number>(0);
  const [approvedCount, setApprovedCount] = useState<number>(0);
  const [escalatedCount, setEscalatedCount] = useState<number>(0);
  const [overrideCount, setOverrideCount] = useState<number>(0);

  // Live Activity Log Feed
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  // Load Customer Account Summary & LLM Health Provider Status
  const loadInitialData = async () => {
    try {
      setBackendError(null);
      const [accData, healthData] = await Promise.all([
        fetchAccountSummary(),
        fetchLLMHealth(),
      ]);
      setAccount(accData);
      if (healthData && healthData.provider) {
        setLlmProvider(healthData.provider);
      }
    } catch (err: any) {
      console.error("Failed to load initial application data:", err);
      setBackendError("Unable to connect to backend service. Please start FastAPI on port 8000.");
      setLlmProvider("UNKNOWN");
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const addActivity = (title: string, type: "APPROVED" | "ESCALATED" | "OVERRIDE" | "INFO") => {
    const newAct: ActivityItem = {
      id: Date.now().toString(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      title,
      type,
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: MessageItem = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await executeWorkflow(text, account?.user_id);
      setLatestWorkflow(response);

      // Increment stats
      setTotalRequests((prev) => prev + 1);
      if (response.workflow_status === "APPROVED") {
        setApprovedCount((prev) => prev + 1);
        addActivity(`${response.intent} Approved`, "APPROVED");
      } else if (response.workflow_status === "ESCALATE") {
        setEscalatedCount((prev) => prev + 1);
        addActivity(`${response.intent} Escalated`, "ESCALATED");
      }

      const botMsg: MessageItem = {
        id: (Date.now() + 1).toString(),
        sender: "bot",
        text: response.final_response,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: response.workflow_status as any,
        toolResult: response.tool_result,
      };

      setMessages((prev) => [...prev, botMsg]);

      // Re-fetch updated account balances and LLM health
      if (response.tool_result) {
        await loadInitialData();
      }
    } catch (err: any) {
      console.error("Error processing workflow:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOverride = async (summaryPayload: any) => {
    setLoading(true);
    try {
      const overrideRes = await executeOverride({
        session_id: summaryPayload.session_id || latestWorkflow?.session_id || "",
        intent: summaryPayload.intent,
        entities: summaryPayload.entities,
        user_id: account?.user_id,
        override_reason: "Manual approval by Senior Support Specialist",
      });

      // Update Latest Workflow State (Replaces Escalation Card with APPROVED)
      setLatestWorkflow(overrideRes);
      setOverrideCount((prev) => prev + 1);
      addActivity(`${overrideRes.intent} Override Approved`, "OVERRIDE");

      // Append Agent Override Response to Chat
      const agentMsg: MessageItem = {
        id: Date.now().toString(),
        sender: "bot",
        text: overrideRes.final_response,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: "APPROVED",
        toolResult: overrideRes.tool_result,
      };

      setMessages((prev) => [...prev, agentMsg]);

      // Refresh Account Summary & LLM Provider Status
      await loadInitialData();
      showToast("✅ Senior Agent Override Executed Successfully!");
    } catch (err: any) {
      console.error("Override execution failed:", err);
      showToast("❌ Failed to execute agent override.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>SentinelServicing — American Express AI Servicing Dashboard</title>
        <meta name="description" content="AI Servicing Agent for American Express Hackathon" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen flex flex-col bg-slate-100 relative">
        <Navbar provider={llmProvider} />

        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white border border-slate-700 px-4 py-3 rounded-lg shadow-xl text-xs font-semibold flex items-center space-x-2 animate-bounce">
            <span>{toastMessage}</span>
          </div>
        )}

        {backendError && (
          <div className="bg-rose-600 text-white text-xs px-4 py-2 text-center font-medium shadow-inner flex items-center justify-center space-x-2">
            <span>⚠️ {backendError}</span>
            <button
              onClick={loadInitialData}
              className="underline font-bold hover:text-slate-200 ml-2"
            >
              Retry Connection
            </button>
          </div>
        )}

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Master Split Screen Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Panel: Customer AI Assistant (7 Columns) */}
            <div className="lg:col-span-7 space-y-4">
              <ChatWindow messages={messages} onSend={handleSendMessage} loading={loading} />
              <WorkflowProgressWidget workflow={latestWorkflow} loading={loading} />
              <RecentActivityWidget activities={activities} />
              <ExplainabilityPanel workflow={latestWorkflow} sessionId={latestWorkflow?.session_id || null} />
            </div>

            {/* Right Panel: Agent & Policy Control Dashboard (5 Columns) */}
            <div className="lg:col-span-5 space-y-4">
              <CustomerSummaryCard account={account} />
              <PolicyDecisionCard workflow={latestWorkflow} />
              <EscalationSummaryCard workflow={latestWorkflow} onOverride={handleOverride} />
              <IntentDetectionWidget workflow={latestWorkflow} />
              <ExecutionMetricsWidget workflow={latestWorkflow} provider={llmProvider} />
              <QuickStatisticsWidget
                totalRequests={totalRequests}
                approvedCount={approvedCount}
                escalatedCount={escalatedCount}
                overrideCount={overrideCount}
              />
              <SystemHealthWidget isOnline={!backendError} provider={llmProvider} />
            </div>
          </div>
        </main>

        <Footer
          status={latestWorkflow?.workflow_status || (account ? "ONLINE" : "OFFLINE")}
          provider={llmProvider}
          executionTime={latestWorkflow?.execution_time || 0}
        />
      </div>
    </>
  );
}

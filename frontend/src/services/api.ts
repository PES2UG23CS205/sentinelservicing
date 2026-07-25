import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Interceptor to attach Authorization Bearer Token
apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("sentinel_auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: "CUSTOMER" | "AGENT" | "SENIOR_AGENT" | "ADMIN";
  department: string;
  card_tier: string;
  credit_limit: number;
  current_balance: number;
  status: string;
}

export interface AccountSummary {
  user_id: string;
  name: string;
  email: string;
  card_tier: string;
  credit_limit: number;
  current_balance: number;
  available_credit: number;
  card_status: string;
}

export interface WorkflowResponse {
  customer_request: string;
  user_id: string;
  session_id: string;
  intent: string;
  entities: Record<string, any>;
  policy_result: {
    decision: "APPROVED" | "ESCALATE" | "REJECTED";
    rule: string;
    reason: string;
    requires_escalation: boolean;
  };
  tool_result?: {
    success: boolean;
    transaction_id?: string;
    waived_amount?: number;
    updated_balance?: number;
    new_limit?: number;
    previous_limit?: number;
    card_status?: string;
    timestamp?: string;
  } | null;
  final_response: string;
  escalation_summary?: {
    status: string;
    summary: {
      session_id?: string;
      customer_request: string;
      intent: string;
      entities: Record<string, any>;
      policy_rule: string;
      reason: string;
      recommended_action: string;
    };
  } | null;
  workflow_status: "APPROVED" | "ESCALATE" | "REJECTED" | "ERROR";
  llm_provider?: string;
  execution_time: number;
}

export interface OverridePayload {
  session_id: string;
  intent: string;
  entities: Record<string, any>;
  user_id?: string;
  override_reason?: string;
}

export interface LLMHealthResponse {
  provider: string;
  status: string;
  gemini_available: boolean;
  groq_available: boolean;
}

export interface AuditLogItem {
  id: string;
  session_id: string;
  user_id?: string;
  user_prompt?: string;
  intent?: string;
  entities?: string;
  rule_evaluated: string;
  status: string;
  decision_reason: string;
  llm_provider?: string;
  tool_executed?: string;
  execution_time: number;
  hash_sha256: string;
  timestamp: string;
}

export interface AuditLogsResponse {
  total_returned: number;
  offset: number;
  limit: number;
  logs: AuditLogItem[];
}

export interface AuditStatisticsResponse {
  total_workflows: number;
  approved_count: number;
  escalated_count: number;
  override_count: number;
  rejected_count: number;
  avg_execution_time: number;
  gemini_usage: number;
  groq_usage: number;
  success_rate_pct: number;
  intent_distribution: Record<string, number>;
}

export interface WorkflowExplanation {
  session_id: string;
  status: string;
  section_1_intent: {
    prompt: string;
    intent: string;
    confidence: string;
    entities: Record<string, any>;
    extraction_method: string;
  };
  section_2_policy: {
    rule_evaluated: string;
    threshold: string;
    customer_request_value: string;
    pass_fail_explanation: string;
  };
  section_3_workflow: {
    stages: string[];
    completed_stage: string;
  };
  section_4_tool: {
    selected_tool: string;
    transaction_id: string;
    success: boolean;
    execution_time: string;
  };
  section_5_llm: {
    provider: string;
    selection_reason: string;
    latency: string;
  };
  section_6_decision_summary: {
    status: string;
    explanation: string;
  };
  section_7_human_override: {
    is_override: boolean;
    override_agent: string;
    reason: string;
  };
  section_8_risk: {
    level: "LOW" | "MEDIUM" | "HIGH";
    reasoning: string;
  };
  section_9_compliance: {
    audit_log_id: string;
    sha256_hash: string;
    policy_version: string;
    timestamp: string;
  };
}

export interface OpsHealthResponse {
  status: string;
  backend: string;
  database: string;
  langgraph_engine: string;
  active_provider: string;
  gemini_available: boolean;
  groq_available: boolean;
  active_alerts: { id: string; level: string; message: string }[];
  timestamp: number;
}

export interface OpsMetricsResponse {
  requests_per_minute: number;
  avg_latency: number;
  success_rate_pct: number;
  escalation_rate_pct: number;
  override_rate_pct: number;
  rejection_rate_pct: number;
  queue_depth: {
    running: number;
    escalated: number;
    completed: number;
  };
}

export interface ActiveWorkflowItem {
  workflow_id: string;
  customer: string;
  intent: string;
  status: string;
  current_stage: string;
  assigned_agent: string;
  execution_time: string;
  provider: string;
  timestamp: string;
}

export interface OpsEventItem {
  id: string;
  timestamp: string;
  type: string;
  event: string;
  details: string;
}

// AUTH API CALLS
export const loginUser = async (email: string, password: string): Promise<{ access_token: string; user: UserProfile }> => {
  const response = await apiClient.post("/auth/login", { email, password });
  if (typeof window !== "undefined") {
    localStorage.setItem("sentinel_auth_token", response.data.access_token);
    localStorage.setItem("sentinel_auth_user", JSON.stringify(response.data.user));
  }
  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  try {
    await apiClient.post("/auth/logout");
  } catch (e) {
    // Ignore error on logout
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("sentinel_auth_token");
      localStorage.removeItem("sentinel_auth_user");
    }
  }
};

export const getCurrentUserProfile = async (): Promise<UserProfile | null> => {
  try {
    const response = await apiClient.get<UserProfile>("/auth/me");
    if (typeof window !== "undefined") {
      localStorage.setItem("sentinel_auth_user", JSON.stringify(response.data));
    }
    return response.data;
  } catch (error) {
    return null;
  }
};

export const getStoredAuthUser = (): UserProfile | null => {
  if (typeof window !== "undefined") {
    const userStr = localStorage.getItem("sentinel_auth_user");
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
  }
  return null;
};

export const fetchAccountSummary = async (userId?: string): Promise<AccountSummary> => {
  try {
    const response = await apiClient.get<AccountSummary>("/servicing/account", {
      params: userId ? { user_id: userId } : {},
    });
    return response.data;
  } catch (error) {
    console.error("API Error fetching account summary:", error);
    throw new Error("Unable to connect to backend servicing API.");
  }
};

export const fetchLLMHealth = async (): Promise<LLMHealthResponse> => {
  try {
    const response = await apiClient.get<LLMHealthResponse>("/llm/health");
    return response.data;
  } catch (error) {
    console.error("API Error fetching LLM health:", error);
    return {
      provider: "UNKNOWN",
      status: "unhealthy",
      gemini_available: false,
      groq_available: false,
    };
  }
};

export const executeWorkflow = async (userPrompt: string, userId?: string): Promise<WorkflowResponse> => {
  try {
    const response = await apiClient.post<WorkflowResponse>("/workflow/process", {
      user_prompt: userPrompt,
      user_id: userId,
    });
    return response.data;
  } catch (error: any) {
    console.error("API Error executing workflow:", error);
    const backendMsg = error.response?.data?.detail || error.message || "Servicing workflow execution error.";
    return {
      customer_request: userPrompt,
      user_id: userId || "",
      session_id: "",
      intent: "ERROR",
      entities: {},
      policy_result: {
        decision: "REJECTED",
        rule: "SYSTEM_ERROR",
        reason: backendMsg,
        requires_escalation: false,
      },
      tool_result: null,
      final_response: `Error: ${backendMsg}`,
      escalation_summary: null,
      workflow_status: "ERROR",
      execution_time: 0,
    };
  }
};

export const executeOverride = async (payload: OverridePayload): Promise<WorkflowResponse> => {
  try {
    const response = await apiClient.post<WorkflowResponse>("/workflow/override", payload);
    return response.data;
  } catch (error: any) {
    console.error("API Error executing agent override:", error);
    const msg = error.response?.data?.detail || "Failed to execute agent override on backend.";
    throw new Error(msg);
  }
};

export const fetchAuditLogs = async (
  intent?: string,
  decision?: string,
  search?: string
): Promise<AuditLogsResponse> => {
  try {
    const params: Record<string, any> = { limit: 100, offset: 0 };
    if (intent) params.intent = intent;
    if (decision) params.decision = decision;
    if (search) params.search = search;
    const response = await apiClient.get<AuditLogsResponse>("/audit/logs", { params });
    return response.data;
  } catch (error) {
    console.error("API Error fetching audit logs:", error);
    return { total_returned: 0, offset: 0, limit: 100, logs: [] };
  }
};

export const fetchAuditStatistics = async (): Promise<AuditStatisticsResponse> => {
  try {
    const response = await apiClient.get<AuditStatisticsResponse>("/audit/statistics");
    return response.data;
  } catch (error) {
    console.error("API Error fetching audit statistics:", error);
    return {
      total_workflows: 0,
      approved_count: 0,
      escalated_count: 0,
      override_count: 0,
      rejected_count: 0,
      avg_execution_time: 0,
      gemini_usage: 0,
      groq_usage: 0,
      success_rate_pct: 0,
      intent_distribution: {},
    };
  }
};

export const fetchWorkflowExplanation = async (sessionId: string): Promise<WorkflowExplanation> => {
  try {
    const response = await apiClient.get<WorkflowExplanation>(`/explain/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error("API Error fetching workflow explanation:", error);
    throw new Error("Unable to fetch decision explanation.");
  }
};

// OPS CENTER MONITORING CALLS
export const fetchOpsHealth = async (): Promise<OpsHealthResponse> => {
  const response = await apiClient.get<OpsHealthResponse>("/monitoring/health");
  return response.data;
};

export const fetchOpsMetrics = async (): Promise<OpsMetricsResponse> => {
  const response = await apiClient.get<OpsMetricsResponse>("/monitoring/live-metrics");
  return response.data;
};

export const fetchActiveWorkflows = async (): Promise<ActiveWorkflowItem[]> => {
  const response = await apiClient.get<{ workflows: ActiveWorkflowItem[] }>("/monitoring/active-workflows");
  return response.data.workflows || [];
};

export const fetchOpsEvents = async (): Promise<OpsEventItem[]> => {
  const response = await apiClient.get<{ events: OpsEventItem[] }>("/monitoring/events");
  return response.data.events || [];
};

export const getCSVExportUrl = (): string => {
  return `${API_BASE_URL}/audit/export-csv`;
};

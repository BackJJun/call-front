export interface LogFullRequest {
    call_id?: string;
    message?: string;
    tenant_id?: string;
    caller_number?: string;
    call_start_time?: string;
    receiver_number?: string;
    current_call_status?: string;
    call_duration_seconds?: string;
}

export interface LogFullResponse {
    message?: string;
    call_end?: string;
    session_id?: string;
    call_number?: string | null;
    call_switch?: string;
}

export interface LogDebugData {
    total_ms: number;
    db_load_ms: number;
    dir_build_ms: number;
    graph_rag_ms: number;
    engine_detail: {
        [key: string]: number;
    };
}

export interface LogItem {
    log_id: number;
    timestamp: string;
    created_at: string;
    elapsed_ms: number;
    user_message: string | null;
    bot_response: string;
    action: string;
    target: string | null;
    call_id: string;
    tenant_id: string;
    session_id: string;
    api_path: string;
    method: string;
    llm_model: string;
    status_code: number;
    elapsed_rag: number;
    debug_data: LogDebugData | null;
    token_usage: any | null;
    error_message: string | null;
    full_request: LogFullRequest;
    full_response: LogFullResponse;
}

export interface LogGroup {
    session_id: string;
    logs: LogItem[];
}

export interface LogListResponse {
    total_sessions: number;
    page: number;
    page_size: number;
    total_pages: number;
    groups: LogGroup[];
}

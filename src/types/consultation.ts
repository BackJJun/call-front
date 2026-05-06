// 상담 관련 타입 정의

/**
 * Call Session 인터페이스
 */
export interface CallSession {
  session_id: number;
  call_id: string;
  receiver_number: string;
  call_start_time: string;
  call_end_time: string | null;
  call_duration_seconds: string | null;
  final_status: string;
  qa_count: number;
  created_at: string;
}

/**
 * Call Q&A History 인터페이스
 */
export interface CallQAHistory {
  id: number;
  call_id: string;
  question: string;
  answer: string;
  response_time: number;
  llm_model: string;
  references_doc_id: string | null;
  reg_date: string;
}

/**
 * Consultation Item 인터페이스 (통합 데이터)
 */
export interface ConsultationItem {
  id: number;
  call_id: string;
  question: string;
  answer: string;
  response_time: number;
  llm_model: string;
  references_doc_id: string | null;
  reg_date: string;
  receiver_number: string;
  call_start_time: string;
  call_duration_seconds: string | null;
  final_status: string;
  qa_count: number;
}

/**
 * Consultation Response 인터페이스 (페이징 포함)
 */
export interface ConsultationResponse {
  items: ConsultationItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}


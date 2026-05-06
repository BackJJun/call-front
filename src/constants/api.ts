/**
 * API 관련 상수
 */

// API Base URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

// API 엔드포인트
export const API_ENDPOINTS = {
  // 문서 관련
  DOCUMENTS: '/documents',
  DOCUMENT_QA: (docId: string) => `/documents/qa/${docId}`,
  DOCUMENT_UPLOAD: '/documents/lang_embedding',
  DOCUMENT_UPLOAD_STREAM: '/documents/lang_embedding/stream',
  DOCUMENT_DOWNLOAD: (docId: string) => `/documents/download/${docId}`,
  DOCUMENT_PREVIEW: (docId: string) => `/documents/preview/${docId}`,
  DOCUMENT_DELETE: (docId: string) => `/documents/delete/${docId}`,
  DOCUMENT_BATCH_DELETE: '/documents/batch-delete',
  DOCUMENT_SEARCH: '/documents/search',

  // 채팅 관련
  WEB_CHAT: '/web_chat/',

  // 대시보드 관련
  DASHBOARD_STATISTICS: '/dashboard/doc',
  DASHBOARD_CALL_API: '/dashboard/call_api',

  // 로그 관련
  LOGS_LIST: '/logs/list',

  // 서비스 관련
  SERVICES_LIST: '/services',

  // 교환원/부서원 관련
  OPERATORS_AGENTS: '/operators/agents',
  CUSTOMERS_LIST: '/customers',
} as const;

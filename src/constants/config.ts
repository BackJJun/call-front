/**
 * 애플리케이션 설정 상수
 */

// PDF.js Worker 설정 - unpkg CDN 사용 (안정적인 대안)
export const PDF_WORKER_SRC = 'https://unpkg.com/pdfjs-dist@5.4.296/build/pdf.worker.min.mjs';

// 파일 업로드 설정
export const FILE_UPLOAD_CONFIG = {
  ACCEPTED_FORMATS: '.pdf,.docx,.xlsx,.txt',
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
  SUPPORTED_EXTENSIONS: ['.pdf', '.docx', '.xlsx', '.txt'] as const,
} as const;

// 로컬 스토리지 키
export const STORAGE_KEYS = {
  THEME: 'theme',
  LANGUAGE: 'language',
} as const;

// 페이지네이션 설정
export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
} as const;


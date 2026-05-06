// 문서 관련 타입 정의

// 문서 파일 타입
export type FileType = 'xlsx' | 'docx' | 'pdf' | 'txt';

// 문서 업로드 상태
export type UploadStatus = 'success' | 'failed' | 'uploading';

// API 응답 문서 인터페이스
export interface APIDocument {
  doc_id: string;
  doc_name: string;
  doc_type: string;
  minio_url: string;
  file_size: number;
  upload_date: string; // ISO 8601 with timezone (예: "2025-10-24T18:14:58.557142+09:00")
  created_at?: string; // 호환성을 위해 유지
  updated_at?: string;
}

// 프론트엔드 문서 인터페이스
export interface Document {
  id: string;
  name: string;
  fileType: FileType;
  uploadDate: string; // ISO 8601 형식
  uploadTime: string; // "오후 1시 24분" 형식
  status: UploadStatus;
  size?: number;
  minioUrl?: string;
}

// API 응답 - 문서 목록
export interface DocumentListResponse {
  documents: APIDocument[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  filters: {
    search_text: string;
    file_type: string;
    start_date: string;
    end_date: string;
  };
}

// API 응답 - 임베딩
export interface EmbeddingResponse {
  content: string;
  filename: string;
  bucket: string;
  size: number;
  bucket_created: boolean;
  embedding_success: boolean;
  text_length: number;
  chunk_count: number;
  doc_id: string;
  saved_chunks: number;
  message?: string; // 중복 문서일 경우
}

// SSE 진행률 응답
export interface EmbeddingProgressEvent {
  step: 'chunking' | 'vector_creation' | 'complete';
  progress: number;
  message: string;
  result?: {
    doc_id: string;
    chunk_count: number;
  };
}

// 문서 미리보기 응답
export interface DocumentPreviewResponse {
  url: string; // MinIO presigned URL
  expires: number; // 만료 시간 (초)
  filename: string; // 원본 파일명
  contentType: string; // MIME type
}

// 질문 답변 아이템
export interface QAItem {
  id: string;
  question: string;
  answer: string;
}

// 선택된 문서 정보 (확장된 정보 포함)
export interface SelectedDocumentInfo {
  document: Document;
  qaList: QAItem[];
}


// Context 관련 타입 정의

import { Document, QAItem, DocumentPreviewResponse } from './document';
import { PaginationInfo } from './common';

/**
 * Document Context 타입
 */
export interface DocumentContextType {
  documents: Document[];
  selectedDocument: Document | null;
  selectedDocumentQA: QAItem[];
  selectedDocumentPreview: DocumentPreviewResponse | null;
  checkedDocuments: string[];
  searchQuery: string;
  pagination: PaginationInfo;
  isLoading: boolean;
  setDocuments: (documents: Document[]) => void;
  selectDocument: (document: Document) => void;
  setSelectedDocumentPreview: (preview: DocumentPreviewResponse | null) => void;
  toggleDocumentCheck: (documentId: string) => void;
  toggleAllDocuments: (checked: boolean) => void;
  setSearchQuery: (query: string) => void;
  setPage: (page: number) => void;
  setPagination: (pagination: PaginationInfo) => void;
  setIsLoading: (loading: boolean) => void;
  deleteDocument: (documentId: string) => void;
  deleteDocuments: (documentIds: string[]) => void;
  resetDocumentState: () => void;
}


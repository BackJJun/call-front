import { createContext, useState, ReactNode } from 'react';
import { Document, QAItem, PaginationInfo, DocumentPreviewResponse, DocumentContextType } from '../types';
import { PAGINATION_CONFIG } from '../constants';

export const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export const DocumentProvider = ({ children }: { children: ReactNode }) => {
  const defaultPagination: PaginationInfo = {
    currentPage: PAGINATION_CONFIG.DEFAULT_PAGE,
    totalPages: 1,
    itemsPerPage: PAGINATION_CONFIG.DEFAULT_PAGE_SIZE,
    totalItems: 0,
  };
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [selectedDocumentQA] = useState<QAItem[]>([]);
  const [selectedDocumentPreview, setSelectedDocumentPreview] = useState<DocumentPreviewResponse | null>(null);
  const [checkedDocuments, setCheckedDocuments] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState<PaginationInfo>(defaultPagination);

  const selectDocument = (document: Document) => {
    setSelectedDocument(document);
  };

  const toggleDocumentCheck = (documentId: string) => {
    setCheckedDocuments(prev => {
      if (prev.includes(documentId)) {
        return prev.filter(id => id !== documentId);
      } else {
        return [...prev, documentId];
      }
    });
  };

  const toggleAllDocuments = (checked: boolean) => {
    if (checked) {
      setCheckedDocuments(documents.map(doc => doc.id));
    } else {
      setCheckedDocuments([]);
    }
  };

  const setPage = (page: number) => {
    setPagination(prev => ({
      ...prev,
      currentPage: page,
    }));
  };

  const deleteDocument = (documentId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
    setCheckedDocuments(prev => prev.filter(id => id !== documentId));
    if (selectedDocument?.id === documentId) {
      setSelectedDocument(null);
    }
  };

  const deleteDocuments = (documentIds: string[]) => {
    setDocuments(prev => prev.filter(doc => !documentIds.includes(doc.id)));
    setCheckedDocuments(prev => prev.filter(id => !documentIds.includes(id)));
    if (selectedDocument && documentIds.includes(selectedDocument.id)) {
      setSelectedDocument(null);
    }
  };

  const resetDocumentState = () => {
    setDocuments([]);
    setSelectedDocument(null);
    setSelectedDocumentPreview(null);
    setCheckedDocuments([]);
    setSearchQuery('');
    setIsLoading(false);
    setPagination(defaultPagination);
  };

  return (
    <DocumentContext.Provider
      value={{
        documents,
        selectedDocument,
        selectedDocumentQA,
        selectedDocumentPreview,
        checkedDocuments,
        searchQuery,
        pagination,
        isLoading,
        setDocuments,
        selectDocument,
        setSelectedDocumentPreview,
        toggleDocumentCheck,
        toggleAllDocuments,
        setSearchQuery,
        setPage,
        setPagination,
        setIsLoading,
        deleteDocument,
        deleteDocuments,
        resetDocumentState,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
};


import { Document, QAItem, DocumentListResponse, EmbeddingResponse, EmbeddingProgressEvent, DocumentPreviewResponse } from '../types';
import { API_BASE_URL, API_ENDPOINTS } from '../constants';
import { convertAPIDocumentToDocument, downloadBlob } from '../utils';

/**
 * 문서 목록 조회
 * @param searchText - 검색어
 * @param fileType - 파일 타입 (all, pdf, docx, txt, xlsx 등)
 * @param startDate - 시작 날짜 (YYYY-MM-DD)
 * @param endDate - 종료 날짜 (YYYY-MM-DD)
 * @param page - 페이지 번호 (1부터 시작)
 */
export const fetchDocuments = async (
  searchText: string = '',
  fileType: string = 'all',
  startDate: string = '',
  endDate: string = '',
  page: number = 1
): Promise<{ documents: Document[]; pagination: DocumentListResponse }> => {
  try {
    const params = new URLSearchParams();
    if (searchText) params.append('search_text', searchText);
    if (fileType && fileType !== 'all') params.append('file_type', fileType);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    params.append('page', page.toString());

    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENTS}?${params.toString()}`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('문서 목록을 가져오는데 실패했습니다');
    }
    
    const data: DocumentListResponse = await response.json();
    
    // API 응답을 프론트엔드 형식으로 변환
    const documents = data.documents.map(convertAPIDocumentToDocument);
    
    return {
      documents,
      pagination: data,
    };
  } catch (error) {
    console.error('fetchDocuments error:', error);
    throw error;
  }
};

/**
 * 특정 문서의 Q&A 조회
 */
export const fetchDocumentQA = async (documentId: string): Promise<QAItem[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_QA(documentId)}`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('Q&A 목록을 가져오는데 실패했습니다');
    }
    return await response.json();
  } catch (error) {
    console.error('fetchDocumentQA error:', error);
    throw error;
  }
};

/**
 * 문서 업로드 및 언어 임베딩 (SSE 방식)
 * @param file - 업로드할 파일
 * @param content - 임베딩할 텍스트 내용
 * @param language - 언어 설정 (ko 또는 ja)
 * @param onProgress - 진행률 콜백 함수
 */
export const uploadDocumentWithProgress = async (
  file: File,
  content: string,
  language: string,
  onProgress: (event: EmbeddingProgressEvent) => void
): Promise<{ isDuplicate: boolean; message?: string; docId: string }> => {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('content', content);
    formData.append('language', language);

    // FormData를 쿼리 파라미터로 변환할 수 없으므로 fetch를 사용하여 POST 요청
    fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_UPLOAD_STREAM}`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('문서 업로드에 실패했습니다');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error('응답을 읽을 수 없습니다');
        }

        const readStream = () => {
          reader.read().then(({ done, value }) => {
            if (done) {
              return;
            }

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            lines.forEach((line) => {
              if (line.startsWith('data: ')) {
                const jsonData = line.substring(6); // 'data: ' 제거
                try {
                  const event: EmbeddingProgressEvent = JSON.parse(jsonData);
                  onProgress(event);

                  // 완료 이벤트 처리
                  if (event.step === 'complete' && event.result) {
                    resolve({
                      isDuplicate: false,
                      docId: event.result.doc_id,
                    });
                  }
                } catch (error) {
                  console.error('JSON 파싱 오류:', error, jsonData);
                }
              }
            });

            readStream();
          }).catch(reject);
        };

        readStream();
      })
      .catch(reject);
  });
};

/**
 * 문서 업로드 및 언어 임베딩 (기본 방식)
 * @param file - 업로드할 파일
 * @param content - 임베딩할 텍스트 내용
 * @param language - 언어 설정 (ko 또는 ja)
 */
export const uploadDocument = async (file: File, content: string, language: string): Promise<{ isDuplicate: boolean; message?: string; docId: string }> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('content', content);
    formData.append('language', language);

    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_UPLOAD}`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('문서 업로드에 실패했습니다');
    }
    
    const data: EmbeddingResponse = await response.json();
    
    // 중복 문서 체크
    const isDuplicate = !!data.message;
    
    return {
      isDuplicate,
      message: data.message,
      docId: data.doc_id,
    };
  } catch (error) {
    console.error('uploadDocument error:', error);
    throw error;
  }
};

/**
 * 문서 다운로드
 */
export const downloadDocument = async (documentId: string, fileName: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_DOWNLOAD(documentId)}`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('문서 다운로드에 실패했습니다');
    }

    const blob = await response.blob();
    downloadBlob(blob, fileName);
  } catch (error) {
    console.error('downloadDocument error:', error);
    throw error;
  }
};

/**
 * 문서 미리보기
 * @param docId - 문서 ID
 */
export const previewDocument = async (docId: string): Promise<DocumentPreviewResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_PREVIEW(docId)}`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('문서 미리보기에 실패했습니다');
    }
    
    const data: DocumentPreviewResponse = await response.json();
    return data;
  } catch (error) {
    console.error('previewDocument error:', error);
    throw error;
  }
};

/**
 * 문서 삭제
 */
export const deleteDocument = async (documentId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_DELETE(documentId)}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('문서 삭제에 실패했습니다');
    }
  } catch (error) {
    console.error('deleteDocument error:', error);
    throw error;
  }
};

/**
 * 여러 문서 삭제
 */
export const deleteDocuments = async (documentIds: string[]): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_BATCH_DELETE}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ documentIds }),
    });

    if (!response.ok) {
      throw new Error('문서 삭제에 실패했습니다');
    }
  } catch (error) {
    console.error('deleteDocuments error:', error);
    throw error;
  }
};

/**
 * 문서 검색
 */
export const searchDocuments = async (query: string): Promise<Document[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.DOCUMENT_SEARCH}?q=${encodeURIComponent(query)}`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('문서 검색에 실패했습니다');
    }
    return await response.json();
  } catch (error) {
    console.error('searchDocuments error:', error);
    throw error;
  }
};


import { FileType } from '../../types/document';
import './DocumentTypeBreakdown.css';

interface DocumentTypeBreakdownProps {
  documentsByType: Record<FileType, number>;
  loading?: boolean;
}

export const DocumentTypeBreakdown = ({
  documentsByType,
  loading = false,
}: DocumentTypeBreakdownProps) => {
  const fileTypeLabels: Record<FileType, string> = {
    txt: 'TXT',
    docx: 'Word',
    xlsx: 'Excel',
    pdf: 'PDF',
  };

  const fileTypeColors: Record<FileType, string> = {
    txt: '#29B6F6',
    docx: '#2196F3',
    xlsx: '#00C853',
    pdf: '#F44336',
  };

  const fileTypes: FileType[] = ['txt', 'docx', 'xlsx', 'pdf'];

  if (loading) {
    return (
      <div 
        className="document-type-breakdown"
        role="region"
        aria-labelledby="doc-type-breakdown-title"
      >
        <h3 
          className="document-type-breakdown__title"
          id="doc-type-breakdown-title"
        >
          문서 타입별 분포
        </h3>
        <div className="document-type-breakdown__loading" aria-live="polite" aria-busy="true">
          {fileTypes.map((type) => (
            <div key={type} className="document-type-breakdown__item">
              <div className="document-type-breakdown__skeleton document-type-breakdown__skeleton--label" />
              <div className="document-type-breakdown__skeleton document-type-breakdown__skeleton--count" />
            </div>
          ))}
          <span className="sr-only">문서 타입별 분포 로딩 중</span>
        </div>
      </div>
    );
  }

  // Check if all document types are zero
  const totalDocuments = fileTypes.reduce((sum, type) => sum + (documentsByType?.[type] ?? 0), 0);
  const isEmpty = totalDocuments === 0;

  return (
    <div 
      className="document-type-breakdown"
      role="region"
      aria-labelledby="doc-type-breakdown-title"
    >
      <h3 
        className="document-type-breakdown__title"
        id="doc-type-breakdown-title"
      >
        문서 타입별 분포
      </h3>
      {isEmpty ? (
        <div className="document-type-breakdown__empty" role="status" aria-live="polite">
          <p className="document-type-breakdown__empty-text">
            업로드된 문서가 없습니다
          </p>
        </div>
      ) : (
        <div 
          className="document-type-breakdown__list"
          role="list"
          aria-label="문서 타입별 개수"
        >
          {fileTypes.map((type) => (
            <div 
              key={type} 
              className="document-type-breakdown__item"
              role="listitem"
            >
              <div className="document-type-breakdown__label">
                <span
                  className="document-type-breakdown__indicator"
                  style={{ backgroundColor: fileTypeColors[type] }}
                  aria-hidden="true"
                />
                <span className="document-type-breakdown__type">
                  {fileTypeLabels[type]}
                </span>
              </div>
              <span 
                className="document-type-breakdown__count"
                aria-label={`${fileTypeLabels[type]} 문서 ${(documentsByType?.[type] ?? 0).toLocaleString()}개`}
              >
                {(documentsByType?.[type] ?? 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

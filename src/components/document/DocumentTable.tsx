import { DocumentTableHeader } from './DocumentTableHeader';
import { DocumentRow } from './DocumentRow';
import { useDocument, useLanguage } from '../../hooks';
import './DocumentTable.css';

export const DocumentTable = () => {
  const { documents, isLoading } = useDocument();
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="document-table">
        <DocumentTableHeader />
        <div className="document-table__body">
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            {t('loadingDocuments')}
          </div>
        </div>
      </div>
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <div className="document-table">
        <DocumentTableHeader />
        <div className="document-table__body">
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            {t('noDocuments')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="document-table">
      <DocumentTableHeader />
      <div className="document-table__body">
        {documents.map((document) => (
          <DocumentRow key={document.id} document={document} />
        ))}
      </div>
    </div>
  );
};


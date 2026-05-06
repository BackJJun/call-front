import { TopReferencedDocument } from '../../types/dashboard';
import { useLanguage } from '../../hooks/useLanguage';
import './TopReferencedDocuments.css';

interface TopReferencedDocumentsProps {
  documents: TopReferencedDocument[];
  loading?: boolean;
}

export const TopReferencedDocuments = ({
  documents,
  loading = false,
}: TopReferencedDocumentsProps) => {
  const { t } = useLanguage();
  
  if (loading) {
    return (
      <div 
        className="top-referenced-documents"
        role="region"
        aria-labelledby="top-docs-title"
      >
        <h3 
          className="top-referenced-documents__title"
          id="top-docs-title"
        >
          {t("topReferencedDocuments")}
        </h3>
        <div className="top-referenced-documents__loading" aria-live="polite" aria-busy="true">
          {[1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="top-referenced-documents__item">
              <div className="top-referenced-documents__rank-skeleton">
                <div className="top-referenced-documents__skeleton top-referenced-documents__skeleton--rank" />
              </div>
              <div className="top-referenced-documents__info-skeleton">
                <div className="top-referenced-documents__skeleton top-referenced-documents__skeleton--name" />
                <div className="top-referenced-documents__skeleton top-referenced-documents__skeleton--count" />
              </div>
            </div>
          ))}
          <span className="sr-only">{t("loadingTopDocs")}</span>
        </div>
      </div>
    );
  }

  // Handle null/undefined documents array
  const safeDocuments = documents ?? [];
  const isEmpty = safeDocuments.length === 0;

  return (
    <div 
      className="top-referenced-documents"
      role="region"
      aria-labelledby="top-docs-title"
    >
      <h3 
        className="top-referenced-documents__title"
        id="top-docs-title"
      >
        {t("topReferencedDocuments")}
      </h3>
      {isEmpty ? (
        <div className="top-referenced-documents__empty" role="status" aria-live="polite">
          <p className="top-referenced-documents__empty-text">
            {t("noReferencedDocuments")}
          </p>
        </div>
      ) : (
        <ol 
          className="top-referenced-documents__list"
          aria-label={t("mostReferencedDocuments")}
        >
          {safeDocuments.map((doc, index) => (
            <li 
              key={doc?.docId ?? `doc-${index}`} 
              className="top-referenced-documents__item"
            >
              <div className={`top-referenced-documents__rank ${
                index === 0 ? 'top-referenced-documents__rank--gold' :
                index === 1 ? 'top-referenced-documents__rank--silver' :
                index === 2 ? 'top-referenced-documents__rank--bronze' : ''
              }`} aria-hidden="true">
                <span className="top-referenced-documents__rank-number">
                  {index + 1}
                </span>
              </div>
              <div className="top-referenced-documents__info">
                <span
                  className="top-referenced-documents__name"
                  title={doc?.docName ?? t("unknownDocument")}
                  aria-label={`${index + 1}${t("rank")}: ${doc?.docName ?? t("unknownDocument")}`}
                >
                  {doc?.docName ?? t("unknownDocument")}
                </span>
                <span 
                  className="top-referenced-documents__count"
                  aria-label={`${(doc?.referenceCount ?? 0).toLocaleString()}${t("timesReferenced")}`}
                >
                  {(doc?.referenceCount ?? 0).toLocaleString()} {t("timesReferenced")}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

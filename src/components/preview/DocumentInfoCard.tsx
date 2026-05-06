import { Document } from '../../types';
import { FileTypeIcon } from '../document/FileTypeIcon';
import { useLanguage } from '../../hooks';
import './DocumentInfoCard.css';

interface DocumentInfoCardProps {
  document: Document;
}

export const DocumentInfoCard = ({ document }: DocumentInfoCardProps) => {
  const { t, formatDateTime } = useLanguage();

  return (
    <div className="document-info-card">
      <div className="document-info-card__row">
        <span className="document-info-card__label">{t('selectedDocument')}:</span>
        <span className="document-info-card__value">{document.name}</span>
      </div>
      <div className="document-info-card__row">
        <span className="document-info-card__label">{t('fileType')}:</span>
        <div className="document-info-card__file-type">
          <FileTypeIcon fileType={document.fileType} size={24} />
          <span className="document-info-card__value">{document.fileType}</span>
        </div>
      </div>
      <div className="document-info-card__row">
        <span className="document-info-card__label">{t('uploadDate')}:</span>
        <span className="document-info-card__value">{formatDateTime(document.uploadDate)}</span>
      </div>
    </div>
  );
};


import { useEffect } from 'react';
import { Document } from '../../types';
import { FileTypeIcon } from './FileTypeIcon';
import { useLanguage } from '../../hooks';
import { FiX } from 'react-icons/fi';
import './DocumentInfoModal.css';

interface DocumentInfoModalProps {
  document: Document;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentInfoModal = ({ document: doc, isOpen, onClose }: DocumentInfoModalProps) => {
  const { t, formatDateTime } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;

    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.document.addEventListener('keydown', handleEscKey);
    return () => {
      window.document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="document-info-modal-overlay" onClick={handleOverlayClick}>
      <div className="document-info-modal">
        <div className="document-info-modal__header">
          <h2 className="document-info-modal__title">{t('documentInfo')}</h2>
          <button 
            className="document-info-modal__close"
            onClick={onClose}
            aria-label="Close"
          >
            <FiX />
          </button>
        </div>
        
        <div className="document-info-modal__content">
          <div className="document-info-modal__row">
            <span className="document-info-modal__label">{t('documentName')}:</span>
            <span className="document-info-modal__value">{doc.name}</span>
          </div>
          
          <div className="document-info-modal__row">
            <span className="document-info-modal__label">{t('fileType')}:</span>
            <div className="document-info-modal__file-type">
              <FileTypeIcon fileType={doc.fileType} size={24} />
              <span className="document-info-modal__value">{doc.fileType}</span>
            </div>
          </div>
          
          <div className="document-info-modal__row">
            <span className="document-info-modal__label">{t('uploadDate')}:</span>
            <span className="document-info-modal__value">{formatDateTime(doc.uploadDate)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};


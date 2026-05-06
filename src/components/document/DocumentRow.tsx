import { useState } from 'react';
import { Document } from '../../types';
// import { Checkbox } from '../common/Checkbox';
import { IconButton } from '../common/IconButton';
import { FileTypeIcon } from './FileTypeIcon';
import { DocumentInfoModal } from './DocumentInfoModal';
import { FiDownload, FiTrash2 } from 'react-icons/fi';
import { useDocument, useLanguage, useDeleteDocumentMutation } from '../../hooks';
import { downloadDocument } from '../../api/documentApi';
import toast from 'react-hot-toast';
import './DocumentRow.css';

interface DocumentRowProps {
  document: Document;
}

export const DocumentRow = ({ document }: DocumentRowProps) => {
  const { 
    selectedDocument, 
    // checkedDocuments, 
    // selectDocument, 
    // toggleDocumentCheck,
    deleteDocument 
  } = useDocument();
  const { t } = useLanguage();
  const deleteDocumentMutation = useDeleteDocumentMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isSelected = selectedDocument?.id === document.id;
  // const isChecked = checkedDocuments.includes(document.id);

  const formatCompactDateTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? '오후' : '오전';
    
    hours = hours % 12;
    hours = hours ? hours : 12;
    
    return `${year}년 ${month}월 ${day}일 ${ampm} ${hours}:${minutes}`;
  };

  const handleRowClick = () => {
    setIsModalOpen(true);
  };

  // const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   e.stopPropagation();
  //   toggleDocumentCheck(document.id);
  // };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await downloadDocument(document.id, document.name);
      toast.success(t('downloadStarted'), {
        duration: 2000,
      });
    } catch (error) {
      toast.error(t('downloadFailed'), {
        duration: 3000,
      });
      console.error('다운로드 오류:', error);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    toast((toastInstance) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <span>"{document.name}" {t('confirmDelete')}</span>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            onClick={async () => {
              try {
                await deleteDocumentMutation.mutateAsync(document.id);
                deleteDocument(document.id);
                toast.dismiss(toastInstance.id);
              } catch (error) {
                toast.dismiss(toastInstance.id);
              }
            }}
            style={{
              padding: '6px 12px',
              backgroundColor: '#F44336',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            {t('delete')}
          </button>
          <button
            onClick={() => toast.dismiss(toastInstance.id)}
            style={{
              padding: '6px 12px',
              backgroundColor: '#E0E0E0',
              color: '#212121',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            {t('cancel')}
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
    });
  };

  return (
    <>
      <div
        className={`document-row ${isSelected ? 'document-row--selected' : ''}`}
        onClick={handleRowClick}
      >
        {/* <div className="document-row__cell document-row__cell--checkbox">
          <Checkbox
            checked={isChecked}
            onChange={handleCheckboxChange}
          />
        </div> */}
        <div className="document-row__cell document-row__cell--name">
          <span className="document-row__name">{document.name}</span>
        </div>
        <div className="document-row__cell document-row__cell--type">
          <div className="document-row__file-type">
            <FileTypeIcon fileType={document.fileType} size={24} />
            <span>{document.fileType}</span>
          </div>
        </div>
        <div className="document-row__cell document-row__cell--datetime">
          {formatCompactDateTime(document.uploadDate)}
        </div>
        {/* 작업 버튼들을 행 호버 시 표시 */}
        <div className="document-row__actions-overlay">
          <IconButton
            onClick={handleDownload}
            variant="default"
            aria-label={t('download')}
          >
            <FiDownload />
          </IconButton>
          <IconButton
            onClick={handleDelete}
            variant="danger"
            aria-label={t('delete')}
          >
            <FiTrash2 />
          </IconButton>
        </div>
      </div>

      <DocumentInfoModal
        document={document}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};


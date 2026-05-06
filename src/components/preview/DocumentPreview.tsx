import { useEffect } from 'react';
// import { Button } from '../common/Button';
// import { DocumentInfoCard } from './DocumentInfoCard';
import { DocumentChatPreview } from './DocumentChatPreview';
import { useLanguage, useDocument } from '../../hooks';
import { previewDocument } from '../../api/documentApi';
// import { FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './DocumentPreview.css';

export const DocumentPreview = () => {
  const { t } = useLanguage();
  const { selectedDocument, setSelectedDocumentPreview } = useDocument();

  useEffect(() => {
    const loadDocumentPreview = async () => {
      if (selectedDocument) {
        try {
          const previewData = await previewDocument(selectedDocument.id);
          setSelectedDocumentPreview(previewData);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : t('loadPreviewFailed');
          toast.error(errorMessage, { duration: 3000 });
          console.error('문서 미리보기 로드 오류:', error);
          setSelectedDocumentPreview(null);
        }
      } else {
        setSelectedDocumentPreview(null);
      }
    };

    loadDocumentPreview();
  }, [selectedDocument, setSelectedDocumentPreview, t]);

  // const handleDownload = async () => {
  //   if (selectedDocument) {
  //     try {
  //       const { downloadDocument } = await import('../../api/documentApi');
  //       await downloadDocument(selectedDocument.id, selectedDocument.name);
  //       toast.success(t('downloadStarted'), {
  //         duration: 2000,
  //       });
  //     } catch (error) {
  //       toast.error(t('downloadFailed'), {
  //         duration: 3000,
  //       });
  //       console.error('다운로드 오류:', error);
  //     }
  //   }
  // };

  return (
    <div className="document-preview">
      <div className="document-preview__header">
        <h2 className="document-preview__title">
          <span className="document-preview__title-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" >
              <rect width="24" height="24" rx="6" fill="#4A6CF7"/>
              <path d="M7 9C7 7.89543 7.89543 7 9 7H13C14.1046 7 15 7.89543 15 9V13C15 14.1046 14.1046 15 13 15H9L7 17V9Z" stroke="white" strokeWidth="1.5" fill="none"/>
              <circle cx="9.5" cy="10.5" r="0.75" fill="white"/>
              <circle cx="12.5" cy="10.5" r="0.75" fill="white"/>
            </svg>
          </span>
          {t('documentPreview')}
        </h2>
        {/* <Button onClick={handleDownload} variant="primary" size="medium">
          <FiDownload />
          {t('downloadDocument')}
        </Button> */}
      </div>

      {/* <DocumentInfoCard document={selectedDocument} /> */}

      {/* 새로운 채팅 UI - 문서 선택 여부와 상관없이 표시 */}
      <DocumentChatPreview />

      {/* 기존 문서 미리보기 - 주석처리 */}
      {/* <div className="document-preview__content">
        {selectedDocumentPreview ? (
          <>
            {(selectedDocument.fileType.toLowerCase() === 'pdf' || 
              selectedDocumentPreview.contentType.includes('pdf')) && (
              <div className="document-preview__pdf">
                <PDFDocument
                  file={selectedDocumentPreview.url}
                  onLoadSuccess={onDocumentLoadSuccess}
                  loading={
                    <div className="document-preview__loading">
                      {t('pdfLoading')}
                    </div>
                  }
                >
                  <Page 
                    pageNumber={pageNumber}
                    width={800}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                </PDFDocument>
                
                {numPages > 1 && (
                  <div className="document-preview__pdf-controls">
                    <button
                      onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                      disabled={pageNumber <= 1}
                      className="document-preview__pdf-button"
                    >
                      <FiChevronLeft />
                    </button>
                    <span className="document-preview__pdf-page-info">
                      {pageNumber} / {numPages}
                    </span>
                    <button
                      onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
                      disabled={pageNumber >= numPages}
                      className="document-preview__pdf-button"
                    >
                      <FiChevronRight />
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {textContent && (
              <div className="document-preview__text">
                {textContent}
              </div>
            )}
            
            {htmlContent && (
              <div 
                className="document-preview__html"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            )}
          </>
        ) : (
          <div className="document-preview__loading">
            {t('loadingContent')}
          </div>
        )}
      </div> */}
    </div>
  );
};


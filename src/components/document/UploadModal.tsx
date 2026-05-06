import { useState, useRef, useEffect } from 'react';
import { Button } from '../common/Button';
import { useLanguage } from '../../hooks';
import { uploadDocumentWithProgress } from '../../api/documentApi';
import { EmbeddingProgressEvent } from '../../types';
import { extractFileContent } from '../../utils';
import { PDF_WORKER_SRC } from '../../constants';
import toast from 'react-hot-toast';
import { FiUpload, FiX, FiFile } from 'react-icons/fi';
import * as pdfjsLib from 'pdfjs-dist';
import './UploadModal.css';

// PDF.js worker 설정
pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const UploadModal = ({ isOpen, onClose, onSuccess }: UploadModalProps) => {
  const { t, language } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [content, setContent] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUploading) {
        onClose();
      }
    };

    window.document.addEventListener('keydown', handleEscKey);
    return () => {
      window.document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, isUploading, onClose]);

  // 파일 확장자 유효성 검사
  const validateFileExtension = (file: File): boolean => {
    const allowedExtensions = ['.pdf', '.docx', '.xlsx', '.txt'];
    const fileName = file.name.toLowerCase();
    return allowedExtensions.some(ext => fileName.endsWith(ext));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // 확장자 검증
      if (!validateFileExtension(selectedFile)) {
        toast.error(t('invalidFileExtension'), { duration: 3000 });
        return;
      }

      setFile(selectedFile);
      
      try {
        const extractedContent = await extractFileContent(selectedFile, {
          sheetLabel: t('sheet'),
          unsupportedFormatMessage: t('unsupportedFormat'),
          fileFormatLabel: t('fileFormat'),
          fileSizeLabel: t('fileSize'),
          unknownLabel: t('unknown'),
        });
        setContent(extractedContent);
      } catch (error) {
        console.error('파일 내용 추출 오류:', error);
        const errorMessage = error instanceof Error ? error.message : t('cannotReadFile');
        setContent(`${t('cannotReadFile')}\n\n${errorMessage}`);
        toast.error(errorMessage, { duration: 3000 });
      }
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      // 확장자 검증
      if (!validateFileExtension(droppedFile)) {
        toast.error(t('invalidFileExtension'), { duration: 3000 });
        return;
      }

      setFile(droppedFile);
      
      try {
        const extractedContent = await extractFileContent(droppedFile, {
          sheetLabel: t('sheet'),
          unsupportedFormatMessage: t('unsupportedFormat'),
          fileFormatLabel: t('fileFormat'),
          fileSizeLabel: t('fileSize'),
          unknownLabel: t('unknown'),
        });
        setContent(extractedContent);
      } catch (error) {
        console.error('파일 내용 추출 오류:', error);
        const errorMessage = error instanceof Error ? error.message : t('cannotReadFile');
        setContent(`${t('cannotReadFile')}\n\n${errorMessage}`);
        toast.error(errorMessage, { duration: 3000 });
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error(t('selectFileFirst'), { duration: 3000 });
      return;
    }

    setIsUploading(true);
    setProgress(0);
    setProgressMessage(t('uploadStarting'));

    try {
      const result = await uploadDocumentWithProgress(
        file,
        content,
        language,
        (event: EmbeddingProgressEvent) => {
          // SSE 이벤트 처리
          setProgress(event.progress);
          setProgressMessage(event.message);
        }
      );
      
      setTimeout(() => {
        if (result.isDuplicate) {
          toast.success(result.message || t('duplicateDocument'), { duration: 3000 });
        } else {
          toast.success(t('uploadSuccess'), { duration: 3000 });
        }
        onSuccess();
        handleClose();
      }, 500);
    } catch (error) {
      toast.error(t('uploadFailed'), { duration: 3000 });
      console.error('업로드 오류:', error);
      setIsUploading(false);
      setProgress(0);
      setProgressMessage('');
    }
  };

  const handleClose = () => {
    setFile(null);
    setContent('');
    setProgress(0);
    setProgressMessage('');
    setIsUploading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="upload-modal-overlay" onClick={handleClose}>
      <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="upload-modal__header">
          <h2 className="upload-modal__title">{t('newDocument')}</h2>
          <button className="upload-modal__close" onClick={handleClose}>
            <FiX />
          </button>
        </div>

        <div className="upload-modal__body">
          {/* 파일 업로드 영역 */}
          <div className="upload-modal__section">
            <label className="upload-modal__label">{t('fileSelect')}</label>
            <div
              className={`upload-modal__dropzone ${file ? 'upload-modal__dropzone--has-file' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept=".pdf,.docx,.xlsx,.txt"
                style={{ display: 'none' }}
              />
              {file ? (
                <div className="upload-modal__file-info">
                  <FiFile size={32} />
                  <span>{file.name}</span>
                  <span className="upload-modal__file-size">
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
              ) : (
                <div className="upload-modal__dropzone-content">
                  <FiUpload size={32} />
                  <p>{t('dragOrClick')}</p>
                  <span className="upload-modal__file-types">
                    {t('supportedFormats')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 내용 미리보기 */}
          {content && (
            <div className="upload-modal__section">
              <label className="upload-modal__label">{t('documentContent')}</label>
              <div className="upload-modal__content-preview">
                {content}
              </div>
            </div>
          )}

          {/* 진행률 표시 */}
          {isUploading && (
            <div className="upload-modal__progress">
              <div className="upload-modal__progress-info">
                <span>{progressMessage}</span>
                <span>{progress}%</span>
              </div>
              <div className="upload-modal__progress-bar">
                <div
                  className="upload-modal__progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="upload-modal__footer">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isUploading}
          >
            {t('cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={!file || isUploading}
          >
            {isUploading ? t('uploadingButton') : t('upload')}
          </Button>
        </div>
      </div>
    </div>
  );
};


import { useState, useRef } from 'react';
import { useLanguage } from '../../hooks';
import { Button } from '../common/Button';
import * as XLSX from 'xlsx';
import './OperatorExcelUploadPanel.css';

interface OperatorExcelUploadPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (file: File) => Promise<void>;
}

interface ExcelRow {
  [key: string]: string | number;
}

export const OperatorExcelUploadPanel = ({ isOpen, onClose, onSubmit }: OperatorExcelUploadPanelProps) => {
  const { t } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [excelData, setExcelData] = useState<ExcelRow[]>([]);
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readExcelFile = async (file: File) => {
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json<ExcelRow>(worksheet);
      
      if (jsonData.length > 0) {
        const headers = Object.keys(jsonData[0]);
        setExcelHeaders(headers);
        setExcelData(jsonData);
      }
    } catch (error) {
      console.error('Failed to read excel file:', error);
      setExcelData([]);
      setExcelHeaders([]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      readExcelFile(selectedFile);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      readExcelFile(droppedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRemoveFile = () => {
    setFile(null);
    setExcelData([]);
    setExcelHeaders([]);
    // input value 초기화
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setIsSubmitting(true);
    try {
      await onSubmit(file);
      handleClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFile(null);
      setExcelData([]);
      setExcelHeaders([]);
      // input value 초기화
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setIsSubmitting(false);
      onClose();
    }
  };

  return (
    <>
      <div className={`operator-excel-panel__overlay ${isOpen ? 'open' : ''}`} onClick={handleClose} style={{ pointerEvents: isOpen ? 'auto' : 'none' }} />
      <div className={`operator-excel-panel ${isOpen ? 'operator-excel-panel--open' : ''}`}>
        <div className="operator-excel-panel__header">
          <h2 className="operator-excel-panel__title">{t('excelRegistration')}</h2>
          <button className="operator-excel-panel__close-button" onClick={handleClose} disabled={isSubmitting}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="operator-excel-panel__body">
          <div 
            className="operator-excel-panel__dropzone"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept=".xlsx, .xls"
              onChange={handleFileChange} 
              disabled={isSubmitting}
            />
            {file ? (
              <div className="operator-excel-panel__file-info" onClick={(e) => e.stopPropagation()}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                <span>{file.name}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile();
                  }}
                  style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
            ) : (
              <>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--color-text-secondary)' }}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
                <p style={{ color: 'var(--color-text-secondary)' }}>{t('dragOrClick')}</p>
              </>
            )}
          </div>

          {excelData.length > 0 && (
            <div className="operator-excel-panel__preview">
              <h3 className="operator-excel-panel__preview-title">
                {t('preview')} ({excelData.length}{t('items')})
              </h3>
              <div className="operator-excel-panel__table-container">
                <table className="operator-excel-panel__table">
                  <thead>
                    <tr>
                      {excelHeaders.map((header, index) => (
                        <th key={index}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {excelData.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {excelHeaders.map((header, colIndex) => (
                          <td key={colIndex}>{row[header]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="operator-excel-panel__actions">
          <Button variant="secondary" fullWidth onClick={handleClose} disabled={isSubmitting}>
            {t('cancel')}
          </Button>
          <Button variant="primary" fullWidth onClick={handleSubmit} disabled={!file || isSubmitting}>
            {isSubmitting ? t('uploading') : t('register')}
          </Button>
        </div>
      </div>
    </>
  );
};

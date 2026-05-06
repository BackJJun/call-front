import { useState, useRef, useEffect } from 'react';
import { FiMoreVertical, FiDownload, FiTrash2 } from 'react-icons/fi';
import { useLanguage } from '../../hooks';
import './ActionDropdown.css';

interface ActionDropdownProps {
  onDownload: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
}

export const ActionDropdown = ({ onDownload, onDelete }: ActionDropdownProps) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleDownloadClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    onDownload(e);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    onDelete(e);
  };

  return (
    <div className="action-dropdown" ref={dropdownRef}>
      <button
        className="action-dropdown__trigger"
        onClick={handleToggle}
        aria-label={t('actionMenu')}
        aria-expanded={isOpen}
      >
        <FiMoreVertical />
      </button>

      {isOpen && (
        <div className="action-dropdown__menu">
          <button
            className="action-dropdown__item action-dropdown__item--download"
            onClick={handleDownloadClick}
          >
            <FiDownload />
            <span>{t('download')}</span>
          </button>
          <button
            className="action-dropdown__item action-dropdown__item--delete"
            onClick={handleDeleteClick}
          >
            <FiTrash2 />
            <span>{t('delete')}</span>
          </button>
        </div>
      )}
    </div>
  );
};


import { useState, useEffect } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import './DateRangeModal.css';

interface DateRangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (startDate: string, endDate: string) => void;
  initialStartDate?: string;
  initialEndDate?: string;
}

export const DateRangeModal = ({
  isOpen,
  onClose,
  onApply,
  initialStartDate,
  initialEndDate,
}: DateRangeModalProps) => {
  const { t } = useLanguage();
  const [startDate, setStartDate] = useState(initialStartDate || '');
  const [endDate, setEndDate] = useState(initialEndDate || '');

  useEffect(() => {
    if (isOpen) {
      setStartDate(initialStartDate || '');
      setEndDate(initialEndDate || '');
    }
  }, [isOpen, initialStartDate, initialEndDate]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (startDate && endDate) {
      onApply(startDate, endDate);
      onClose();
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="date-range-modal__overlay" onClick={handleOverlayClick}>
      <div className="date-range-modal__content">
        <div className="date-range-modal__header">
          <h3 className="date-range-modal__title">{t('dateRangeSetting')}</h3>
          <button
            className="date-range-modal__close"
            onClick={onClose}
            aria-label={t('cancel')}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="date-range-modal__body">
          <div className="date-range-modal__field">
            <label htmlFor="start-date" className="date-range-modal__label">
              {t('startDate')}
            </label>
            <input
              id="start-date"
              type="date"
              className="date-range-modal__input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="date-range-modal__field">
            <label htmlFor="end-date" className="date-range-modal__label">
              {t('endDate')}
            </label>
            <input
              id="end-date"
              type="date"
              className="date-range-modal__input"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={!startDate}
            />
          </div>
        </div>

        <div className="date-range-modal__footer">
          <button
            className="date-range-modal__button date-range-modal__button--cancel"
            onClick={onClose}
          >
            {t('cancel')}
          </button>
          <button
            className="date-range-modal__button date-range-modal__button--apply"
            onClick={handleApply}
            disabled={!startDate || !endDate}
          >
            {t('apply')}
          </button>
        </div>
      </div>
    </div>
  );
};

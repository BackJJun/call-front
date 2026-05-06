import { useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiX, FiClock, FiPhone, FiCalendar } from 'react-icons/fi';
import { getCallQAHistory } from '../../api/consultationApi';
import { ConsultationItem } from '../../types';
import { useLanguage } from '../../hooks';
import './ConsultationDetailModal.css';

interface ConsultationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  consultation: ConsultationItem | null;
}

export const ConsultationDetailModal = ({ isOpen, onClose, consultation }: ConsultationDetailModalProps) => {
  const { t } = useLanguage();
  const modalBodyRef = useRef<HTMLDivElement>(null);

  // Fetch QA History when modal is open and we have a call_id
  const { data: qaHistory, isLoading } = useQuery({
    queryKey: ['callQAHistory', consultation?.call_id],
    queryFn: () => getCallQAHistory(consultation!.call_id),
    enabled: isOpen && !!consultation?.call_id,
  });

  // Reset scroll when opening a new consultation
  useEffect(() => {
    if (isOpen && modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [isOpen, consultation]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !consultation) return null;

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  const formatDuration = (secondsStr: string | number | null) => {
    if (!secondsStr) return '-';
    const totalSeconds = typeof secondsStr === 'string' ? Math.round(parseFloat(secondsStr)) : Math.round(secondsStr);
    if (isNaN(totalSeconds)) return '-';

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}m ${seconds}s`;
  };

  return (
    <div className={`consultation-detail-overlay ${isOpen ? 'open' : ''}`} onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="consultation-detail-modal">
        <div className="detail-modal-header">
          <div className="detail-modal-title">
            <h2>{t('consultationDetail') || '상담 상세 내역'}</h2>
            <p className="subtitle">ID: {consultation.call_id}</p>
          </div>
          <button className="btn-close-modal" onClick={onClose}>
            <FiX size={24} />
          </button>
        </div>

        <div className="detail-modal-body" ref={modalBodyRef}>
            {/* Session Summary Card */}
            <div className="session-info-card">
              <div className="info-item">
                <div className="info-label"><FiPhone size={14} style={{ marginRight: 4, verticalAlign: 'text-bottom' }}/> {t('receiverNumber')}</div>
                <div className="info-value">{consultation.receiver_number}</div>
              </div>
              <div className="info-item">
                <div className="info-label"><FiCalendar size={14} style={{ marginRight: 4, verticalAlign: 'text-bottom' }}/> {t('consultationDate')}</div>
                <div className="info-value">{formatDateTime(consultation.call_start_time)}</div>
              </div>
              <div className="info-item">
                <div className="info-label"><FiClock size={14} style={{ marginRight: 4, verticalAlign: 'text-bottom' }}/> {t('callDuration')}</div>
                <div className="info-value">
                    {consultation.call_duration_seconds 
                        ? formatDuration(consultation.call_duration_seconds) 
                        : formatDuration(consultation.response_time)}
                </div>
              </div>
            </div>

            {/* Chat History */}
            <div className="chat-history-container">
                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        {t('loading') || '불러오는 중...'}
                    </div>
                ) : qaHistory && qaHistory.length > 0 ? (
                    qaHistory.map((item, index) => (
                        <div key={item.id || index} className="interaction-group">
                            {/* User Question */}
                            <div className="chat-bubble question">
                                <div className="bubble-meta">
                                    <span className="bubble-role">{t('caller') || '고객'}</span>
                                    <span className="bubble-time">{formatDateTime(item.reg_date).split(' ')[1]}</span>
                                </div>
                                <div className="bubble-content">{item.question}</div>
                            </div>
                            
                            {/* AI Answer */}
                            <div className="chat-bubble answer">
                                <div className="bubble-meta">
                                    <span className="bubble-role">AI / Agent</span>
                                    <span className="bubble-time">{item.response_time ? `${(item.response_time).toFixed(1)}s` : ''}</span>
                                </div>
                                <div className="bubble-content">{item.answer}</div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        {t('noHistoryDetails') || '상세 대화 내역이 없습니다.'}
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

import { useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiX, FiClock, FiPhone, FiCalendar, FiMessageSquare } from 'react-icons/fi';
import { getCallQAHistory } from '../../api/consultationApi';
import { ConsultationItem } from '../../types';
import { useLanguage } from '../../hooks';
import './ConsultationDetailPanel.css';

interface ConsultationDetailPanelProps {
  consultation: ConsultationItem | null;
  onClose: () => void;
}

export const ConsultationDetailPanel = ({ consultation, onClose }: ConsultationDetailPanelProps) => {
  const { t } = useLanguage();
  const panelBodyRef = useRef<HTMLDivElement>(null);

  // Fetch QA History when we have a call_id
  const { data: qaHistory, isLoading } = useQuery({
    queryKey: ['callQAHistory', consultation?.call_id],
    queryFn: () => getCallQAHistory(consultation!.call_id),
    enabled: !!consultation?.call_id,
  });

  // Reset scroll when opening a new consultation
  useEffect(() => {
    if (panelBodyRef.current) {
      panelBodyRef.current.scrollTop = 0;
    }
  }, [consultation]);

  const formatDateTimeParts = (dateStr: string) => {
    if (!dateStr) return { date: '-', time: '-' };
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');
    
    return {
      date: `${year}-${month}-${day}`,
      time: `${hour}:${minute}:${second}` 
    };
  };

  const formatDuration = (secondsStr: string | number | null) => {
    if (!secondsStr) return '-';
    const totalSeconds = typeof secondsStr === 'string' ? Math.round(parseFloat(secondsStr)) : Math.round(secondsStr);
    if (isNaN(totalSeconds)) return '-';

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}m ${seconds}s`;
  };

  if (!consultation) {
      return (
          <div className="empty-state">
              <div className="empty-icon-circle">
                  <FiMessageSquare size={32} />
              </div>
              <p>{t('selectItem') || '항목을 선택해주세요'}</p>
          </div>
      );
  }

  return (
      <div className="consultation-detail-panel">
        <div className="panel-header">
          <div className="panel-title">
            <h2>{t('consultationDetail') || '상담 상세 내역'}</h2>
          </div>
          <button className="btn-close-panel" onClick={onClose} title={t('close') || '닫기'}>
            <FiX size={20} />
          </button>
        </div>

        <div className="panel-body" ref={panelBodyRef}>
            {/* Session Info */}
            <div className="session-info-grid">
              <div className="info-cell">
                <div className="info-label"><FiPhone size={12} /> {t('receiverNumber')}</div>
                <div className="info-value">{consultation.receiver_number}</div>
              </div>
              <div className="info-cell">
                <div className="info-label"><FiCalendar size={12} /> {t('consultationDate')}</div>
                <div className="info-value">
                  {formatDateTimeParts(consultation.call_start_time).date}
                  <br/>
                  {formatDateTimeParts(consultation.call_start_time).time}
                </div>
              </div>
              <div className="info-cell">
                <div className="info-label"><FiClock size={12} /> {t('callDuration')}</div>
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
                                    <span className="bubble-time">{formatDateTimeParts(item.reg_date).time}</span>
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
  );
};

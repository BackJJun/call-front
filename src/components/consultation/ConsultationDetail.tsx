import { ConsultationItem } from '../../types';
import { useLanguage } from '../../hooks';
import './ConsultationDetail.css';

interface ConsultationDetailProps {
  consultation: ConsultationItem | null;
}

export const ConsultationDetail = ({ consultation }: ConsultationDetailProps) => {
  const { t, formatDateTime } = useLanguage();

  if (!consultation) {
    return (
      <div className="consultation-detail consultation-detail--empty">
        <div className="consultation-detail__empty-content">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            <circle cx="9" cy="10" r="1"></circle>
            <circle cx="15" cy="10" r="1"></circle>
            <path d="M9 14s1 1 3 1 3-1 3-1"></path>
          </svg>
          <p>{t('selectItem')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="consultation-detail">
      {/* 통화 정보 */}
      <div className="consultation-detail__section consultation-detail__section--ratio-3">
        <div className="consultation-detail__section-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
          </svg>
          <h3>{t('callInfo')}</h3>
        </div>
        <div className="consultation-detail__info-grid">
          <div className="consultation-detail__info-item">
            <span className="label">{t('callId')} :</span>
            <span className="value">{consultation.call_id}</span>
          </div>
          <div className="consultation-detail__info-item">
            <span className="label">{t('receiverNumber')} :</span>
            <span className="value">{consultation.receiver_number}</span>
          </div>
          <div className="consultation-detail__info-item">
            <span className="label">{t('callStartTime')} :</span>
            <span className="value">{formatDateTime(consultation.call_start_time)}</span>
          </div>
          <div className="consultation-detail__info-item">
            <span className="label">{t('callDuration')} :</span>
            <span className="value">
              {`${consultation.response_time.toFixed(1)}${t('secondsUnit')}`}
            </span>
          </div>
          <div className="consultation-detail__info-item">
            <span className="label">{t('status')} :</span>
            <span className="value">{t('statusActive')}</span>
          </div>
        </div>
      </div>

      {/* 질문 */}
      <div className="consultation-detail__section consultation-detail__section--ratio-2">
        <div className="consultation-detail__section-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <h3>{t('question')}</h3>
        </div>
        <div className="consultation-detail__text-content">
          {consultation.question}
        </div>
      </div>

      {/* 답변 */}
      <div className="consultation-detail__section consultation-detail__section--ratio-3">
        <div className="consultation-detail__section-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <h3>{t('answer')}</h3>
        </div>
        <div className="consultation-detail__text-content">
          {consultation.answer}
        </div>
      </div>

      {/* 상세 정보 */}
      <div className="consultation-detail__section consultation-detail__section--ratio-2">
        <div className="consultation-detail__section-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <h3>{t('detailInfo')}</h3>
        </div>
        <div className="consultation-detail__info-grid">
          <div className="consultation-detail__info-item">
            <span className="label">{t('responseTime')} :</span>
            <span className="value">
              {`${consultation.response_time.toFixed(4)}${t('secondsUnit')}`}
            </span>
          </div>
          <div className="consultation-detail__info-item">
            <span className="label">{t('registeredAt')} :</span>
            <span className="value">{formatDateTime(consultation.call_start_time)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};


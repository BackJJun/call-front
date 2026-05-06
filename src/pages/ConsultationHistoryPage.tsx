import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiSearch, FiRefreshCw, FiMessageSquare, FiCalendar } from 'react-icons/fi';
import { getConsultations } from '../api/consultationApi';
import { ConsultationItem } from '../types';
import { Pagination } from '../components/common/Pagination';
import { useLanguage } from '../hooks';
import './ConsultationHistoryPage.css';
import './ConsultationHistoryPage.css';
import { ConsultationDetailPanel } from '../components/consultation/ConsultationDetailPanel';

export const ConsultationHistoryPage = () => {
  const { t } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedConsultation, setSelectedConsultation] = useState<ConsultationItem | null>(null);

  // React Query로 데이터 fetching
  const { data, isLoading, isError } = useQuery({
    queryKey: ['consultations', currentPage],
    queryFn: () => getConsultations(currentPage),
    refetchInterval: 30000, // 30초마다 갱신
  });

  const consultations = data?.items || [];
  const totalItems = data?.total || 0;
  const totalPages = data?.total_pages || 1;

  // 초 -> hh:mm:ss 포맷 변환
  const formatDuration = (secondsStr: string | number | null) => {
    if (!secondsStr) return '-';

    const totalSeconds = typeof secondsStr === 'string' ? Math.round(parseFloat(secondsStr)) : Math.round(secondsStr);
    if (isNaN(totalSeconds)) return '-';

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num: number) => num.toString().padStart(2, '0');

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  };

  // 날짜 포맷 (YYYY-MM-DD HH:mm:ss)
  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const handleRowClick = (item: ConsultationItem) => {
    setSelectedConsultation(item);
  };

  const closeDetailPanel = () => {
    setSelectedConsultation(null);
  };

  return (
    <div className="consultation-history-page">
      <div className="service-list-header">
        <div className="service-list-title">
          <h2>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#e0e7ff',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              color: '#4a6cf7'
            }}>
              <FiMessageSquare size={20} />
            </span>
            {t('consultationHistory')}
          </h2>
          <p>{t('consultationHistoryDesc')}</p>
        </div>
      </div>

      <div className="service-filter-bar">
        {/* 필터 항목 - 현재는 UI만 존재하고 실제 기능은 API 지원 필요 */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <FiCalendar style={{ position: 'absolute', left: '12px', color: '#64748b' }} />
          <input type="text" placeholder={t('dateRangeSelect')} className="filter-input" style={{ paddingLeft: '32px', width: '220px' }} />
        </div>

        <input type="text" placeholder={t('searchReceiverNumber')} className="filter-input" style={{ width: '180px' }} />
        <input type="text" placeholder={t('searchContent')} className="filter-input" style={{ flex: 1, minWidth: '200px' }} />

        <select className="filter-select" defaultValue="">
          <option value="" disabled>{t('statusLabel')}</option>
          <option value="all">{t('statusAll')}</option>
          <option value="completed">{t('statusCompleted')}</option>
          <option value="failed">{t('statusFailed')}</option>
        </select>

        <button className="filter-search-btn">
          <FiSearch />
          {t('searchButton')}
        </button>
        <button className="filter-reset-btn">
          <FiRefreshCw />
          {t('reset')}
        </button>
      </div>

      <div className="consultation-split-container">
        <div className={`consultation-list-pane ${!selectedConsultation ? 'full-width' : ''}`}>
          <div className="service-list-container">
            <div className="service-list-table-header">
              <h3>{t('consultationList')} <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal', marginLeft: '8px' }}>{t('totalItemsCount').replace('{count}', totalItems.toLocaleString())}</span></h3>
            </div>

            <div className="service-list-content-wrapper">
              {isLoading ? (
                <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>{t('loading')}</div>
              ) : isError ? (
                <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>{t('loadFailed')}</div>
              ) : (
                <table className="service-table">
                  <thead>
                    <tr>
                      <th style={{ width: '150px' }}>{t('receiverNumber')}</th>
                      <th style={{ width: '180px' }}>{t('consultationDate')}</th>
                      <th style={{ width: '100px' }}>{t('callDuration')}</th>
                      <th>{t('question')}</th>
                      {!selectedConsultation && <th>{t('answer')}</th>}
                      <th style={{ width: '80px', textAlign: 'center' }}>{t('statusLabel')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consultations.length > 0 ? (
                      consultations.map((item: ConsultationItem) => (
                        <tr
                          key={item.id}
                          onClick={() => handleRowClick(item)}
                          className={selectedConsultation?.id === item.id ? 'selected' : ''}
                        >
                          <td style={{ fontWeight: 500, color: '#1e293b' }}>{item.receiver_number || '-'}</td>
                          <td style={{ color: '#64748b' }}>{formatDateTime(item.call_start_time)}</td>
                          <td style={{ color: '#64748b' }}>
                            {item.call_duration_seconds ? formatDuration(item.call_duration_seconds) : formatDuration(item.response_time)}
                          </td>
                          <td style={{ color: '#334155', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.question}>
                            {item.question}
                          </td>
                          {!selectedConsultation && (
                            <td style={{ color: '#334155', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.answer}>
                              {item.answer}
                            </td>
                          )}
                          <td style={{ textAlign: 'center' }}>
                            <span className="status-active">
                              {/* 상태 필드가 명확하지 않아 일단 완료로 표시하거나 final_status가 있으면 사용 */}
                              {item.final_status === 'completed' || !item.final_status ? t('statusCompleted') : item.final_status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={selectedConsultation ? 5 : 6} style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                          {t('noConsultations')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {!isLoading && !isError && totalPages > 1 && (
              <div className="service-list-footer-wrapper">
                <div style={{ padding: '16px', display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {selectedConsultation && (
          <div className="consultation-detail-pane">
            <ConsultationDetailPanel
              consultation={selectedConsultation}
              onClose={closeDetailPanel}
            />
          </div>
        )}
      </div>

    </div>
  );
};

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiMail, FiSearch, FiRefreshCw } from 'react-icons/fi';
import { useLanguage } from '../hooks';
import { getMailHistoryDetail, getMailHistoryList } from '../api/mailHistoryApi';
import { Pagination } from '../components/common/Pagination';
import { ClaimEmailPreviewModal } from '../components/claim/ClaimEmailPreviewModal';
import './ClaimListPage.css';

export const ClaimListPage = () => {
  const { t } = useLanguage();

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | number | null>(null);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchSubject, setSearchSubject] = useState('');
  const [searchAgentName, setSearchAgentName] = useState('');
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['mail-history', currentPage, searchEmail, searchSubject, searchAgentName],
    queryFn: () => getMailHistoryList(currentPage, 20, searchEmail, searchSubject, searchAgentName),
  });

  const mailHistory = data?.items || [];
  const totalItems = data?.total || 0;
  const totalPages = data?.total_pages ?? 1;

  console.log('[ClaimListPage] Query data:', data);
  console.log('[ClaimListPage] mailHistory:', mailHistory);
  console.log('[ClaimListPage] totalItems:', totalItems);

  const { data: detailData, isLoading: isDetailLoading } = useQuery({
    queryKey: ['mail-history-detail', selectedHistoryId],
    queryFn: () => getMailHistoryDetail(selectedHistoryId as string | number),
    enabled: selectedHistoryId !== null,
  });

  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const formatSubject = (subject: string) => {
    if (!subject) return '-';
    // [CLAIM][LOW] 같은 태그 제거
    let formatted = subject.replace(/^\[CLAIM\]\[.*?\]\s*/i, '');
    // (call_id:...) 같은 부분 제거
    formatted = formatted.replace(/\s*\(call_id:.*?\)\s*$/i, '');
    return formatted.trim() || subject;
  };

  const handleRowClick = (historyId: string | number) => {
    setSelectedHistoryId(historyId);
    setShowEmailPreview(true);
  };

  const handleCloseEmailPreview = () => {
    setShowEmailPreview(false);
    setSelectedHistoryId(null);
  };

  const handleSearch = () => {
    console.log('[ClaimListPage] Search params:', {
      searchAgentName,
      searchEmail,
      searchSubject,
    });
    setCurrentPage(1);
    refetch();
  };

  const handleReset = () => {
    setSearchEmail('');
    setSearchSubject('');
    setSearchAgentName('');
    setCurrentPage(1);
  };

  return (
    <div className="claim-list-container">
      <div className="page-header">
        <div className="page-title-row">
          <span className="title-icon">
            <FiMail />
          </span>
          <h1 className="page-title">{t('claimList')}</h1>
        </div>
        <div className="page-description">{t('claimListDesc')}</div>
      </div>

      {/* Search Filter */}
      <div className="filter-section">
        <input 
          type="text" 
          className="filter-input" 
          placeholder={t('departmentMember')}
          value={searchAgentName}
          onChange={(e) => setSearchAgentName(e.target.value)}
        />
        <input 
          type="text" 
          className="filter-input" 
          placeholder={t('mailReceiverEmail')}
          value={searchEmail}
          onChange={(e) => setSearchEmail(e.target.value)}
        />
        
        <input 
          type="text" 
          className="filter-input" 
          placeholder={t('mailSubject')}
          value={searchSubject}
          onChange={(e) => setSearchSubject(e.target.value)}
        />

        <button className="btn-search" onClick={handleSearch}>
          <FiSearch /> {t('btnSearch')}
        </button>

        <button className="btn-reset" onClick={handleReset}>
          <FiRefreshCw /> {t('btnReset')}
        </button>
      </div>

      <div className="table-section-title">
        {t('claimServiceList')}
        <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal', marginLeft: '8px' }}>
          {t('totalItemsCount').replace('{count}', totalItems.toLocaleString())}
        </span>
      </div>

      <div className="claim-table-container">
        {isLoading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>{t('loading')}</div>
        ) : isError ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>
            {t('loadFailed')}
            <button className="mail-retry-btn" onClick={() => refetch()}>{t('retry')}</button>
          </div>
        ) : (
          <>
            <table className="claim-table">
              <thead>
                <tr>
                  <th style={{ width: '15%' }}>{t('departmentMember')}</th>
                  <th style={{ width: '25%' }}>{t('mailReceiverEmail')}</th>
                  <th style={{ width: '40%' }}>{t('mailSubject')}</th>
                  <th style={{ width: '20%' }}>{t('mailSentAt')}</th>
                </tr>
              </thead>
              <tbody>
                {mailHistory.length > 0 ? (
                  mailHistory.map((item) => (
                    <tr
                      key={item.history_id}
                      className={`mail-row ${selectedHistoryId === item.history_id ? 'selected' : ''}`}
                      onClick={() => handleRowClick(item.history_id)}
                    >
                      <td>{item.user_name || '-'}</td>
                      <td>{item.receiver_email || '-'}</td>
                      <td title={formatSubject(item.subject)} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {formatSubject(item.subject)}
                      </td>
                      <td style={{ color: '#64748b' }}>{formatDateTime(item.sent_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                      {t('claimNoData')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </>
        )}
      </div>

      <ClaimEmailPreviewModal
        isOpen={showEmailPreview && !isDetailLoading && !!detailData}
        onClose={handleCloseEmailPreview}
        emailContent={detailData?.content || ''}
        subject={formatSubject(mailHistory.find((item) => item.history_id === selectedHistoryId)?.subject || '')}
      />
    </div>
  );
};

import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { FiSearch, FiRefreshCw, FiPhoneIncoming } from 'react-icons/fi';
import { useLanguage } from '../hooks';
import { getRequests } from '../api/requestApi';
import { Pagination } from '../components/common/Pagination';
import './CallbackListPage.css';

export const CallbackListPage = () => {
  const { t } = useLanguage();
  
  // Filter States
  const [searchService, setSearchService] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // React Query
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['callbacks', currentPage, searchService, selectedStatus],
    queryFn: () => getRequests({
      page: currentPage,
      limit: 10,
      type: 'CALLBACK',
      svc_name: searchService,
      status: selectedStatus,
    }),
    placeholderData: keepPreviousData,
  });

  const callbacks = data?.items || [];
  const totalItems = data?.total || 0;
  const totalPages = data?.total_pages || 1;

  const handleSearch = () => {
    setCurrentPage(1);
    refetch();
  };

  const handleReset = () => {
    setSearchService('');
    setSelectedStatus('');
    setCurrentPage(1);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return t('callbackStatusPending');
      case 'completed': return t('callbackStatusCompleted');
      case 'failed': return t('callbackStatusFailed');
      default: return status;
    }
  };

  return (
    <div className="callback-list-container">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-row">
          <span className="title-icon"><FiPhoneIncoming /></span>
          <h1 className="page-title">{t('callbackList')}</h1>
        </div>
        <div className="page-description">{t('callbackListDesc')}</div>
      </div>

      {/* Search Filter */}
      <div className="filter-section">
        <input 
          type="text" 
          className="filter-input" 
          placeholder={t('callbackServiceFilter')}
          value={searchService}
          onChange={(e) => setSearchService(e.target.value)}
        />
        
        <select 
          className="filter-select"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="">{t('callbackStatusFilter')}</option>
          <option value="pending">{t('callbackStatusPending')}</option>
          <option value="completed">{t('callbackStatusCompleted')}</option>
          <option value="failed">{t('callbackStatusFailed')}</option>
        </select>

        <button className="btn-search" onClick={handleSearch}>
          <FiSearch /> {t('btnSearch')}
        </button>

        <button className="btn-reset" onClick={handleReset}>
          <FiRefreshCw /> {t('btnReset')}
        </button>
      </div>

      {/* Table Section */}
      <div className="table-section-title">
        {t('claimServiceList')}
        <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal', marginLeft: '8px' }}>
          {t('totalItemsCount').replace('{count}', totalItems.toLocaleString())}
        </span>
      </div>
      
      <div className="callback-table-container">
        {isLoading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>{t('loading')}</div>
        ) : isError ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>{t('loadFailed')}</div>
        ) : (
          <>
            <table className="callback-table">
              <thead>
                <tr>
                  <th style={{ width: '25%' }}>{t('claimServiceName')}</th>
                  <th style={{ width: '15%' }}>{t('callbackCustomerName')}</th>
                  <th style={{ width: '20%' }}>{t('callbackPhone')}</th>
                  <th style={{ width: '20%' }}>{t('callbackRequestTime')}</th>
                  <th style={{ width: '20%' }}>{t('callbackStatusFilter')}</th>
                </tr>
              </thead>
              <tbody>
                {callbacks.length > 0 ? (
                  callbacks.map((item) => (
                    <tr key={item.id}>
                      <td>{item.svc_name}</td>
                      <td>{item.customer_name || '-'}</td>
                      <td>{item.caller_phone}</td>
                      <td>{item.created_at}</td>
                      <td>
                        <span className={`status-badge ${item.status}`}>
                          {getStatusText(item.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                      {t('callbackNoData')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

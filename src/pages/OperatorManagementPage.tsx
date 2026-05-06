
import { useState, useEffect } from 'react';
import { useLanguage } from '../hooks';
import { Button } from '../components/common/Button';
import { AddOperatorPanel, OperatorFormData } from '../components/operator/AddOperatorPanel';
import { OperatorExcelUploadPanel } from '../components/operator/OperatorExcelUploadPanel';
import { Pagination } from '../components/common/Pagination';
import { getOperators, addOperator, uploadOperatorExcel, downloadOperatorTemplate, Operator } from '../api/operatorApi';
import './OperatorManagementPage.css';
import toast from 'react-hot-toast';

export const OperatorManagementPage = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [isExcelPanelOpen, setIsExcelPanelOpen] = useState(false);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [totalOperators, setTotalOperators] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const ITEMS_PER_PAGE = 10;

  const fetchOperators = async () => {
    setIsLoading(true);
    try {
      const response = await getOperators(
        selectedDept,
        searchTerm,
        currentPage,
        ITEMS_PER_PAGE
      );
      setOperators(response.items || []);
      setTotalOperators(response.total || 0);
      setTotalPages(response.total_pages || 1);
    } catch (error) {
      console.error('Failed to fetch operators:', error);
      toast.error(t('loadFailed'));
      setOperators([]);
      setTotalOperators(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOperators();
  }, [selectedDept, searchTerm, currentPage]);

  const handleAddOperator = async (data: OperatorFormData) => {
    try {
      await addOperator({
        operator_name: data.name,
        department: data.department,
        phone_number: data.phoneNumber,
      });
      toast.success(t('operatorAdded'));
      fetchOperators();
    } catch (error) {
      console.error('Failed to add operator:', error);
      const errorMessage = error instanceof Error ? error.message : t('userAddFailed');
      toast.error(errorMessage);
      throw error;
    }
  };

  const handleExcelUpload = async (file: File) => {
    try {
      const response = await uploadOperatorExcel(file);
      toast.success(`${response.count}${t('items')} ${t('excelUploaded')}`);
      fetchOperators();
    } catch (error) {
      console.error('Failed to upload excel:', error);
      const errorMessage = error instanceof Error ? error.message : t('uploadFailed');
      toast.error(errorMessage);
      throw error;
    }
  };

  const getDeptName = (deptCode: string) => {
    switch (deptCode) {
      case 'service_related': return t('deptServiceTeam');
      case 'inquiry': return t('deptGeneralInquiry');
      case 'complaint': return t('deptCSTeam');
      case 'operator_request': return t('deptMainNumber');
      case 'customer_support': return t('deptCustomerSupport');
      case 'unknown': return t('deptCustomerSupport'); // 하위 호환성
      default: return deptCode;
    }
  };

  const handleDownloadTemplate = async () => {
    setIsDownloading(true);
    try {
      const blob = await downloadOperatorTemplate();
      
      // Blob을 다운로드
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'operator_template.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success(t('templateDownloaded'));
    } catch (error) {
      console.error('Failed to download template:', error);
      const errorMessage = error instanceof Error ? error.message : t('downloadFailed');
      toast.error(errorMessage);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="operator-management-page">
      <div className="operator-management-page__content">
        <section className="operator-management-page__section">
          <div className="operator-management-page__card">
            <div className="operator-management-page__card-header">
              <div className="operator-management-page__header-text">
                <h1 className="operator-management-page__title">{t('operatorManagement')}</h1>
                <p className="operator-management-page__subtitle">
                  {t('operatorManagementSubtitle')} ({totalOperators}{t('items')})
                </p>
              </div>
              
              <div className="operator-management-page__header-actions">
                <div className="operator-management-page__buttons">
                  <Button 
                    variant="secondary" 
                    onClick={handleDownloadTemplate}
                    disabled={isDownloading}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '8px' }}>
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    {isDownloading ? t('downloading') : t('downloadTemplate')}
                  </Button>
                  <Button variant="secondary" onClick={() => setIsExcelPanelOpen(true)}>
                    {t('excelRegistration')}
                  </Button>
                  <Button variant="primary" onClick={() => setIsAddPanelOpen(true)}>
                    {t('individualRegistration')}
                  </Button>
                </div>

                <div className="operator-management-page__search-bar">
                  <select 
                    className="operator-management-page__search-select"
                    value={selectedDept}
                    onChange={(e) => {
                      setSelectedDept(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="all">{t('allDepartments')}</option>
                    <option value="service_related">{t('deptServiceTeam')}</option>
                    <option value="inquiry">{t('deptGeneralInquiry')}</option>
                    <option value="complaint">{t('deptCSTeam')}</option>
                    <option value="operator_request">{t('deptMainNumber')}</option>
                    <option value="customer_support">{t('deptCustomerSupport')}</option>
                  </select>
                  <input 
                    type="text" 
                    className="operator-management-page__search-input"
                    placeholder={t('searchByName')}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="operator-management-page__loading">
                <p>{t('loading')}</p>
              </div>
            ) : (
              <>
                <div className="operator-management-page__table-container">
                  <table className="operator-management-page__table">
                    <thead>
                      <tr>
                        <th>{t('department')}</th>
                        <th>{t('operatorName')}</th>
                        <th>{t('phoneNumber')}</th>
                        <th>{t('registeredAt')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {operators.length > 0 ? (
                        operators.map(op => (
                          <tr key={op.id}>
                            <td>{getDeptName(op.department)}</td>
                            <td>{op.operator_name}</td>
                            <td>{op.phone_number}</td>
                            <td>{new Date(op.created_at).toLocaleDateString('ko-KR')}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="operator-management-page__no-data">
                            {t('noData')}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="operator-management-page__pagination">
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
        </section>
      </div>

      <AddOperatorPanel 
        isOpen={isAddPanelOpen} 
        onClose={() => setIsAddPanelOpen(false)} 
        onSubmit={handleAddOperator} 
      />
      <OperatorExcelUploadPanel 
        isOpen={isExcelPanelOpen} 
        onClose={() => setIsExcelPanelOpen(false)} 
        onSubmit={handleExcelUpload} 
      />
    </div>
  );
};

import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../common/Button';
import { SearchInput } from '../common/SearchInput';
import { Badge } from '../common/Badge';
import { Pagination } from '../common/Pagination';
import { DocumentTable } from './DocumentTable';
import { UploadModal } from './UploadModal';
import { useLanguage, useDocument, useDocumentsQuery } from '../../hooks';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './DocumentList.css';

export const DocumentList = () => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { 
    searchQuery, 
    setSearchQuery, 
    pagination, 
    setPage,
    setDocuments,
    setPagination,
    setIsLoading
  } = useDocument();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // React Query로 문서 목록 조회
  const { data, isLoading, isError } = useDocumentsQuery(
    searchQuery,
    'all',
    '',
    '',
    pagination.currentPage
  );

  // 데이터가 로드되면 Context 업데이트
  useEffect(() => {
    if (data) {
      setDocuments(data.documents);
      setPagination({
        currentPage: data.pagination.page,
        totalPages: data.pagination.total_pages,
        itemsPerPage: data.pagination.page_size,
        totalItems: data.pagination.total,
      });
    }
  }, [data]);

  // 로딩 상태 동기화
  useEffect(() => {
    setIsLoading(isLoading);
  }, [isLoading]);

  // 에러 처리
  useEffect(() => {
    if (isError) {
      toast.error(t('loadDocumentsFailed'), { duration: 3000 });
    }
  }, [isError, t]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1); // 검색 시 첫 페이지로 이동
  };

  const handleNewDocument = () => {
    setIsUploadModalOpen(true);
  };

  const handleUploadSuccess = () => {
    // React Query 캐시를 무효화하여 백그라운드에서 자동 리프레시
    // 화면 깜빡임 없이 부드럽게 업데이트됩니다
    queryClient.invalidateQueries({ queryKey: ['documents'] });
  };

  return (
    <>
      <div className="document-list">
        <div className="document-list__header">
          <div className="document-list__title">
            <h2>{t('uploadedDocuments')}</h2>
            <Badge variant="primary">{pagination.totalItems}</Badge>
          </div>
          <div className="document-list__actions">
            <SearchInput
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t('search')}
            />
            <Button onClick={handleNewDocument} size="medium">
              <FiPlus />
              {t('newDocument')}
            </Button>
          </div>
        </div>
        
        <div className="document-list__content">
          <DocumentTable />
        </div>
        
        <div className="document-list__footer">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={handleUploadSuccess}
      />
    </>
  );
};


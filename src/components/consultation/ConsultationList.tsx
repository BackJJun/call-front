import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '../common/Badge';
import { Pagination } from '../common/Pagination';
import { ConsultationTable } from './ConsultationTable';
import { getConsultations } from '../../api/consultationApi';
import { ConsultationItem } from '../../types';
import { useLanguage } from '../../hooks';
import './ConsultationList.css';

interface ConsultationListProps {
  onSelectConsultation: (consultation: ConsultationItem | null) => void;
  selectedConsultation: ConsultationItem | null;
}

export const ConsultationList = ({ onSelectConsultation, selectedConsultation }: ConsultationListProps) => {
  const { t } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);

  // React Query로 데이터 fetching - 30초마다 자동 리프레시
  const { data, isLoading, isError } = useQuery({
    queryKey: ['consultations', currentPage],
    queryFn: () => getConsultations(currentPage),
    refetchInterval: 30000,
    staleTime: 25000,
  });

  const consultations = data?.items || [];
  const totalPages = data?.total_pages || 1;
  const total = data?.total || 0;

  return (
    <div className="consultation-list">
      <div className="consultation-list__header">
        <div className="consultation-list__title">
          <h2>{t('consultationHistory')}</h2>
          <Badge variant="primary">{total}</Badge>
        </div>
      </div>

      <div className="consultation-list__content">
        {isLoading ? (
          <div className="consultation-list__loading">{t('loading')}</div>
        ) : isError ? (
          <div className="consultation-list__loading">{t('loadFailed')}</div>
        ) : consultations.length === 0 ? (
          <div className="consultation-list__empty">
            <p>{t('noConsultations')}</p>
          </div>
        ) : (
          <ConsultationTable
            consultations={consultations}
            selectedConsultation={selectedConsultation}
            onSelectConsultation={onSelectConsultation}
          />
        )}
      </div>

      <div className="consultation-list__footer">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};


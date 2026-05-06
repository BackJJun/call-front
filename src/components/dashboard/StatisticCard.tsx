import { ReactNode } from 'react';
import './StatisticCard.css';

interface StatisticCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  loading?: boolean;
}

export const StatisticCard = ({
  title,
  value,
  icon,
  loading = false,
}: StatisticCardProps) => {
  // Handle null/undefined values gracefully
  const displayValue = value ?? '-';

  return (
    <div 
      className="statistic-card"
      role="article"
      aria-label={`${title}: ${loading ? '로딩 중' : displayValue}`}
    >
      {loading ? (
        <div className="statistic-card__loading" aria-live="polite" aria-busy="true">
          <div className="statistic-card__skeleton statistic-card__skeleton--title" />
          <div className="statistic-card__skeleton statistic-card__skeleton--value" />
          <span className="sr-only">통계 데이터 로딩 중</span>
        </div>
      ) : (
        <>
          <div className="statistic-card__header">
            {icon && <div className="statistic-card__icon" aria-hidden="true">{icon}</div>}
            <h3 className="statistic-card__title" id={`stat-${title.replace(/\s+/g, '-')}`}>
              {title}
            </h3>
          </div>
          <div 
            className="statistic-card__value"
            aria-labelledby={`stat-${title.replace(/\s+/g, '-')}`}
          >
            {displayValue}
          </div>
        </>
      )}
    </div>
  );
};

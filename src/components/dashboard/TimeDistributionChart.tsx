import { TimeDistributionPoint } from '../../types/dashboard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../../hooks/useLanguage';
import './TimeDistributionChart.css';

interface TimeDistributionChartProps {
  data: TimeDistributionPoint[];
  loading?: boolean;
}

export const TimeDistributionChart = ({
  data,
  loading = false,
}: TimeDistributionChartProps) => {
  const { t } = useLanguage();
  const safeData = data ?? [];

  if (loading) {
    return (
      <div className="time-distribution-chart">
        <h3 className="time-distribution-chart__title">
          {t("timeBasedDistribution")}
        </h3>
        <div className="time-distribution-chart__loading">
          <div className="time-distribution-chart__skeleton" />
        </div>
      </div>
    );
  }

  if (safeData.length === 0) {
    return (
      <div className="time-distribution-chart">
        <h3 className="time-distribution-chart__title">
          {t("timeBasedDistribution")}
        </h3>
        <div className="time-distribution-chart__empty">
          <p>{t("noDataToDisplay")}</p>
        </div>
      </div>
    );
  }

  // 시간대별 색상 결정 함수
  const getBarColor = (hour: number): string => {
    if (hour >= 0 && hour <= 5) return '#1e3a8a'; // 새벽: 어두운 파랑
    if (hour >= 6 && hour <= 11) return '#3b82f6'; // 오전: 연한 파랑
    if (hour >= 12 && hour <= 17) return '#f97316'; // 오후: 주황색
    return '#9333ea'; // 저녁: 보라색
  };

  // timeLabel에서 시간 추출 (예: "09:00" -> 9)
  const chartData = safeData.map((point) => {
    const hour = parseInt(point.timeLabel.split(':')[0], 10);
    return {
      hour,
      calls: point?.callCount ?? 0,
      fill: getBarColor(hour),
    };
  });

  return (
    <div className="time-distribution-chart">
      <h3 className="time-distribution-chart__title">
        {t("timeBasedDistribution")}
      </h3>
      <div className="time-distribution-chart__container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-primary)" />
            <XAxis 
              dataKey="hour" 
              tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
              stroke="var(--color-border-primary)"
            />
            <YAxis 
              tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
              stroke="var(--color-border-primary)"
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-primary)',
                borderRadius: 'var(--border-radius-md)',
                fontSize: '12px',
              }}
              labelFormatter={(value) => `${value}${t("hour")}`}
              formatter={(value: number) => [`${value}${t("count")}`, t("apiCallCount")]}
            />
            <Bar 
              dataKey="calls" 
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

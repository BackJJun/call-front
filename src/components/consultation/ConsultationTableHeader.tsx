import { useLanguage } from '../../hooks';

export const ConsultationTableHeader = () => {
  const { t } = useLanguage();

  return (
    <thead>
      <tr>
        <th>{t('question')}</th>
        <th>{t('answer')}</th>
        <th>{t('responseTime')}</th>
      </tr>
    </thead>
  );
};


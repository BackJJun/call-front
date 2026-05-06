import { ConsultationItem } from '../../types';
import { useLanguage } from '../../hooks';
import './ConsultationRow.css';

interface ConsultationRowProps {
  consultation: ConsultationItem;
  isSelected: boolean;
  onClick: () => void;
}

export const ConsultationRow = ({ consultation, isSelected, onClick }: ConsultationRowProps) => {
  const { t } = useLanguage();

  return (
    <tr
      className={`consultation-row ${isSelected ? 'consultation-row--selected' : ''}`}
      onClick={onClick}
    >
      <td className="consultation-row__question">
        {consultation.question}
      </td>
      <td className="consultation-row__answer">
        {consultation.answer}
      </td>
      <td className="consultation-row__time">
        {`${consultation.response_time.toFixed(3)}${t('secondsUnit')}`}
      </td>
    </tr>
  );
};


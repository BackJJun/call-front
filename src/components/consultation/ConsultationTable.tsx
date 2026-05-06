import { ConsultationItem } from '../../types';
import { ConsultationTableHeader } from './ConsultationTableHeader';
import { ConsultationRow } from './ConsultationRow';
import './ConsultationTable.css';

interface ConsultationTableProps {
  consultations: ConsultationItem[];
  selectedConsultation: ConsultationItem | null;
  onSelectConsultation: (consultation: ConsultationItem) => void;
}

export const ConsultationTable = ({
  consultations,
  selectedConsultation,
  onSelectConsultation,
}: ConsultationTableProps) => {
  return (
    <table className="consultation-table">
      <ConsultationTableHeader />
      <tbody className="consultation-table__body">
        {consultations.map((consultation) => (
          <ConsultationRow
            key={consultation.id}
            consultation={consultation}
            isSelected={selectedConsultation?.id === consultation.id}
            onClick={() => onSelectConsultation(consultation)}
          />
        ))}
      </tbody>
    </table>
  );
};


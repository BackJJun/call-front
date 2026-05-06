import { useState } from 'react';
import { ConsultationList } from '../components/consultation/ConsultationList';
import { ConsultationDetail } from '../components/consultation/ConsultationDetail';
import { ConsultationItem } from '../types';
import '../index.css'; // document-page-layout 스타일 재사용

export const ConsultationServiceDetail = () => {
  const [selectedConsultation, setSelectedConsultation] = useState<ConsultationItem | null>(null);

  return (
    <div className="document-page-layout">
      <ConsultationList
        selectedConsultation={selectedConsultation}
        onSelectConsultation={setSelectedConsultation}
      />
      <ConsultationDetail consultation={selectedConsultation} />
    </div>
  );
};

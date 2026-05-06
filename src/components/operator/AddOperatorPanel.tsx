import { useState, FormEvent } from 'react';
import { useLanguage } from '../../hooks';
import { Button } from '../common/Button';
import './AddOperatorPanel.css';

interface AddOperatorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: OperatorFormData) => Promise<void>;
}

export interface OperatorFormData {
  department: string;
  name: string;
  phoneNumber: string;
}

export const AddOperatorPanel = ({ isOpen, onClose, onSubmit }: AddOperatorPanelProps) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<OperatorFormData>({
    department: 'service_related',
    name: '',
    phoneNumber: '', 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
      // Reset form
      setFormData({
        department: 'service_related',
        name: '',
        phoneNumber: '',
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className={`add-operator-panel__overlay ${isOpen ? 'open' : ''}`} onClick={onClose} style={{ pointerEvents: isOpen ? 'auto' : 'none' }} />
      <div className={`add-operator-panel ${isOpen ? 'add-operator-panel--open' : ''}`}>
        <div className="add-operator-panel__header">
          <h2 className="add-operator-panel__title">{t('addOperator')}</h2>
          <button className="add-operator-panel__close-button" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form className="add-operator-panel__form" onSubmit={handleSubmit}>
          <div className="add-operator-panel__form-group">
            <label className="add-operator-panel__label">
              {t('department')} <span className="add-operator-panel__required">*</span>
            </label>
            <select
              name="department"
              className="add-operator-panel__select"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="service_related">{t('deptServiceTeam')}</option>
              <option value="inquiry">{t('deptGeneralInquiry')}</option>
              <option value="complaint">{t('deptCSTeam')}</option>
              <option value="operator_request">{t('deptMainNumber')}</option>
              <option value="customer_support">{t('deptCustomerSupport')}</option>
            </select>
          </div>

          <div className="add-operator-panel__form-group">
            <label className="add-operator-panel__label">
              {t('operatorName')} <span className="add-operator-panel__required">*</span>
            </label>
            <input
              name="name"
              className="add-operator-panel__input"
              value={formData.name}
              onChange={handleChange}
              placeholder={t('enterOperatorName')}
              required
            />
          </div>

          <div className="add-operator-panel__form-group">
            <label className="add-operator-panel__label">
              {t('phoneNumber')} <span className="add-operator-panel__required">*</span>
            </label>
            <input
              name="phoneNumber"
              className="add-operator-panel__input"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="010-0000-0000"
              required
            />
          </div>

          <div className="add-operator-panel__actions">
            <Button type="button" variant="secondary" fullWidth onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
              {isSubmitting ? t('adding') : t('add')}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

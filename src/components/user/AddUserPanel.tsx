import { useState, useEffect, FormEvent } from 'react';
import { useLanguage } from '../../hooks';
import { Button } from '../common/Button';
import './AddUserPanel.css';

interface AddUserPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (userData: UserFormData) => Promise<void>;
  editUser?: UserFormData & { user_id: string };
}

export interface UserFormData {
  tenant_name: string;
  user_name: string;
  user_email: string;
  role: 'ADMIN' | 'MANAGER' | 'USER';
  phone_number: string;

}

export const AddUserPanel = ({ isOpen, onClose, onSubmit, editUser }: AddUserPanelProps) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState<UserFormData>({
    tenant_name: '',
    user_name: '',
    user_email: '',
    role: 'USER',
    phone_number: '',

  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 패널이 열릴 때 editUser 값으로 폼 데이터 초기화
  useEffect(() => {
    if (!isOpen) return;

    // 다음 틱에서 실행하여 editUser prop이 확실히 업데이트된 후 처리
    const timer = setTimeout(() => {
      if (editUser) {
        setFormData({
          tenant_name: editUser.tenant_name || '',
          user_name: editUser.user_name || '',
          user_email: editUser.user_email || '',
          role: editUser.role as 'ADMIN' | 'MANAGER' | 'USER',
          phone_number: editUser.phone_number || '',

        });
      } else {
        setFormData({
          tenant_name: '',
          user_name: '',
          user_email: '',
          role: 'USER',
          phone_number: '',

        });
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [isOpen, editUser]);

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
      // 성공 시 폼 초기화
      setFormData({
        tenant_name: '',
        user_name: '',
        user_email: '',
        role: 'USER',
        phone_number: '',

      });
      onClose();
    } catch (error) {
      console.error('Failed to add user:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="add-user-panel__overlay" onClick={handleClose} />
      <div className={`add-user-panel ${isOpen ? 'add-user-panel--open' : ''}`}>
        <div className="add-user-panel__header">
          <h2 className="add-user-panel__title">{editUser ? t('editUser') : t('addUser')}</h2>
          <button
            className="add-user-panel__close-button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label={t('close')}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form className="add-user-panel__form" onSubmit={handleSubmit}>
          <div className="add-user-panel__form-group">
            <label htmlFor="tenant_name" className="add-user-panel__label">
              {t('companyNameRequired')} <span className="add-user-panel__required">{t('required')}</span>
            </label>
            <input
              id="tenant_name"
              name="tenant_name"
              type="text"
              className="add-user-panel__input"
              placeholder={t('enterCompanyName')}
              value={formData.tenant_name}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="add-user-panel__form-group">
            <label htmlFor="user_name" className="add-user-panel__label">
              {t('userNameRequired')} <span className="add-user-panel__required">{t('required')}</span>
            </label>
            <input
              id="user_name"
              name="user_name"
              type="text"
              className="add-user-panel__input"
              placeholder={t('enterUserName')}
              value={formData.user_name}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="add-user-panel__form-group">
            <label htmlFor="user_email" className="add-user-panel__label">
              {t('emailRequired')} <span className="add-user-panel__required">{t('required')}</span>
            </label>
            <input
              id="user_email"
              name="user_email"
              type="email"
              className="add-user-panel__input"
              placeholder={t('enterEmail')}
              value={formData.user_email}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="add-user-panel__form-group">
            <label htmlFor="role" className="add-user-panel__label">
              {t('roleRequired')} <span className="add-user-panel__required">{t('required')}</span>
            </label>
            <select
              id="role"
              name="role"
              className="add-user-panel__select"
              value={formData.role}
              onChange={handleChange}
              disabled={isSubmitting}
              required
            >
              <option value="USER">USER</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>



          <div className="add-user-panel__form-group">
            <label htmlFor="phone_number" className="add-user-panel__label">
              {t('phoneNumberOptional')}
            </label>
            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              className="add-user-panel__input"
              placeholder={t('enterPhoneNumber')}
              value={formData.phone_number}
              onChange={handleChange}
              disabled={isSubmitting}
            />
          </div>

          <div className="add-user-panel__actions">
            <Button
              type="button"
              variant="secondary"
              size="large"
              fullWidth
              onClick={handleClose}
              disabled={isSubmitting}
            >
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="large"
              fullWidth
              disabled={isSubmitting}
            >
              {isSubmitting ? (editUser ? t('updating') : t('adding')) : (editUser ? t('editUser') : t('addUser'))}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

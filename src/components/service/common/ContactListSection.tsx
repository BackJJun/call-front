import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { Contact, ServiceType } from './serviceFormTypes';

interface ContactListSectionProps {
  t: (key: string) => string;
  selectedType: ServiceType | null;
  contactList: Contact[];
  useSecondaryPhone: boolean;
  errors: Record<string, boolean>;
  onAddContact: () => void;
  onDeleteContact: (id: number) => void;
  onSecondaryPhoneChange: (id: number, value: string) => void;
}

export const ContactListSection = ({
  t,
  selectedType,
  contactList,
  useSecondaryPhone,
  errors,
  onAddContact,
  onDeleteContact,
  onSecondaryPhoneChange,
}: ContactListSectionProps) => {
  return (
    <>
      <div className="contact-list-header">
        <div className="content-desc" style={{ marginBottom: 0 }}>
          {selectedType === 'CLAIM' ? t('claimSettingsDesc') : t('contactListDesc')}
        </div>
        <button className="btn-add-contact" onClick={onAddContact}>
          <FiPlus /> {t('addContact')}
        </button>
      </div>

      <table className="contact-table">
        <thead>
          <tr>
            <th>{t('contactName')}</th>
            <th>{t('contactPosition')}</th>
            <th>역할</th>
            {selectedType === 'OPERATOR' && <th>{t('contactDept')}</th>}
            <th>{t('contactPhone')}</th>
            {selectedType === 'OPERATOR' && <th>{t('contactSecondaryPhone')}</th>}
            {selectedType !== 'OPERATOR' && <th>{t('contactEmail')}</th>}
            <th style={{ width: '40px' }}></th>
          </tr>
        </thead>
        <tbody>
          {contactList.map((contact) => (
            <tr key={contact.id}>
              <td>{contact.name}</td>
              <td>{contact.position}</td>
              <td>{contact.role || '-'}</td>
              {selectedType === 'OPERATOR' && <td>{contact.dept_name || '-'}</td>}
              <td>{contact.phone}</td>
              {selectedType === 'OPERATOR' && (
                <td>
                  <input
                    type="text"
                    className={`contact-secondary-input ${useSecondaryPhone && errors.secondary_phone && !contact.secondary_phone ? 'error' : ''}`}
                    placeholder={t('secondaryPhonePlaceholder')}
                    value={contact.secondary_phone || ''}
                    disabled={!useSecondaryPhone}
                    onChange={(e) => onSecondaryPhoneChange(contact.id, e.target.value)}
                  />
                </td>
              )}
              {selectedType !== 'OPERATOR' && <td>{contact.email || '-'}</td>}
              <td>
                <button className="btn-delete-contact" onClick={() => onDeleteContact(contact.id)}>
                  <FiTrash2 />
                </button>
              </td>
            </tr>
          ))}
          {contactList.length === 0 && (
            <tr>
              <td colSpan={selectedType === 'OPERATOR' ? 7 : 6} style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                {t('noContacts')}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
};

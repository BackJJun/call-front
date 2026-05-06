import { FiCheck } from 'react-icons/fi';

interface ClaimSettingsSectionProps {
  t: (key: string) => string;
  errors: Record<string, boolean>;
  connectionType: 'use' | 'unused' | null;
  notificationMethods: string[];
  setConnectionType: (value: 'use' | 'unused') => void;
  toggleNotificationMethod: (method: string) => void;
}

export const ClaimSettingsSection = ({
  t,
  errors,
  connectionType,
  notificationMethods,
  setConnectionType,
  toggleNotificationMethod,
}: ClaimSettingsSectionProps) => {
  return (
    <div className="claim-settings-section">
      <div className="form-group">
        <label className="form-label">{t('claimConnectType')}</label>
        <div className="radio-card-group">
          <div className={`radio-card ${connectionType === 'use' ? 'selected' : ''} ${errors.connectionType ? 'error' : ''}`} onClick={() => setConnectionType('use')}>
            <div className="radio-card-content">
              <span className="radio-card-title">{t('claimConnectUse')}</span>
              <span className="radio-card-desc">{t('claimConnectUseDesc')}</span>
            </div>
            <div className="radio-check">
              {connectionType === 'use' && <FiCheck />}
            </div>
          </div>
          <div className={`radio-card ${connectionType === 'unused' ? 'selected' : ''} ${errors.connectionType ? 'error' : ''}`} onClick={() => setConnectionType('unused')}>
            <div className="radio-card-content">
              <span className="radio-card-title">{t('claimConnectUnused')}</span>
              <span className="radio-card-desc">{t('claimConnectUnusedDesc')}</span>
            </div>
            <div className="radio-check">
              {connectionType === 'unused' && <FiCheck />}
            </div>
          </div>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">{t('claimNotifyMethod')}</label>
        <div className="checkbox-group">
          {['sms', 'email', 'kakao'].map((method) => (
            <div key={method} className="checkbox-label" onClick={() => toggleNotificationMethod(method)}>
              <div className={`custom-checkbox ${notificationMethods.includes(method) ? 'checked' : ''}`}>
                {notificationMethods.includes(method) && <FiCheck size={14} />}
              </div>
              <span style={{ fontSize: '14px', fontWeight: 500 }}>
                {method === 'sms' && 'SMS'}
                {method === 'email' && '이메일'}
                {method === 'kakao' && '카카오 알림톡'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

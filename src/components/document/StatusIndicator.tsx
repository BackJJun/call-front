import { UploadStatus } from '../../types';
import { FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi';
import { useLanguage } from '../../hooks';
import './StatusIndicator.css';

interface StatusIndicatorProps {
  status: UploadStatus;
  label?: string;
}

const statusConfig = {
  success: {
    icon: FiCheckCircle,
    textKey: 'success',
    className: 'status-indicator--success',
  },
  failed: {
    icon: FiXCircle,
    textKey: 'failed',
    className: 'status-indicator--failed',
  },
  uploading: {
    icon: FiLoader,
    textKey: 'uploading',
    className: 'status-indicator--uploading',
  },
};

export const StatusIndicator = ({ status, label }: StatusIndicatorProps) => {
  const { t } = useLanguage();
  const config = statusConfig[status];
  const Icon = config.icon;
  const displayText = label || t(config.textKey);

  return (
    <div className={`status-indicator ${config.className}`}>
      <Icon className={`status-indicator__icon ${status === 'uploading' ? 'status-indicator__icon--spinning' : ''}`} />
      <span className="status-indicator__text">{displayText}</span>
    </div>
  );
};


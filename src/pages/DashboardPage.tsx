import { FiAlertTriangle, FiFile } from "react-icons/fi";
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../hooks';
import "./DashboardPage.css";

// Mock data for charts
const generateSparklineData = () => [
  { value: 5 }, { value: 8 }, { value: 12 }, { value: 7 }, { value: 15 }, 
  { value: 10 }, { value: 18 }, { value: 14 }, { value: 20 }, { value: 13 }
];

// Mock call list data
const mockCallList = [
  { id: 1, serviceName: "상담 시나리오 콜 서비스-1", type: "FAQ", phone: "010-1234-5678", status: "진행중" },
  { id: 2, serviceName: "상담 시나리오 콜 서비스-2", type: "FAQ", phone: "010-1234-5678", status: "대기" },
  { id: 3, serviceName: "상담 시나리오 콜 서비스-3", type: "교환수", phone: "010-1234-5678", status: "진행중" },
  { id: 4, serviceName: "상담 시나리오 콜 서비스-4", type: "교환수", phone: "010-1234-5678", status: "진행중" },
  { id: 5, serviceName: "상담 시나리오 콜 서비스-5", type: "FAQ", phone: "010-1234-5678", status: "대기" },
  { id: 6, serviceName: "상담 시나리오 콜 서비스-6", type: "FAQ", phone: "010-1234-5678", status: "대기" },
  { id: 7, serviceName: "상담 시나리오 콜 서비스-7", type: "FAQ", phone: "010-1234-5678", status: "대기" },
  { id: 8, serviceName: "상담 시나리오 콜 서비스-8", type: "FAQ", phone: "010-1234-5678", status: "대기" },
  { id: 9, serviceName: "상담 시나리오 콜 서비스-9", type: "FAQ", phone: "010-1234-5678", status: "대기" },
];

export const DashboardPage = () => {
  const { t } = useLanguage();

  // Mock channel queue data (moved inside component to use t)
  const mockChannelQueue = [
    { name: "상담 시나리오 콜 서비스", usage: t('channelUsageStatus').replace('{usage}', '21').replace('{total}', '32'), waiting: t('currentWaiting').replace('{count}', '7') },
    { name: "상담 시나리오 콜 서비스", usage: t('channelUsageStatus').replace('{usage}', '21').replace('{total}', '32'), waiting: t('currentWaiting').replace('{count}', '7') },
    { name: "상담 시나리오 콜 서비스", usage: t('channelUsageStatus').replace('{usage}', '21').replace('{total}', '32'), waiting: t('currentWaiting').replace('{count}', '7') },
  ];

  // Mock top reference documents (moved inside component to use t)
  const mockTopDocs = [
    { name: "시나리오 문서.txt", count: 70 },
    { name: "시나리오 안내문구 샘플.docx", count: 28 },
    { name: "시콤봇 안내문구 샘플-2.docx", count: 20 },
  ];

  // Mock alerts (moved inside component to use t)
  const mockAlerts = [
    { message: t('alertDropIncrease'), time: t('alertTimeAgo').replace('{time}', '5') },
    { message: t('alertDelayIncrease'), time: "" },
    { message: t('alertFailure'), time: "" },
  ];

  const statsCards = [
    { 
      title: t('statTotalCalls'), 
      value: `13${t('statUnitItems')}`, 
      change: `▲ 13${t('statUnitItems')} ${t('statIncrease')}`, 
      changeType: "up",
      color: "#ef4444",
      data: generateSparklineData()
    },
    { 
      title: t('statSuccessRate'), 
      value: "82%", 
      change: `▲ 5% ${t('statIncrease')}`, 
      changeType: "up",
      color: "#22c55e",
      data: generateSparklineData()
    },
    { 
      title: t('statDropRate'), 
      value: "13%", 
      change: `▼ 13% ${t('statDecrease')}`, 
      changeType: "down",
      color: "#3b82f6",
      data: generateSparklineData()
    },
    { 
      title: t('statTransferRate'), 
      value: "13%", 
      change: `▲ 13% ${t('statIncrease')}`, 
      changeType: "up",
      color: "#f97316",
      data: generateSparklineData()
    },
    { 
      title: t('statCallback'), 
      value: `13${t('statUnitItems')}`, 
      change: `▲ 13${t('statUnitItems')} ${t('statIncrease')}`, 
      changeType: "up",
      color: "#8b5cf6",
      data: generateSparklineData()
    },
  ];

  const getStatusBadgeClass = (status: string) => {
    switch(status) {
      case "진행중": return "status-badge--active";
      case "대기": return "status-badge--waiting";
      default: return "";
    }
  };

  const getTypeBadgeClass = (type: string) => {
    switch(type) {
      case "FAQ": return "type-badge--faq";
      case "교환수": return "type-badge--agent";
      default: return "";
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-page__content">
        {/* Header */}
        <div className="dashboard-page__header">
          <div className="dashboard-page__header-text">
            <h1 className="dashboard-page__title">{t('dashboardTitle')}</h1>
            <p className="dashboard-page__subtitle">{t('dashboardSubtitle')}</p>
          </div>
        </div>

        {/* Top Stats Cards */}
        <div className="dashboard-stats-row">
          {statsCards.map((card, index) => (
            <div key={index} className="dashboard-stat-card">
              <div className="dashboard-stat-card__header">
                <span className="dashboard-stat-card__title">{card.title}</span>
                <span className={`dashboard-stat-card__change ${card.changeType === 'up' ? 'change--up' : 'change--down'}`}>
                  {card.change}
                </span>
              </div>
              <div className="dashboard-stat-card__body">
                <div className="dashboard-stat-card__chart">
                  <ResponsiveContainer width="100%" height={40}>
                    <LineChart data={card.data}>
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke={card.color} 
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <span className="dashboard-stat-card__value">{card.value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Middle Row: Channel Usage, Routing Status, Alerts */}
        <div className="dashboard-middle-row">
          {/* Channel Usage */}
          <div className="dashboard-panel">
            <h3 className="dashboard-panel__title">{t('realtimeChannelUsage')}</h3>
            <div className="channel-usage">
              <span className="channel-usage__label">{t('channelUsageCurrent').replace('{usage}', '34').replace('{total}', '24')}</span>
              <div className="channel-usage__bar">
                <div className="channel-usage__fill" style={{ width: '70%' }}></div>
              </div>
            </div>
          </div>

          {/* Routing Status */}
          <div className="dashboard-panel">
            <h3 className="dashboard-panel__title">{t('currentRoutingStatus')}</h3>
            <div className="routing-status">
              <span className="routing-status__indicator"></span>
              <div className="routing-status__info">
                <span className="routing-status__label">{t('normalDistribution')}</span>
                <span className="routing-status__description">{t('routingDescription')}</span>
              </div>
            </div>
          </div>

          {/* Alerts */}
          <div className="dashboard-panel dashboard-panel--alert">
            <h3 className="dashboard-panel__title">
              <FiAlertTriangle className="alert-icon" />
              {t('alertNotifications')}
            </h3>
            <div className="alert-list">
              {mockAlerts.map((alert, index) => (
                <div key={index} className="alert-item">
                  <span className="alert-item__message">{alert.message}</span>
                  {alert.time && <span className="alert-item__time">{alert.time}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="dashboard-bottom-row">
          {/* Call List */}
          <div className="dashboard-call-list">
            <div className="dashboard-call-list__header">
              <h3 className="dashboard-panel__title">{t('callList')}</h3>
              <span className="dashboard-call-list__desc">{t('callListDesc')}</span>
            </div>
            <div className="call-list-table-wrapper">
              <table className="call-list-table">
                <thead>
                  <tr>
                    <th>{t('claimServiceName')}</th>
                    <th>{t('callServiceType')}</th>
                    <th>{t('callConnectionNumber')}</th>
                    <th>{t('callStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {mockCallList.map((call) => (
                    <tr key={call.id}>
                      <td>{call.serviceName}</td>
                      <td>
                        <span className={`type-badge ${getTypeBadgeClass(call.type)}`}>
                          {call.type === 'FAQ' ? 'FAQ' : t('typeAgent')}
                        </span>
                      </td>
                      <td>{call.phone}</td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(call.status)}`}>
                          {call.status === '진행중' ? t('statusProgress') : t('statusWaiting')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Side Panels */}
          <div className="dashboard-right-panels">
            {/* Channel Queue */}
            <div className="dashboard-panel">
              <h3 className="dashboard-panel__title">{t('channelQueueTitle')}</h3>
              <div className="channel-queue-list">
                {mockChannelQueue.map((item, index) => (
                  <div key={index} className="channel-queue-item">
                    <div className="channel-queue-item__icon">📞</div>
                    <div className="channel-queue-item__info">
                      <span className="channel-queue-item__name">{item.name}</span>
                      <span className="channel-queue-item__usage">{item.usage}</span>
                    </div>
                    <span className="channel-queue-item__waiting">{item.waiting}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Reference Documents */}
            <div className="dashboard-panel">
              <h3 className="dashboard-panel__title">{t('topReferenceDocs')}</h3>
              <div className="top-docs-list">
                {mockTopDocs.map((doc, index) => (
                  <div key={index} className="top-doc-item">
                    <FiFile className="top-doc-item__icon" />
                    <span className="top-doc-item__name">{doc.name}</span>
                    <span className="top-doc-item__count">{t('refCount').replace('{count}', doc.count.toString())}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

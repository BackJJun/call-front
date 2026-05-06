import { useState, useContext, useEffect, useCallback } from 'react';
import { FiPlus, FiSearch, FiRefreshCw, FiHeadphones, FiEdit2 } from 'react-icons/fi';
import { CreateServiceModal } from '../components/service/CreateServiceModal';
import { LanguageContext } from '../contexts/LanguageContext';
import toast from 'react-hot-toast';
import { getServices, getServiceDetail, GetServiceListParams, ServiceDetailResponse } from '../api/serviceApi';
import './CallBotoServicePage.css';

interface ServiceItem {
  id: string | number;
  svc_id?: string | number;
  svc_name: string;
  svc_type: 'FAQ' | 'OPERATOR' | 'CLAIM' | 'RESERVATION' | 'SECRETARY' | 'CALLBACK';
  phone_number: string;
  channel_pack: string;
  status: 'active' | 'inactive';
  // API ?묐떟???곕씪 ?꾨뱶紐낆씠 ?ㅻ? ???덉쑝誘濡??좎뿰?섍쾶 泥섎━
  call_count_24h?: string | number;
  [key: string]: any;
}

export const CallBotoServicePage = () => {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceDetailResponse | null>(null);
  const [editingLoadingId, setEditingLoadingId] = useState<string | number | null>(null);

  // ?꾪꽣 ?곹깭 愿由?
  const [filters, setFilters] = useState<GetServiceListParams>({
    page: 1,
    size: 10,
  });

  // ?낅젰 ?꾨뱶 ?곹깭 愿由?(寃??踰꾪듉 ?꾨Ⅴ湲???媛?
  const [inputValues, setInputValues] = useState({
    svc_name: '',
    svc_type: '',
    phone_number: '',
    channel_pack: '',
    status: '', // API ?뚮씪誘명꽣?먮뒗 ?놁?留?UI?먮뒗 ?덉쓬 (?꾩슂 ??API ?뚮씪誘명꽣??異붽? 怨좊젮)
  });

  const { t } = useContext(LanguageContext)!;

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getServices(filters);
      console.log('GET /api/v1/services Response:', response); // ?붿껌?ы빆: ?곗씠??洹몃?濡?肄섏넄 異쒕젰

      // ?묐떟 援ъ“???곕씪 ?곗씠???ㅼ젙 (留뚯빟 items 諛곗뿴濡??⑤떎硫?response.items, 諛곗뿴 ?먯껜?쇰㈃ response)
      const dataList = Array.isArray(response) ? response : (response.items || []);
      setServices(dataList);
      window.dispatchEvent(new Event('services-updated'));
    } catch (error) {
      console.error('Failed to load services:', error);
      // ?먮윭 泥섎━ (?좎뒪??硫붿떆吏 ??
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInputValues(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = () => {
    setFilters(prev => ({
      ...prev,
      svc_name: inputValues.svc_name || undefined,
      svc_type: inputValues.svc_type || undefined,
      // phone_number select box??UI ?곸쑝濡?connectionNumber?쇨퀬 ?섏뼱?덉쓬
      // API ?뚮씪誘명꽣 留ㅽ븨 ?뺤씤 ?꾩슂. ?ш린?쒕뒗 phone_number濡?媛??
      phone_number: inputValues.phone_number || undefined,
      channel_pack: inputValues.channel_pack || undefined,
      page: 1, // 寃????1?섏씠吏濡?珥덇린??
    }));
  };

  const handleReset = () => {
    setInputValues({
      svc_name: '',
      svc_type: '',
      phone_number: '',
      channel_pack: '',
      status: '',
    });
    setFilters({
      page: 1,
      size: 10,
    });
  };

  const handleEditService = async (service: ServiceItem) => {
    const svcId = service.svc_id ?? service.id;
    if (svcId === undefined || svcId === null) {
      toast.error('svc_id媛 ?놁뼱 ?섏젙?????놁뒿?덈떎.');
      return;
    }

    setEditingLoadingId(svcId);
    try {
      const detailData = await getServiceDetail(svcId);
      if (!detailData) {
        toast.error('?쒕퉬???곸꽭 ?뺣낫瑜?李얠쓣 ???놁뒿?덈떎.');
        return;
      }

      setEditingService(detailData);
      setIsModalOpen(true);
    } catch (error) {
      console.error('Failed to fetch service detail:', error);
      toast.error('?쒕퉬???곸꽭 議고쉶???ㅽ뙣?덉뒿?덈떎.');
    } finally {
      setEditingLoadingId(null);
    }
  };

  const getBadgeClass = (type: string) => {
    switch (type) {
      case 'FAQ': return 'type-faq';
      case 'OPERATOR': return 'type-operator';
      case 'CLAIM': return 'type-claim';
      case 'RESERVATION': return 'type-reservation';
      case 'SECRETARY': return 'type-secretary';
      case 'CALLBACK': return 'type-callback';
      default: return '';
    }
  };

  const getServiceLabel = (type: string) => {
    switch (type) {
      case 'FAQ': return t('serviceTypeFaq');
      case 'OPERATOR': return t('serviceTypeOperator');
      case 'CLAIM': return t('serviceTypeClaim');
      case 'RESERVATION': return t('serviceTypeReservation');
      case 'SECRETARY': return t('serviceTypeSecretary');
      case 'CALLBACK': return t('serviceTypeCallback');
      default: return type;
    }
  };

  return (
    <div className="callboto-service-page">
      <div className="service-list-header">
        <div className="service-list-title">
          <h2>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#e0e7ff',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              color: '#4a6cf7'
            }}>
              <FiHeadphones size={20} />
            </span>
            {t('serviceList')}
          </h2>
          <p>{t('serviceListDesc')}</p>
        </div>
        <button
          className="create-service-btn"
          onClick={() => {
            setEditingService(null);
            setIsModalOpen(true);
          }}
        >
          <FiPlus />
          {t('createService')}
        </button>
      </div>

      <div className="service-filter-bar">
        <input
          type="text"
          name="svc_name"
          placeholder={t('serviceName')}
          className="filter-input"
          value={inputValues.svc_name}
          onChange={handleInputChange}
        />
        <select
          name="svc_type"
          className="filter-select"
          value={inputValues.svc_type}
          onChange={handleInputChange}
        >
          <option value="">{t('serviceType')}</option>
          <option value="FAQ">{t('serviceTypeFaq')}</option>
          <option value="OPERATOR">{t('serviceTypeOperator')}</option>
          <option value="CLAIM">{t('serviceTypeClaim')}</option>
          <option value="RESERVATION">{t('serviceTypeReservation')}</option>
          <option value="SECRETARY">{t('serviceTypeSecretary')}</option>
          <option value="CALLBACK">{t('serviceTypeCallback')}</option>
        </select>
        <select
          name="phone_number"
          className="filter-select"
          value={inputValues.phone_number}
          onChange={handleInputChange}
        >
          <option value="">{t('connectionNumber')}</option>
          {/* ?꾪솕踰덊샇 紐⑸줉? 異뷀썑 API ?곕룞 ?꾩슂?????덉쓬 */}
        </select>
        <input
          type="text"
          name="channel_pack"
          placeholder={t('channelPack')}
          className="filter-input"
          style={{ width: '150px' }}
          value={inputValues.channel_pack}
          onChange={handleInputChange}
        />
        <select
          name="status"
          className="filter-select"
          value={inputValues.status}
          onChange={handleInputChange}
        >
          <option value="">{t('serviceStatus')}</option>
          <option value="active">{t('active')}</option>
          <option value="inactive">{t('inactive')}</option>
        </select>
        <button className="filter-search-btn" onClick={handleSearch} disabled={loading}>
          <FiSearch />
          {t('search')}
        </button>
        <button className="filter-reset-btn" onClick={handleReset}>
          <FiRefreshCw />
          {t('reset')}
        </button>
      </div>

      <div className="service-list-container">
        <div className="service-list-table-header">
          <h3>{t('serviceList')}</h3>
        </div>
        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
        ) : (
          <table className="service-table">
            <thead>
              <tr>
                <th>{t('serviceName')}</th>
                <th style={{ textAlign: 'center' }}>{t('serviceType')}</th>
                <th>{t('connectionNumber')}</th>
                <th>{t('channelPack')}</th>
                <th style={{ textAlign: 'center' }}>{t('serviceStatus')}</th>
                <th style={{ textAlign: 'right' }}>{t('recentCallCount')}</th>
                <th style={{ textAlign: 'center' }}>{t('edit')}</th>
              </tr>
            </thead>
            <tbody>
              {services.length > 0 ? (
                services.map((service, index) => (
                  <tr key={service.id || index}>
                    <td>{service.svc_name || service.name}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`service-type-badge ${getBadgeClass(service.svc_type || service.type)}`}>
                        {getServiceLabel(service.svc_type || service.type)}
                      </span>
                    </td>
                    <td>{service.phone_number || service.phoneNumber || '-'}</td>
                    <td>{service.channel_pack || service.channelPack || '-'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={service.status === 'active' ? 'status-active' : 'status-inactive'}>
                        {service.status === 'active' ? t('active') : t('inactive')}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {service.call_count_24h || service.callCount24h || '0'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="service-edit-btn"
                        onClick={() => handleEditService(service)}
                        disabled={editingLoadingId === (service.svc_id ?? service.id)}
                        title={t('edit')}
                      >
                        <FiEdit2 />
                        {editingLoadingId === (service.svc_id ?? service.id) ? (t('loading') || 'Loading...') : t('edit')}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>
                    {t('noData')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <CreateServiceModal
        isOpen={isModalOpen}
        initialService={editingService}
        onClose={() => {
          setIsModalOpen(false);
          setEditingService(null);
          fetchServices(); // ?쒕퉬???앹꽦 ??紐⑸줉 媛깆떊
        }}
      />
    </div>
  );
};


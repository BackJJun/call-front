import { useEffect, useMemo, useState } from 'react';
import { FiPlus, FiRefreshCw, FiSearch, FiUsers } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '../hooks';
import { Pagination } from '../components/common/Pagination';
import { getCustomers } from '../api/customerApi';
import './CustomerManagementPage.css';

type ListType = 'white' | 'black';

interface CustomerItem {
  id: number;
  name: string;
  phone: string;
  createdAt: string;
}

interface CustomerFormData {
  listType: ListType;
  name: string;
  phone: string;
}

export const CustomerManagementPage = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ListType>('white');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const [whiteList, setWhiteList] = useState<CustomerItem[]>([]);
  const [blackList, setBlackList] = useState<CustomerItem[]>([]);
  const [formData, setFormData] = useState<CustomerFormData>({
    listType: 'white',
    name: '',
    phone: '',
  });

  const itemsPerPage = 10;
  const { data: customersData, isLoading, isError, refetch } = useQuery({
    queryKey: ['customers', activeTab],
    queryFn: () => getCustomers({ list_type: activeTab, page: 1, limit: 500 }),
  });

  useEffect(() => {
    if (!customersData) return;
    if (activeTab === 'white') {
      setWhiteList(customersData.items);
      return;
    }
    setBlackList(customersData.items);
  }, [activeTab, customersData]);

  const list = activeTab === 'white' ? whiteList : blackList;
  const setList = activeTab === 'white' ? setWhiteList : setBlackList;

  const filteredList = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return list;
    return list.filter((item) => {
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.phone.toLowerCase().includes(keyword)
      );
    });
  }, [list, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / itemsPerPage));
  const pagedItems = filteredList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleTabChange = (tab: ListType) => {
    setActiveTab(tab);
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handleSearch = () => {
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchTerm('');
    setCurrentPage(1);
    refetch();
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ listType: 'white', name: '', phone: '' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ listType: 'white', name: '', phone: '' });
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.phone.trim()) return;

    if (editingId !== null) {
      setList((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: formData.name.trim(),
                phone: formData.phone.trim(),
              }
            : item
        )
      );
    } else {
      const targetList = formData.listType === 'white' ? whiteList : blackList;
      const nextId = Math.max(0, ...targetList.map((item) => item.id)) + 1;
      const newItem: CustomerItem = {
        id: nextId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        createdAt: new Date().toISOString(),
      };

      if (formData.listType === 'white') {
        setWhiteList((prev) => [newItem, ...prev]);
      } else {
        setBlackList((prev) => [newItem, ...prev]);
      }
    }

    closeModal();
  };

  const handleDelete = () => {
    if (deleteTargetId === null) return;
    setList((prev) => prev.filter((item) => item.id !== deleteTargetId));
    setDeleteTargetId(null);
  };

  return (
    <div className="department-management-container">
      <div className="page-header">
        <div className="page-title-row">
          <span className="title-icon"><FiUsers /></span>
          <h1 className="page-title">{t('customerManagement')}</h1>
        </div>
        <div className="page-description">{t('customerManagementDesc')}</div>
      </div>

      <div className="filter-section">
        <input
          type="text"
          className="filter-input"
          placeholder={t('customerSearchPlaceholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <button className="btn-search" onClick={handleSearch}>
          <FiSearch /> {t('btnSearch')}
        </button>

        <button className="btn-reset" onClick={handleReset}>
          <FiRefreshCw /> {t('btnReset')}
        </button>

        <div style={{ flex: 1 }} />

        <button className="btn-add" onClick={openCreateModal}>
          <FiPlus /> {t('addCustomer')}
        </button>
      </div>

      <div className="tab-navigation">
        <button
          className={`tab-item ${activeTab === 'white' ? 'active' : ''}`}
          onClick={() => handleTabChange('white')}
        >
          {t('whiteListTab')}
        </button>
        <button
          className={`tab-item ${activeTab === 'black' ? 'active' : ''}`}
          onClick={() => handleTabChange('black')}
        >
          {t('blackListTab')}
        </button>
      </div>

      <div className="table-section-title">
        {activeTab === 'white' ? t('whiteListTab') : t('blackListTab')}
        <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal', marginLeft: '8px' }}>
          {t('totalItemsCount').replace('{count}', filteredList.length.toLocaleString())}
        </span>
      </div>

      <div className="department-table-container">
        <table className="department-table">
          <thead>
            <tr>
              <th style={{ width: '34%' }}>{t('customerName')}</th>
              <th style={{ width: '34%' }}>{t('phoneNumber')}</th>
              <th style={{ width: '32%' }}>{t('registeredAt')}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                  {t('loading')}
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
                  {t('customerLoadFailed')}
                </td>
              </tr>
            ) : pagedItems.length > 0 ? (
              pagedItems.map((item) => (
                <tr key={item.id}>
                  <td className="dept-name">{item.name}</td>
                  <td>{item.phone}</td>
                  <td>{new Date(item.createdAt).toLocaleDateString('ko-KR')}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                  {t('noCustomers')}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">{editingId ? t('editCustomer') : t('addCustomer')}</h2>

            <div className="form-group">
              <label className="form-label">{t('customerListType')}</label>
              <select
                className="form-input"
                value={formData.listType}
                onChange={(e) => setFormData((prev) => ({ ...prev, listType: e.target.value as ListType }))}
              >
                <option value="white">{t('whiteListTab')}</option>
                <option value="black">{t('blackListTab')}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('customerName')} <span className="required">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder={t('customerNamePlaceholder')}
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('phoneNumber')} <span className="required">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder={t('phonePlaceholder')}
                value={formData.phone}
                onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModal}>{t('cancel')}</button>
              <button
                className="btn-submit"
                onClick={handleSave}
                disabled={!formData.name.trim() || !formData.phone.trim()}
              >
                {editingId ? t('edit') : t('add')}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTargetId !== null && (
        <div className="modal-overlay">
          <div className="modal-content delete-confirm-modal">
            <h2 className="modal-title">{t('confirmDeleteCustomer')}</h2>
            <p className="delete-confirm-message">{t('deleteConfirmMessage')}</p>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setDeleteTargetId(null)}>{t('cancel')}</button>
              <button className="btn-delete-confirm" onClick={handleDelete}>{t('delete')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

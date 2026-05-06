import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiSearch, FiRefreshCw, FiPlus, FiEdit2, FiTrash2, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useLanguage } from '../hooks';
import { Pagination } from '../components/common/Pagination';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  Department,
  Agent,
  CreateDepartmentRequest,
  UpdateDepartmentRequest,
  CreateAgentRequest,
  UpdateAgentRequest
} from '../api/departmentApi';
import './DepartmentManagementPage.css';

export const DepartmentManagementPage = () => {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  // States for filters
  const [searchName, setSearchName] = useState('');
  const [activeTab, setActiveTab] = useState<'dept' | 'members'>('dept');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Department Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [deptFormData, setDeptFormData] = useState({
    dept_name: '',
    description: '',
    direct_phone: '',
  });

  // Agent Modal State
  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [agentFormData, setAgentFormData] = useState({
    agent_name: '',
    dept_id: 0,
    position: '',
    role: '',
    phone_number: '',
    email: '',
  });

  // Delete Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [deleteType, setDeleteType] = useState<'dept' | 'agent'>('dept'); // Track what to delete

  // Departments Query
  const {
    data: departmentsData,
    isLoading: isDeptLoading,
    isError: isDeptError,
    refetch: refetchDepartments
  } = useQuery({
    queryKey: ['departments', currentPage],
    queryFn: () => getDepartments(currentPage, itemsPerPage),
    enabled: activeTab === 'dept',
  });

  // Agents Query
  const {
    data: agentsData,
    isLoading: isAgentsLoading,
    isError: isAgentsError,
    refetch: refetchAgents
  } = useQuery({
    queryKey: ['agents', currentPage],
    queryFn: () => getAgents(currentPage, itemsPerPage),
    enabled: activeTab === 'members',
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: CreateDepartmentRequest) => createDepartment(data),
    onSuccess: () => {
      toast.success(t('departmentCreated'));
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      handleCloseModal();
    },
    onError: () => {
      toast.error(t('departmentCreateFailed'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateDepartmentRequest }) =>
      updateDepartment(id, data),
    onSuccess: () => {
      toast.success(t('departmentUpdated'));
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      handleCloseModal();
    },
    onError: () => {
      toast.error(t('departmentUpdateFailed'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onSuccess: () => {
      toast.success(t('departmentDeleted'));
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      handleCancelDelete();
    },
    onError: () => {
      toast.error(t('departmentDeleteFailed'));
    },
  });

  // Agent Mutations
  const createAgentMutation = useMutation({
    mutationFn: (data: CreateAgentRequest) => createAgent(data),
    onSuccess: () => {
      toast.success(t('agentCreated'));
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      handleCloseAgentModal();
    },
    onError: () => {
      toast.error(t('agentCreateFailed'));
    },
  });

  const updateAgentMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAgentRequest }) =>
      updateAgent(id, data),
    onSuccess: () => {
      toast.success(t('agentUpdated'));
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      handleCloseAgentModal();
    },
    onError: () => {
      toast.error(t('agentUpdateFailed'));
    },
  });

  const deleteAgentMutation = useMutation({
    mutationFn: (id: number) => deleteAgent(id),
    onSuccess: () => {
      toast.success(t('agentDeleted'));
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      handleCancelDelete();
    },
    onError: () => {
      toast.error(t('agentDeleteFailed'));
    },
  });

  // Data helpers
  const allDepartments = departmentsData?.departments || [];
  const filteredDepartments = allDepartments.filter(dept => {
    if (searchName && !dept.dept_name.includes(searchName)) return false;
    return true;
  });

  const allAgents = agentsData?.items || agentsData?.agents || [];
  // Assuming simple client-side search for agents as well for now
  const filteredAgents = allAgents.filter(agent => {
    if (searchName && !agent.agent_name.includes(searchName)) return false;
    return true;
  });

  const totalItems = activeTab === 'dept' ? (departmentsData?.total || 0) : (agentsData?.total || 0);
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleSearch = () => {
    setCurrentPage(1);
    if (activeTab === 'dept') refetchDepartments();
    else refetchAgents();
  };

  const handleReset = () => {
    setSearchName('');
    setCurrentPage(1);
  };

  const handleTabChange = (tab: 'dept' | 'members') => {
    setActiveTab(tab);
    setSearchName('');
    setCurrentPage(1);
  };

  const handleOpenModal = (department?: Department) => {
    if (department) {
      setEditingDepartment(department);
      setDeptFormData({
        dept_name: department.dept_name,
        description: department.description || '',
        direct_phone: department.direct_phone || '',
      });
    } else {
      setEditingDepartment(null);
      setDeptFormData({
        dept_name: '',
        description: '',
        direct_phone: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDepartment(null);
    setDeptFormData({
      dept_name: '',
      description: '',
      direct_phone: '',
    });
  };

  const handleOpenAgentModal = (agent?: Agent) => {
    console.log("Opening Agent Modal with:", agent); // Debugging
    if (agent) {
      setEditingAgent(agent);
      setAgentFormData({
        agent_name: agent.agent_name,
        dept_id: agent.dept_id || 0,
        position: agent.position || '',
        role: agent.role || '',
        phone_number: agent.phone_number || '',
        email: agent.email || '',
      });
    } else {
      setEditingAgent(null);
      // Default department to first in list if available
      const defaultDeptId = allDepartments.length > 0 ? allDepartments[0].dept_id : 0;
      setAgentFormData({
        agent_name: '',
        dept_id: defaultDeptId,
        position: '',
        role: '',
        phone_number: '',
        email: '',
      });
    }
    setIsAgentModalOpen(true);
  };

  const handleCloseAgentModal = () => {
    setIsAgentModalOpen(false);
    setEditingAgent(null);
    setAgentFormData({
      agent_name: '',
      dept_id: 0,
      position: '',
      role: '',
      phone_number: '',
      email: '',
    });
  };

  const handleSubmit = () => {
    if (!deptFormData.dept_name.trim()) {
      toast.error(t('deptNameRequired'));
      return;
    }

    const requestData = {
      dept_name: deptFormData.dept_name,
      description: deptFormData.description || undefined,
      direct_phone: deptFormData.direct_phone || undefined,
    };

    if (editingDepartment) {
      updateMutation.mutate({
        id: editingDepartment.dept_id,
        data: requestData
      });
    } else {
      createMutation.mutate(requestData);
    }
  };

  const handleAgentSubmit = () => {
    if (!agentFormData.agent_name.trim()) {
      toast.error(t('agentNameRequired'));
      return;
    }
    if (!agentFormData.dept_id) {
      toast.error(t('agentDeptRequired'));
      return;
    }

    const requestData = {
      agent_name: agentFormData.agent_name,
      dept_id: Number(agentFormData.dept_id),
      position: agentFormData.position || undefined,
      role: agentFormData.role || undefined,
      phone_number: agentFormData.phone_number || undefined,
      email: agentFormData.email || undefined,
    };

    if (editingAgent) {
      if (!editingAgent.agent_id) {
        toast.error(t('errorAgentIdMissing') || 'Agent ID is missing');
        return;
      }
      updateAgentMutation.mutate({
        id: editingAgent.agent_id,
        data: requestData
      });
    } else {
      createAgentMutation.mutate(requestData);
    }
  };

  const handleDelete = (id: number, type: 'dept' | 'agent' = 'dept') => {
    setDeleteTargetId(id);
    setDeleteType(type);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteTargetId !== null) {
      if (deleteType === 'dept') {
        deleteMutation.mutate(deleteTargetId);
      } else {
        deleteAgentMutation.mutate(deleteTargetId);
      }
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setDeleteTargetId(null);
  };

  const { data: allDepartmentsData } = useQuery({
    queryKey: ['allDepartmentsForDropdown'],
    queryFn: () => getDepartments(1, 100),
    enabled: isAgentModalOpen,
  });

  const departmentOptions = allDepartmentsData?.departments || [];

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isAgentSubmitting = createAgentMutation.isPending || updateAgentMutation.isPending;

  return (
    <div className="department-management-container">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-row">
          <span className="title-icon"><FiBriefcase /></span>
          <h1 className="page-title">{t('departmentManagement')}</h1>
        </div>
        <div className="page-description">{t('departmentManagementDesc')}</div>
      </div>

      {/* Search Filter */}
      <div className="filter-section">
        <input
          type="text"
          className="filter-input"
          placeholder={activeTab === 'dept' ? t('deptNameFilter') : t('searchByName')}
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />

        <button className="btn-search" onClick={handleSearch}>
          <FiSearch /> {t('btnSearch')}
        </button>

        <button className="btn-reset" onClick={handleReset}>
          <FiRefreshCw /> {t('btnReset')}
        </button>

        <div style={{ flex: 1 }} />

        {activeTab === 'dept' ? (
          <button className="btn-add" onClick={() => handleOpenModal()}>
            <FiPlus /> {t('addDepartment')}
          </button>
        ) : (
          <button className="btn-add" onClick={() => handleOpenAgentModal()}>
            <FiPlus /> {t('addAgent')}
          </button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={`tab-item ${activeTab === 'dept' ? 'active' : ''}`}
          onClick={() => handleTabChange('dept')}
        >
          {t('departmentList') || '遺??紐⑸줉'}
        </button>
        <button
          className={`tab-item ${activeTab === 'members' ? 'active' : ''}`}
          onClick={() => handleTabChange('members')}
        >
          {t('departmentMembers') || '遺?쒖썝 紐⑸줉'}
        </button>
      </div>

      {/* Table Section */}
      <div className="table-section-title">
        {activeTab === 'dept' ? t('departmentList') : (t('departmentMembers') || '遺?쒖썝 紐⑸줉')}
        <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal', marginLeft: '8px' }}>
          {t('totalItemsCount').replace('{count}', totalItems.toLocaleString())}
        </span>
      </div>

      <div className="department-table-container">
        {activeTab === 'dept' ? (
          /* Department Table */
          isDeptLoading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>{t('loading')}</div>
          ) : isDeptError ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>{t('loadFailed')}</div>
          ) : (
            <>
              <table className="department-table">
                <thead>
                  <tr>
                    <th style={{ width: '25%' }}>{t('deptName')}</th>
                    <th style={{ width: '40%' }}>{t('deptDescription')}</th>
                    <th style={{ width: '20%' }}>{t('deptDirectPhone')}</th>
                    <th style={{ width: '15%' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDepartments.length > 0 ? (
                    filteredDepartments.map((dept) => (
                      <tr key={dept.dept_id}>
                        <td className="dept-name">{dept.dept_name}</td>
                        <td>{dept.description || '-'}</td>
                        <td>{dept.direct_phone || '-'}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn-action btn-edit"
                              onClick={() => handleOpenModal(dept)}
                              title={t('edit')}
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              className="btn-action btn-delete"
                              onClick={() => handleDelete(dept.dept_id, 'dept')}
                              title={t('delete')}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        {t('noDepartments')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          )
        ) : (
          /* Department Members Table */
          isAgentsLoading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>{t('loading')}</div>
          ) : isAgentsError ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#ef4444' }}>{t('loadFailed')}</div>
          ) : (
            <>
              <table className="department-table">
                <thead>
                  <tr>
                    <th style={{ width: '13%' }}>{t('userName')}</th>
                    <th style={{ width: '13%' }}>{t('deptName')}</th>
                    <th style={{ width: '13%' }}>{t('contactPosition') || '직함'}</th>
                    <th style={{ width: '13%' }}>{t('agentRole') || '역할'}</th>
                    <th style={{ width: '22%' }}>{t('phoneNumber')}</th>
                    <th style={{ width: '16%' }}>{t('email')}</th>
                    <th style={{ width: '10%' }}>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAgents.length > 0 ? (
                    filteredAgents.map((agent, index) => (
                      <tr key={agent.agent_id || index}>
                        <td className="dept-name">{agent.agent_name}</td>
                        <td>{agent.dept_name || '-'}</td>
                        <td>{agent.position || '-'}</td>
                        <td>{agent.role || '-'}</td>
                        <td>{agent.phone_number || '-'}</td>
                        <td>{agent.email || '-'}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn-action btn-edit"
                              onClick={() => handleOpenAgentModal(agent)}
                              title={t('edit')}
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              className="btn-action btn-delete"
                              onClick={() => {
                                if (!agent.agent_id) {
                                  toast.error(t('errorAgentIdMissing') || 'Agent ID is missing');
                                  console.error("Missing agent_id for:", agent);
                                  return;
                                }
                                handleDelete(agent.agent_id, 'agent');
                              }}
                              title={t('delete')}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        {t('noData') || '?곗씠?곌? ?놁뒿?덈떎.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          )
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">
              {editingDepartment ? t('editDepartment') : t('addDepartment')}
            </h2>

            <div className="form-group">
              <label className="form-label">{t('deptName')} <span className="required">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder={t('deptNamePlaceholder')}
                value={deptFormData.dept_name}
                onChange={(e) => setDeptFormData({ ...deptFormData, dept_name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('deptDescription')}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('deptDescriptionPlaceholder')}
                value={deptFormData.description}
                onChange={(e) => setDeptFormData({ ...deptFormData, description: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('deptDirectPhone')}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('deptDirectPhonePlaceholder')}
                value={deptFormData.direct_phone}
                onChange={(e) => setDeptFormData({ ...deptFormData, direct_phone: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={handleCloseModal} disabled={isSubmitting}>
                {t('cancel')}
              </button>
              <button className="btn-submit" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? t('loading') : (editingDepartment ? t('edit') : t('add'))}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Agent Modal */}
      {isAgentModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">
              {editingAgent ? t('editAgent') : t('addAgent')}
            </h2>

            <div className="form-group">
              <label className="form-label">{t('agentName')} <span className="required">*</span></label>
              <input
                type="text"
                className="form-input"
                placeholder={t('agentNamePlaceholder')}
                value={agentFormData.agent_name}
                onChange={(e) => setAgentFormData({ ...agentFormData, agent_name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('agentDept')} <span className="required">*</span></label>
              <select
                className="form-input"
                value={agentFormData.dept_id}
                onChange={(e) => setAgentFormData({ ...agentFormData, dept_id: Number(e.target.value) })}
              >
                <option value={0} disabled>{t('selectAgentDept')}</option>
                {departmentOptions.map(dept => (
                  <option key={dept.dept_id} value={dept.dept_id}>
                    {dept.dept_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t('agentPosition')}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('agentPositionPlaceholder')}
                value={agentFormData.position}
                onChange={(e) => setAgentFormData({ ...agentFormData, position: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('agentRole') || '역할'}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('agentRolePlaceholder') || '역할을 입력하세요'}
                value={agentFormData.role}
                onChange={(e) => setAgentFormData({ ...agentFormData, role: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('agentPhone')}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t('agentPhonePlaceholder')}
                value={agentFormData.phone_number}
                onChange={(e) => setAgentFormData({ ...agentFormData, phone_number: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('agentEmail')}</label>
              <input
                type="email"
                className="form-input"
                placeholder={t('agentEmailPlaceholder')}
                value={agentFormData.email}
                onChange={(e) => setAgentFormData({ ...agentFormData, email: e.target.value })}
              />
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={handleCloseAgentModal} disabled={isAgentSubmitting}>
                {t('cancel')}
              </button>
              <button className="btn-submit" onClick={handleAgentSubmit} disabled={isAgentSubmitting}>
                {isAgentSubmitting ? t('loading') : (editingAgent ? t('edit') : t('add'))}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content delete-confirm-modal">
            <h2 className="modal-title">
              {deleteType === 'dept' ? t('confirmDeleteDepartment') : t('confirmDeleteAgent')}
            </h2>
            <p className="delete-confirm-message">{t('deleteConfirmMessage')}</p>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={handleCancelDelete} disabled={deleteMutation.isPending || deleteAgentMutation.isPending}>
                {t('cancel')}
              </button>
              <button
                className="btn-delete-confirm"
                onClick={handleConfirmDelete}
                disabled={deleteMutation.isPending || deleteAgentMutation.isPending}
              >
                {(deleteMutation.isPending || deleteAgentMutation.isPending) ? t('loading') : t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


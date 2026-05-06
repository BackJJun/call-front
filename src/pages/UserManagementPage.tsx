import { useState, useEffect } from 'react';
import { useLanguage } from '../hooks';
import { getUsers, addUser, updateUser, deleteUser, User } from '../api/authApi';
import { Button } from '../components/common/Button';
import { AddUserPanel, UserFormData } from '../components/user/AddUserPanel';
import toast from 'react-hot-toast';
import './UserManagementPage.css';

export const UserManagementPage = () => {
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<(User & { user_id: string }) | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await getUsers();
      setUsers(response.users || []);
      setTotalUsers(response.total || 0);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error(t('loadUsersFailed'));
      setUsers([]);
      setTotalUsers(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (userData: UserFormData) => {
    try {
      if (editingUser) {
        // 수정 모드
        await updateUser(editingUser.user_id, userData);
        toast.success(t('userUpdated'));
      } else {
        // 추가 모드
        await addUser(userData);
        toast.success(t('userAdded'));
      }
      fetchUsers(); // 목록 새로고침
      setEditingUser(null);
    } catch (error) {
      console.error('Failed to add/update user:', error);
      const errorMessage = error instanceof Error ? error.message : (editingUser ? t('userUpdateFailed') : t('userAddFailed'));
      toast.error(errorMessage);
      throw error; // 패널에서 에러 처리를 위해 다시 throw
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user as User & { user_id: string });
    setIsPanelOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    toast((toastInstance) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <span>"{user.user_name}" {t('confirmDeleteUser')}</span>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            onClick={async () => {
              try {
                await deleteUser(user.user_id);
                toast.dismiss(toastInstance.id);
                toast.success(t('userDeleted'));
                fetchUsers(); // 목록 새로고침
              } catch (error) {
                console.error('Failed to delete user:', error);
                const errorMessage = error instanceof Error ? error.message : t('userDeleteFailed');
                toast.dismiss(toastInstance.id);
                toast.error(errorMessage);
              }
            }}
            style={{
              padding: '6px 12px',
              backgroundColor: '#F44336',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            {t('delete')}
          </button>
          <button
            onClick={() => toast.dismiss(toastInstance.id)}
            style={{
              padding: '6px 12px',
              backgroundColor: '#E0E0E0',
              color: '#212121',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            {t('cancel')}
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
    });
  };

  const handlePanelClose = () => {
    setIsPanelOpen(false);
    setEditingUser(null);
  };

  const handleCopyTenantId = async (tenantId: string) => {
    try {
      // 최신 브라우저의 Clipboard API 사용
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(tenantId);
        toast.success(t('tenantIdCopied'));
      } else {
        // Fallback: 임시 textarea 사용 (HTTP 환경에서 작동)
        const textArea = document.createElement('textarea');
        textArea.value = tenantId;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
          document.execCommand('copy');
          toast.success(t('tenantIdCopied'));
        } catch (err) {
          console.error('Fallback copy failed:', err);
          toast.error(t('copyFailed'));
        } finally {
          textArea.remove();
        }
      }
    } catch (error) {
      console.error('Failed to copy tenant ID:', error);
      toast.error(t('copyFailed'));
    }
  };

  return (
    <div className="user-management-page">
      <div className="user-management-page__content">
        <section className="user-management-page__section">
          <div className="user-management-page__card">
            <div className="user-management-page__card-header">
              <div className="user-management-page__header-text">
                <h1 className="user-management-page__title">{t('userManagement')}</h1>
                <p className="user-management-page__subtitle">
                  {t('userManagementSubtitle')}
                </p>
              </div>
              <div className="user-management-page__header-actions">
                <span className="user-management-page__total-count">
                  {t('totalUsers')} {totalUsers}{t('usersCount')}
                </span>
                <Button
                  variant="primary"
                  size="medium"
                  onClick={() => setIsPanelOpen(true)}
                >
                  {t('addUser')}
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="user-management-page__loading">
                <p>{t('loading')}</p>
              </div>
            ) : !users || users.length === 0 ? (
              <div className="user-management-page__empty">
                <p>{t('noUsers')}</p>
              </div>
            ) : (
              <div className="user-management-page__table-container">
                <table className="user-management-page__table">
                  <thead>
                    <tr>
                      <th>{t('number')}</th>
                      <th>{t('companyName')}</th>
                      <th>{t('userName')}</th>
                      <th>{t('email')}</th>
                      <th>{t('phoneNumber')}</th>

                      <th>{t('joinDate')}</th>
                      <th>{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, index) => (
                      <tr key={user.user_id}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="user-management-page__tenant-name">
                            <span>{user.tenant_name || '-'}</span>
                            {user.tenant_id && (
                              <button
                                className="user-management-page__copy-btn"
                                onClick={() => handleCopyTenantId(user.tenant_id)}
                                title={t('copyTenantId')}
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                        <td>{user.user_name}</td>
                        <td>{user.user_email}</td>
                        <td>{user.phone_number || '-'}</td>

                        <td>{formatDate(user.created_at)}</td>
                        <td>
                          <div className="user-management-page__actions">
                            <button
                              className="user-management-page__action-btn user-management-page__action-btn--edit"
                              onClick={() => handleEditUser(user)}
                              title={t('edit')}
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                              </svg>
                            </button>
                            <button
                              className="user-management-page__action-btn user-management-page__action-btn--delete"
                              onClick={() => handleDeleteUser(user)}
                              title={t('delete')}
                            >
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      <AddUserPanel
        isOpen={isPanelOpen}
        onClose={handlePanelClose}
        onSubmit={handleAddUser}
        editUser={editingUser ? {
          user_id: editingUser.user_id,
          tenant_name: editingUser.tenant_name,
          user_name: editingUser.user_name,
          user_email: editingUser.user_email,
          role: editingUser.role as 'ADMIN' | 'MANAGER' | 'USER',
          phone_number: editingUser.phone_number || '',

        } : undefined}
      />
    </div>
  );
};

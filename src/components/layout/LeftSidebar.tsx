import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../../hooks';
import { useAuth } from '../../contexts/AuthContext';
import { FiHeadphones, FiSettings, FiFile, FiMessageSquare, FiPhone, FiList, FiUsers, FiBriefcase } from 'react-icons/fi';
import { getServices } from '../../api/serviceApi';
import './LeftSidebar.css';

export const LeftSidebar = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const [hasOperatorService, setHasOperatorService] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkOperatorService = async () => {
      try {
        const response = await getServices({ svc_type: 'OPERATOR', page: 1, size: 1 });

        const items = Array.isArray(response)
          ? response
          : (Array.isArray(response?.items) ? response.items : []);
        const total = typeof response?.total === 'number' ? response.total : items.length;

        if (!cancelled) {
          setHasOperatorService(total > 0 || items.length > 0);
        }
      } catch (error) {
        if (!cancelled) {
          setHasOperatorService(false);
        }
        console.error('Failed to check OPERATOR service existence:', error);
      }
    };

    checkOperatorService();
    window.addEventListener('services-updated', checkOperatorService);

    return () => {
      cancelled = true;
      window.removeEventListener('services-updated', checkOperatorService);
    };
  }, [location.pathname]);

  return (
    <aside className="left-sidebar">
      <div className="left-sidebar__logo">
        <img src="/callboto-logo-white.png" alt="CallBoto" className="left-sidebar__logo-img" />
      </div>

      <nav className="left-sidebar__nav">
        <NavLink
          to="/callbot-service"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
        >
          <FiHeadphones className="left-sidebar__icon" />
          <span>{t('callbotServiceMenu')}</span>
        </NavLink>

        <NavLink
          to="/common-settings"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
        >
          <FiSettings className="left-sidebar__icon" />
          <span>공통 설정</span>
        </NavLink>

        <NavLink
          to="/app"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
          end
        >
          <FiFile className="left-sidebar__icon" />
          <span>{t('uploadedDocumentsMenu')}</span>
        </NavLink>

        <NavLink
          to="/consultation-history"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
        >
          <FiMessageSquare className="left-sidebar__icon" />
          <span>{t('consultationHistoryMenu')}</span>
        </NavLink>

        <NavLink
          to="/callback-list"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
        >
          <FiPhone className="left-sidebar__icon" />
          <span>{t('callbackListMenu')}</span>
        </NavLink>

        <NavLink
          to="/claim-list"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
        >
          <FiList className="left-sidebar__icon" />
          <span>{t('claimListMenu')}</span>
        </NavLink>

        <NavLink
          to="/department-management"
          className={({ isActive }) =>
            `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
          }
        >
          <FiBriefcase className="left-sidebar__icon" />
          <span>{t('departmentManagementMenu')}</span>
        </NavLink>

        {(user?.service_type === 'OPERATOR' || hasOperatorService) && (
          <NavLink
            to="/customer-management"
            className={({ isActive }) =>
              `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
            }
          >
            <FiUsers className="left-sidebar__icon" />
            <span>{t('customerManagementMenu')}</span>
          </NavLink>
        )}

        {user?.role === 'ADMIN' && (
          <NavLink
            to="/user-management"
            className={({ isActive }) =>
              `left-sidebar__nav-item ${isActive ? 'left-sidebar__nav-item--active' : ''}`
            }
          >
            <FiUsers className="left-sidebar__icon" />
            <span>{t('userManagementMenu')}</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

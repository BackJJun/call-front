import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { DocumentProvider } from './contexts/DocumentContext';
import { AuthProvider } from './contexts/AuthContext';
import { setLogoutCallback } from './utils/apiInterceptor';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { DocumentList } from './components/document/DocumentList';
import { DocumentPreview } from './components/preview/DocumentPreview';
import { WyhilPage } from './pages/WyhilPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { OperatorManagementPage } from './pages/OperatorManagementPage';
import { PricingPage } from './pages/PricingPage';
import { LandingPage } from './pages/LandingPage';
import { ConsultationHistoryPage } from './pages/ConsultationHistoryPage';
import { ConsultationServiceDetail } from './pages/ConsultationServiceDetail';
import { CallBotoServicePage } from './pages/CallBotoServicePage';
import { ClaimListPage } from './pages/ClaimListPage';
import { CallbackListPage } from './pages/CallbackListPage';
import { DepartmentManagementPage } from './pages/DepartmentManagementPage';
import { CustomerManagementPage } from './pages/CustomerManagementPage';
import { LogsListPage } from './pages/LogsListPage';
import { CommonSettingsPage } from './pages/CommonSettingsPage';
import { useAppLogout } from './hooks';

const AppContent = () => {
  const logout = useAppLogout();

  useEffect(() => {
    // API 인터셉터에 로그아웃 콜백 등록
    setLogoutCallback(logout);
  }, [logout]);

  return (
    <>
      <Routes>
        {/* 로그인 페이지 - 인증 불필요 */}
        <Route path="/login" element={<LoginPage />} />

        {/* 비밀번호 변경 페이지 - 인증 불필요 (최초 로그인 시) */}
        <Route path="/change-password" element={<ChangePasswordPage />} />

        {/* 랜딩 페이지 - 인증 불필요 */}
        <Route path="/" element={<LandingPage />} />

        {/* 보호된 라우트 - 인증 필요 */}
        <Route
          path="/callbot-service"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CallBotoServicePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/common-settings"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CommonSettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <MainLayout>
                <div className="document-page-layout">
                  <DocumentList />
                  <DocumentPreview />
                </div>
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/user-management"
          element={
            <ProtectedRoute>
              <MainLayout>
                <UserManagementPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/operator-management"
          element={
            <ProtectedRoute>
              <MainLayout>
                <OperatorManagementPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* 요금제 페이지 - 인증 불필요 (공개 페이지) */}
        <Route path="/pricing" element={<PricingPage />} />
        <Route
          path="/consultation-history"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ConsultationHistoryPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/consultation-history/:serviceId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ConsultationServiceDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/wyhil"
          element={
            <ProtectedRoute>
              <WyhilPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/claim-list"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ClaimListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/callback-list"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CallbackListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer-management"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CustomerManagementPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/department-management"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DepartmentManagementPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* 로그 페이지 - 별도 비밀번호 인증 */}
        <Route path="/logs/list" element={<LogsListPage />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--color-bg-primary)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border-primary)',
            borderRadius: 'var(--border-radius-md)',
            padding: '12px 16px',
          },
          success: {
            iconTheme: {
              primary: 'var(--color-success)',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: 'var(--color-error)',
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <LanguageProvider>
            <DocumentProvider>
              <AppContent />
            </DocumentProvider>
          </LanguageProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

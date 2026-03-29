import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, App as AntApp } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { AppLayout } from './components/Layout/AppLayout';
import { useAuthStore } from './store/auth';
import LandingPage from './pages/Landing';
import DocsPage from './pages/Docs';
import LoginPage from './pages/Login';
import ApplicantsPage from './pages/Applicants';
import ApplicationsPage from './pages/Applications';
import ApplicationDetailPage from './pages/ApplicationDetail';
import ScoringPage from './pages/Scoring';
import AnalyticsPage from './pages/Analytics';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={ruRU}
        theme={{
          token: {
            colorPrimary: '#1A1A1A',
            colorInfo: '#6B6560',
            colorSuccess: '#2D6A4F',
            colorWarning: '#B08D57',
            colorError: '#A44A3F',
            colorLink: '#1A1A1A',
            colorBgContainer: '#F9F7F4',
            colorBgLayout: '#F2F0ED',
            colorBgBase: '#F2F0ED',
            colorBgElevated: '#F9F7F4',
            colorBorder: '#D9D5D0',
            colorBorderSecondary: '#E8E4DF',
            colorText: '#1A1A1A',
            colorTextSecondary: '#6B6560',
            colorTextTertiary: '#9C9590',
            colorTextQuaternary: '#C9B8AD',
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            fontSize: 15,
            lineHeight: 1.6,
            borderRadius: 12,
            borderRadiusLG: 18,
            borderRadiusSM: 10,
            controlHeight: 40,
            controlHeightLG: 48,
            boxShadow: 'none',
            boxShadowSecondary: 'none',
            boxShadowTertiary: 'none',
          },
          components: {
            Card: { borderRadiusLG: 18, paddingLG: 24 },
            Table: { headerBg: 'transparent', headerColor: '#6B6560', rowHoverBg: '#E8E4DF', borderColor: '#D9D5D0', headerBorderRadius: 0, cellPaddingBlock: 14, cellPaddingInline: 16 },
            Layout: { siderBg: '#2A2A2A', headerBg: '#F2F0ED', bodyBg: '#F2F0ED' },
            Menu: { darkItemBg: '#2A2A2A', darkSubMenuItemBg: '#2A2A2A', darkItemSelectedBg: 'rgba(255,255,255,0.1)', darkItemHoverBg: 'rgba(255,255,255,0.06)', darkItemColor: 'rgba(255,255,255,0.55)', darkItemSelectedColor: '#FFFFFF', itemHeight: 44, iconSize: 18, itemBorderRadius: 12, itemMarginInline: 8 },
            Modal: { borderRadiusLG: 20 },
            Descriptions: { borderRadiusLG: 12 },
          },
        }}
      >
        <AntApp>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/platform"
                element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
              >
                <Route index element={<Navigate to="/platform/applications" replace />} />
                <Route path="applications" element={<ApplicationsPage />} />
                <Route path="applications/:id" element={<ApplicationDetailPage />} />
                <Route path="applicants" element={<ApplicantsPage />} />
                <Route path="scoring" element={<ScoringPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

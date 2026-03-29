import { useState } from 'react';
import { Layout, Menu, Button, Dropdown, Avatar, Typography } from 'antd';
import {
  FileTextOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  UserOutlined,
  TeamOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { username, role, logout } = useAuthStore();

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const selectedKey = '/platform/' + (pathSegments[1] || 'applications');

  const menuItems = [
    { key: '/platform/applications', icon: <FileTextOutlined />, label: 'Заявки' },
    { key: '/platform/applicants', icon: <TeamOutlined />, label: 'Заявители' },
    { key: '/platform/scoring', icon: <ThunderboltOutlined />, label: 'Скоринг' },
    { key: '/platform/analytics', icon: <BarChartOutlined />, label: 'Аналитика' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        width={220}
        collapsedWidth={64}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div className="sidebar-logo">
          {!collapsed ? (
            <span className="sidebar-logo-text">retker</span>
          ) : (
            <span className="sidebar-logo-text" style={{ fontSize: 16 }}>r</span>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout
        style={{
          marginLeft: collapsed ? 64 : 220,
          transition: 'margin-left 0.2s ease',
        }}
      >
        <Header className="app-header">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, width: 36, height: 36, color: 'var(--text-secondary)' }}
          />
          <Dropdown
            menu={{
              items: [
                { key: 'role', label: role, disabled: true, style: { fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--text-muted)' } },
                { type: 'divider' },
                { key: 'logout', icon: <LogoutOutlined />, label: 'Выйти', onClick: handleLogout },
              ],
            }}
            placement="bottomRight"
          >
            <div className="user-pill">
              <Avatar size={28} style={{ background: 'var(--surface-dark)', fontSize: 12 }}>
                {username?.[0]?.toUpperCase()}
              </Avatar>
              <Text style={{ fontSize: 14, fontWeight: 500 }}>{username}</Text>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ padding: 24, maxWidth: 1248, margin: '0 auto', width: '100%' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

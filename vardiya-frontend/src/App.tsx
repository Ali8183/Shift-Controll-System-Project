import { lazy, Suspense } from 'react'
import {
  CalendarOutlined,
  DashboardOutlined,
  ProfileOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { Layout, Menu, Spin, Typography } from 'antd'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const EmployeesPage = lazy(() => import('./pages/EmployeesPage'))
const ShiftsPage = lazy(() => import('./pages/ShiftsPage'))
const ShiftAssignmentsPage = lazy(() => import('./pages/ShiftAssignmentsPage'))

const { Header, Sider, Content, Footer } = Layout

const menuItems = [
  {
    key: '/',
    icon: <DashboardOutlined />,
    label: <NavLink to="/">Gösterge Paneli</NavLink>,
  },
  {
    key: '/employees',
    icon: <TeamOutlined />,
    label: <NavLink to="/employees">Çalışanlar</NavLink>,
  },
  {
    key: '/shifts',
    icon: <CalendarOutlined />,
    label: <NavLink to="/shifts">Vardiyalar</NavLink>,
  },
  {
    key: '/assignments',
    icon: <ProfileOutlined />,
    label: <NavLink to="/assignments">Vardiya Atamaları</NavLink>,
  },
]

function AppLayout() {
  const location = useLocation()

  const selectedKey = menuItems.find((item) =>
    location.pathname === '/' ? item.key === '/' : location.pathname.startsWith(item.key),
  )?.key

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={0} width={240} style={{ background: '#0b1220' }}>
        <div style={{ padding: '16px 24px', color: 'white', fontWeight: 700, fontSize: 20, letterSpacing: 0.3 }}>
          Vardiya Yönetim
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKey ? [selectedKey] : []}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            borderBottom: '1px solid #eef0f4',
            display: 'flex',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <Typography.Title level={4} style={{ margin: 0, letterSpacing: 0.2 }}>
            Vardiya Yönetim Sistemi
          </Typography.Title>
        </Header>
        <Content style={{ margin: '24px auto', padding: '0 16px', maxWidth: 1200, minHeight: 0 }}>
          <Suspense
            fallback={
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 80 }}>
                <Spin size="large" />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/shifts" element={<ShiftsPage />} />
              <Route path="/assignments" element={<ShiftAssignmentsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          © {new Date().getFullYear()} Vardiya Yönetim Sistemi
        </Footer>
      </Layout>
    </Layout>
  )
}

export default function App() {
  return <AppLayout />
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { App as AntdApp, ConfigProvider, theme } from 'antd'
import App from './App'
import './index.css'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ConfigProvider
          theme={{
            algorithm: theme.defaultAlgorithm,
            token: {
              colorPrimary: '#1677ff',
              colorInfo: '#1677ff',
              colorSuccess: '#52c41a',
              colorWarning: '#faad14',
              colorError: '#ff4d4f',
              colorText: '#1f2937',
              colorBgLayout: '#f5f7fa',
              colorBgContainer: '#ffffff',
              borderRadius: 8,
              fontFamily:
                "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'",
            },
            components: {
              Layout: {
                headerBg: '#ffffff',
                bodyBg: '#f5f7fa',
                siderBg: '#001529',
                headerPadding: '0 24px',
              },
              Menu: {
                itemBorderRadius: 8,
                itemSelectedBg: 'rgba(22,119,255,0.15)',
                itemSelectedColor: '#1677ff',
              },
              Button: {
                borderRadius: 8,
              },
              Card: {
                borderRadiusLG: 12,
              },
            },
          }}
        >
          <AntdApp>
            <App />
          </AntdApp>
        </ConfigProvider>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} position="bottom" />
    </QueryClientProvider>
  </StrictMode>,
)

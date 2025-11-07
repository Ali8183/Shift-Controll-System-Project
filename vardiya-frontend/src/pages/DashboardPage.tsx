import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, Col, Divider, List, Row, Space, Statistic, Tag, Typography } from 'antd'
import {
  getShiftStatistics,
  getUpcomingShifts,
} from '../api/shifts'
import { getPendingAssignments } from '../api/shiftAssignments'
import { useApiError } from '../hooks/useApiError'
import { formatDate, formatDateTime, formatTime } from '../utils/date'

const statusLabels: Record<string, string> = {
  scheduled: 'Planlandı',
  in_progress: 'Devam ediyor',
  completed: 'Tamamlandı',
  cancelled: 'İptal',
}

const typeLabels: Record<string, string> = {
  morning: 'Sabah',
  afternoon: 'Öğle',
  night: 'Gece',
}

const DashboardPage = () => {
  const statisticsQuery = useQuery({
    queryKey: ['shift-statistics'],
    queryFn: () => getShiftStatistics(),
  })

  const upcomingShiftsQuery = useQuery({
    queryKey: ['upcoming-shifts'],
    queryFn: () => getUpcomingShifts(14),
  })

  const pendingAssignmentsQuery = useQuery({
    queryKey: ['pending-assignments'],
    queryFn: getPendingAssignments,
  })

  useApiError(statisticsQuery.error)
  useApiError(upcomingShiftsQuery.error)
  useApiError(pendingAssignmentsQuery.error)

  const totalByStatus = useMemo(() => {
    if (!statisticsQuery.data) return []
    return Object.entries(statisticsQuery.data.by_status || {})
  }, [statisticsQuery.data])

  const totalByType = useMemo(() => {
    if (!statisticsQuery.data) return []
    return Object.entries(statisticsQuery.data.by_type || {})
  }, [statisticsQuery.data])

  return (
    <Space direction="vertical" size={24} style={{ width: '100%' }}>
      <Typography.Title level={3}>Gösterge Paneli</Typography.Title>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={6}>
          <Card loading={statisticsQuery.isLoading}>
            <Statistic title="Toplam Vardiya" value={statisticsQuery.data?.total_shifts ?? 0} />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card loading={statisticsQuery.isLoading}>
            <Statistic
              title="Tamamı Doldurulan"
              value={statisticsQuery.data?.fully_staffed ?? 0}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card loading={statisticsQuery.isLoading}>
            <Statistic
              title="Eksik Kadrolu"
              value={statisticsQuery.data?.understaffed ?? 0}
            />
          </Card>
        </Col>
        <Col xs={24} md={6}>
          <Card loading={statisticsQuery.isLoading}>
            <Statistic
              title="Ortalama Kadro Doluluk"
              value={statisticsQuery.data?.average_staffing_rate ?? 0}
              suffix="%"
              precision={2}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card
            title="Duruma Göre Vardiyalar"
            loading={statisticsQuery.isLoading}
            bodyStyle={{ padding: statisticsQuery.isLoading ? 24 : 0 }}
          >
            <List
              dataSource={totalByStatus}
              renderItem={([status, count]) => (
                <List.Item>
                  <List.Item.Meta title={statusLabels[status] ?? status} />
                  <Typography.Text strong>{count}</Typography.Text>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title="Türüne Göre Vardiyalar"
            loading={statisticsQuery.isLoading}
            bodyStyle={{ padding: statisticsQuery.isLoading ? 24 : 0 }}
          >
            <List
              dataSource={totalByType}
              renderItem={([type, count]) => (
                <List.Item>
                  <List.Item.Meta title={typeLabels[type] ?? type} />
                  <Typography.Text strong>{count}</Typography.Text>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card
            title="Yaklaşan Vardiyalar (14 Gün)"
            loading={upcomingShiftsQuery.isLoading}
            bodyStyle={{ padding: 0 }}
          >
            <List
              dataSource={upcomingShiftsQuery.data?.shifts ?? []}
              locale={{ emptyText: 'Yaklaşan vardiya bulunmuyor.' }}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={`${formatDate(item.date)} - ${typeLabels[item.shift_type] ?? item.shift_type}`}
                    description={`${formatTime(item.start_time)} - ${formatTime(item.end_time)}`}
                  />
                  <Tag color={item.fully_staffed ? 'green' : 'orange'}>
                    {item.fully_staffed ? 'Tam Kadro' : `Boşluk: ${item.available_slots}`}
                  </Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title="Onay Bekleyen Atamalar"
            loading={pendingAssignmentsQuery.isLoading}
            bodyStyle={{ padding: 0 }}
          >
            <List
              dataSource={pendingAssignmentsQuery.data?.assignments ?? []}
              locale={{ emptyText: 'Bekleyen atama bulunmuyor.' }}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={`${item.employee.name} → ${formatDate(item.shift.date)} ${formatTime(item.shift.start_time)}`}
                    description={`Durum: ${statusLabels[item.shift.status] ?? item.shift.status} · Atama: ${formatDateTime(item.assigned_at)}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
      <Divider />
      <Typography.Paragraph type="secondary">
        Veriler otomatik olarak API üzerinden güncellenmektedir.
      </Typography.Paragraph>
    </Space>
  )
}

export default DashboardPage


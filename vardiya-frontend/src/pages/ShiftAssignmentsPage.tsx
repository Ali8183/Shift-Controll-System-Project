import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  App,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import type { AssignmentListParams } from '../api/shiftAssignments'
import {
  cancelShiftAssignment,
  confirmShiftAssignment,
  createShiftAssignment,
  deleteShiftAssignment,
  getAssignmentsByEmployee,
  getAssignmentsByShift,
  getShiftAssignment,
  getShiftAssignmentsList,
  updateShiftAssignment,
} from '../api/shiftAssignments'
import { getEmployees } from '../api/employees'
import { getShifts } from '../api/shifts'
import type { Employee, Shift, ShiftAssignment, AssignmentStatus, PaginatedAssignmentsResponse } from '../api/types'
import { ApiError } from '../api/client'
import { useApiError } from '../hooks/useApiError'
import { formatDate, formatDateTime, formatTime } from '../utils/date'

type FiltersState = Omit<AssignmentListParams, 'status'> & {
  status?: AssignmentStatus
  page: number
  per_page: number
}

const defaultFilters: FiltersState = {
  page: 1,
  per_page: 10,
  order_by: 'created_at',
  order_direction: 'desc',
}

const statusOptions: { label: string; value: AssignmentStatus }[] = [
  { label: 'Beklemede', value: 'pending' },
  { label: 'Onaylandı', value: 'confirmed' },
  { label: 'İptal', value: 'cancelled' },
  { label: 'Tamamlandı', value: 'completed' },
]

const statusColors: Record<AssignmentStatus, string> = {
  pending: 'gold',
  confirmed: 'green',
  cancelled: 'red',
  completed: 'blue',
}

interface AssignmentFormValues {
  employee_id: number
  shift_id: number
  status: AssignmentStatus
  notes?: string
}

const mergeEmployeesToOptions = (employees: Employee[]) =>
  employees.map((employee) => ({
    label: `${employee.name} · ${employee.department} (${employee.position})`,
    value: employee.id,
  }))

const mergeShiftsToOptions = (shifts: Shift[]) =>
  shifts.map((shift) => ({
    label: `${formatDate(shift.date)} · ${formatTime(shift.start_time)} (${shift.shift_type})`,
    value: shift.id,
  }))

const ShiftAssignmentsPage = () => {
  const [filters, setFilters] = useState<FiltersState>(defaultFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState<ShiftAssignment | null>(null)
  const [detailAssignmentId, setDetailAssignmentId] = useState<number | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [form] = Form.useForm<AssignmentFormValues>()
  const queryClient = useQueryClient()
  const { message, modal } = App.useApp()

  const assignmentsQuery = useQuery<PaginatedAssignmentsResponse>({
    queryKey: ['assignments', filters],
    queryFn: () => getShiftAssignmentsList(filters),
    placeholderData: keepPreviousData,
  })

  useApiError(assignmentsQuery.error)

  const employeesQuery = useQuery({
    queryKey: ['employees', 'options'],
    queryFn: () => getEmployees({ per_page: 100 }),
  })

  useApiError(employeesQuery.error)

  const shiftsQuery = useQuery({
    queryKey: ['shifts', 'options'],
    queryFn: () => getShifts({ per_page: 100, order_by: 'date', order_direction: 'desc' }),
  })

  useApiError(shiftsQuery.error)

  const assignmentDetailQuery = useQuery({
    queryKey: ['assignment-detail', detailAssignmentId],
    queryFn: () => getShiftAssignment(detailAssignmentId!),
    enabled: detailAssignmentId !== null,
  })

  useApiError(assignmentDetailQuery.error)

  const assignmentsByEmployeeQuery = useQuery({
    queryKey: ['assignments-by-employee', assignmentDetailQuery.data?.employee.id],
    queryFn: () => getAssignmentsByEmployee(assignmentDetailQuery.data!.employee.id),
    enabled: !!assignmentDetailQuery.data?.employee.id && isDetailOpen,
  })

  useApiError(assignmentsByEmployeeQuery.error)

  const assignmentsByShiftQuery = useQuery({
    queryKey: ['assignments-by-shift', assignmentDetailQuery.data?.shift.id],
    queryFn: () => getAssignmentsByShift(assignmentDetailQuery.data!.shift.id),
    enabled: !!assignmentDetailQuery.data?.shift.id && isDetailOpen,
  })

  useApiError(assignmentsByShiftQuery.error)

  const createAssignmentMutation = useMutation({
    mutationFn: (payload: AssignmentFormValues) =>
      createShiftAssignment({
        employee_id: payload.employee_id,
        shift_id: payload.shift_id,
        status: payload.status,
        notes: payload.notes?.trim() || undefined,
      }),
    onSuccess: () => {
      message.success('Atama oluşturuldu.')
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
      handleModalClose()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama oluşturulamadı.'),
  })

  const updateAssignmentMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<AssignmentFormValues> }) =>
      updateShiftAssignment(id, {
        employee_id: payload.employee_id,
        shift_id: payload.shift_id,
        status: payload.status,
        notes: payload.notes?.trim() || undefined,
      }),
    onSuccess: () => {
      message.success('Atama güncellendi.')
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
      if (detailAssignmentId) {
        queryClient.invalidateQueries({ queryKey: ['assignment-detail', detailAssignmentId] })
        queryClient.invalidateQueries({ queryKey: ['assignments-by-employee'] })
        queryClient.invalidateQueries({ queryKey: ['assignments-by-shift'] })
      }
      handleModalClose()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama güncellenemedi.'),
  })

  const deleteAssignmentMutation = useMutation({
    mutationFn: (id: number) => deleteShiftAssignment(id),
    onSuccess: () => {
      message.success('Atama silindi.')
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
      if (detailAssignmentId) {
        queryClient.invalidateQueries({ queryKey: ['assignment-detail', detailAssignmentId] })
        queryClient.invalidateQueries({ queryKey: ['assignments-by-employee'] })
        queryClient.invalidateQueries({ queryKey: ['assignments-by-shift'] })
      }
    },
    onError: (error: unknown) => handleApiError(error, 'Atama silinemedi.'),
  })

  const confirmAssignmentMutation = useMutation({
    mutationFn: (id: number) => confirmShiftAssignment(id),
    onSuccess: () => {
      message.success('Atama onaylandı.')
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
      refreshDetail()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama onaylanamadı.'),
  })

  const cancelAssignmentMutation = useMutation({
    mutationFn: (id: number) => cancelShiftAssignment(id),
    onSuccess: () => {
      message.success('Atama iptal edildi.')
      queryClient.invalidateQueries({ queryKey: ['assignments'] })
      refreshDetail()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama iptal edilemedi.'),
  })

  function handleApiError(error: unknown, fallbackMessage: string) {
    const apiError = error instanceof ApiError ? error : new ApiError(fallbackMessage)
    message.error(apiError.errors[0] ?? apiError.message ?? fallbackMessage)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingAssignment(null)
    form.resetFields()
  }

  const handleCreate = () => {
    setEditingAssignment(null)
    form.setFieldsValue({ status: 'pending' as AssignmentStatus })
    setIsModalOpen(true)
  }

  const handleEdit = (assignment: ShiftAssignment) => {
    setEditingAssignment(assignment)
    form.setFieldsValue({
      employee_id: assignment.employee.id,
      shift_id: assignment.shift.id,
      status: assignment.status,
      notes: assignment.notes,
    })
    setIsModalOpen(true)
  }

  const handleDelete = (assignment: ShiftAssignment) => {
    modal.confirm({
      title: 'Atamayı Sil',
      content: `${assignment.employee.name} için atamayı silmek istediğinize emin misiniz?`,
      okText: 'Sil',
      okType: 'danger',
      cancelText: 'Vazgeç',
      onOk: () => deleteAssignmentMutation.mutate(assignment.id),
    })
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingAssignment) {
        updateAssignmentMutation.mutate({ id: editingAssignment.id, payload: values })
      } else {
        createAssignmentMutation.mutate(values)
      }
    } catch (err) {
      // validation errors handled by antd
    }
  }

  const handleOpenDetail = (assignment: ShiftAssignment) => {
    setDetailAssignmentId(assignment.id)
    setIsDetailOpen(true)
  }

  const handleCloseDetail = () => {
    setIsDetailOpen(false)
    setDetailAssignmentId(null)
  }

  const handleConfirm = (assignment: ShiftAssignment) => {
    confirmAssignmentMutation.mutate(assignment.id)
  }

  const handleCancelAssignment = (assignment: ShiftAssignment) => {
    cancelAssignmentMutation.mutate(assignment.id)
  }

  const refreshDetail = () => {
    if (!detailAssignmentId) return
    queryClient.invalidateQueries({ queryKey: ['assignment-detail', detailAssignmentId] })
    queryClient.invalidateQueries({ queryKey: ['assignments-by-employee'] })
    queryClient.invalidateQueries({ queryKey: ['assignments-by-shift'] })
  }

  const assignments = assignmentsQuery.data?.assignments ?? []
  const pagination = assignmentsQuery.data?.pagination

  const employeeOptions = useMemo(
    () => mergeEmployeesToOptions(employeesQuery.data?.employees ?? []),
    [employeesQuery.data?.employees],
  )
  const shiftOptions = useMemo(
    () => mergeShiftsToOptions(shiftsQuery.data?.shifts ?? []),
    [shiftsQuery.data?.shifts],
  )

  const columns: ColumnsType<ShiftAssignment> = [
    {
      title: 'Çalışan',
      dataIndex: ['employee', 'name'],
      key: 'employee',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{record.employee.name}</Typography.Text>
          <Typography.Text type="secondary">
            {record.employee.department} · {record.employee.position}
          </Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Vardiya',
      dataIndex: ['shift', 'date'],
      key: 'shift',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{formatDate(record.shift.date)}</Typography.Text>
          <Typography.Text type="secondary">
            {formatTime(record.shift.start_time)} - {formatTime(record.shift.end_time)} ·{' '}
            {record.shift.shift_type}
          </Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Durum',
      dataIndex: 'status',
      key: 'status',
      render: (value: AssignmentStatus) => (
        <Tag color={statusColors[value]}>{statusOptions.find((o) => o.value === value)?.label}</Tag>
      ),
    },
    {
      title: 'Not',
      dataIndex: 'notes',
      key: 'notes',
      render: (value?: string) => value || '—',
    },
    {
      title: 'Atama Tarihi',
      dataIndex: 'assigned_at',
      key: 'assigned_at',
      render: (value?: string) => formatDateTime(value),
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_, record) => (
        <Space size={6} wrap>
          <Button type="link" onClick={() => handleOpenDetail(record)}>
            Detay
          </Button>
          <Button type="link" onClick={() => handleEdit(record)}>
            Düzenle
          </Button>
          {record.status !== 'confirmed' && record.status !== 'completed' ? (
            <Button
              type="link"
              onClick={() => handleConfirm(record)}
              loading={confirmAssignmentMutation.isPending}
            >
              Onayla
            </Button>
          ) : null}
          {record.status !== 'cancelled' && record.status !== 'completed' ? (
            <Button
              type="link"
              danger
              onClick={() => handleCancelAssignment(record)}
              loading={cancelAssignmentMutation.isPending}
            >
              İptal
            </Button>
          ) : null}
          <Button type="link" danger onClick={() => handleDelete(record)}>
            Sil
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={24} style={{ width: '100%' }}>
      <Typography.Title level={3}>Vardiya Atamaları</Typography.Title>

      <Card title="Filtreler" bordered={false}>
        <Form layout="vertical">
          <Space size={16} wrap>
            <Form.Item label="Durum">
              <Select<AssignmentStatus | undefined>
                allowClear
                placeholder="Seçiniz"
                style={{ width: 200 }}
                options={statusOptions}
                value={filters.status}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, status: (value ?? undefined) as AssignmentStatus | undefined, page: 1 }))
                }
              />
            </Form.Item>
            <Form.Item label="Çalışan">
              <Select<number | undefined>
                showSearch
                allowClear
                style={{ width: 260 }}
                placeholder="Çalışan seçiniz"
                options={employeeOptions}
                loading={employeesQuery.isLoading}
                value={filters.employee_id}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, employee_id: value ?? undefined, page: 1 }))
                }
                filterOption={(input, option) => {
                  const label = typeof option?.label === 'string' ? option.label : ''
                  return label.toLocaleLowerCase().includes(input.toLocaleLowerCase())
                }}
              />
            </Form.Item>
            <Form.Item label="Vardiya">
              <Select<number | undefined>
                showSearch
                allowClear
                style={{ width: 260 }}
                placeholder="Vardiya seçiniz"
                options={shiftOptions}
                loading={shiftsQuery.isLoading}
                value={filters.shift_id}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, shift_id: value ?? undefined, page: 1 }))
                }
                filterOption={(input, option) => {
                  const label = typeof option?.label === 'string' ? option.label : ''
                  return label.toLocaleLowerCase().includes(input.toLocaleLowerCase())
                }}
              />
            </Form.Item>
            <Form.Item label="Tarih Aralığı">
              <DatePicker.RangePicker
                allowClear
                style={{ width: 300 }}
                value={
                  filters.start_date && filters.end_date
                    ? [dayjs(filters.start_date), dayjs(filters.end_date)]
                    : null
                }
                onChange={(dates) =>
                  setFilters((prev) => ({
                    ...prev,
                    start_date: dates?.[0]?.format('YYYY-MM-DD'),
                    end_date: dates?.[1]?.format('YYYY-MM-DD'),
                    page: 1,
                  }))
                }
              />
            </Form.Item>
            <Form.Item label="Sıralama">
              <Select
                value={`${filters.order_by}-${filters.order_direction}`}
                style={{ width: 240 }}
                onChange={(value) => {
                  const [order_by, order_direction] = value.split('-') as [string, 'asc' | 'desc']
                  setFilters((prev) => ({ ...prev, order_by, order_direction }))
                }}
                options={[
                  { label: 'Oluşturma (Yeni → Eski)', value: 'created_at-desc' },
                  { label: 'Oluşturma (Eski → Yeni)', value: 'created_at-asc' },
                  { label: 'Atama Tarihi (Yeni → Eski)', value: 'assigned_at-desc' },
                  { label: 'Atama Tarihi (Eski → Yeni)', value: 'assigned_at-asc' },
                ]}
              />
            </Form.Item>
            <Form.Item label=" ">
              <Space>
                <Button onClick={() => setFilters(defaultFilters)}>Temizle</Button>
                <Button onClick={() => setFilters((prev) => ({ ...prev, status: 'pending' as AssignmentStatus, page: 1 }))}>
                  Bekleyenler
                </Button>
                <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['assignments'] })}>
                  Yenile
                </Button>
              </Space>
            </Form.Item>
          </Space>
        </Form>
      </Card>

      <Card
        title="Atama Listesi"
        extra={
          <Button type="primary" onClick={handleCreate}>
            Yeni Atama
          </Button>
        }
      >
        <Table
          rowKey="id"
          dataSource={assignments}
          columns={columns}
          loading={assignmentsQuery.isLoading || assignmentsQuery.isFetching}
          pagination={
            pagination
              ? {
                  current: pagination.current_page,
                  total: pagination.total_count,
                  pageSize: pagination.per_page,
                  showSizeChanger: true,
                  onChange: (page, pageSize) =>
                    setFilters((prev) => ({ ...prev, page, per_page: pageSize })),
                }
              : false
          }
        />
      </Card>

      <Modal
        open={isModalOpen}
        title={editingAssignment ? 'Atamayı Güncelle' : 'Yeni Atama'}
        okText={editingAssignment ? 'Güncelle' : 'Oluştur'}
        cancelText="İptal"
        onCancel={handleModalClose}
        onOk={handleSubmit}
        confirmLoading={
          createAssignmentMutation.isPending || updateAssignmentMutation.isPending
        }
        destroyOnClose
        width={520}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="employee_id"
            label="Çalışan"
            rules={[{ required: true, message: 'Çalışan seçiniz.' }]}
          >
            <Select
              showSearch
              placeholder="Çalışan seçiniz"
              options={employeeOptions}
              loading={employeesQuery.isLoading}
              filterOption={(input, option) => {
                const label = typeof option?.label === 'string' ? option.label : ''
                return label.toLocaleLowerCase().includes(input.toLocaleLowerCase())
              }}
            />
          </Form.Item>
          <Form.Item
            name="shift_id"
            label="Vardiya"
            rules={[{ required: true, message: 'Vardiya seçiniz.' }]}
          >
            <Select
              showSearch
              placeholder="Vardiya seçiniz"
              options={shiftOptions}
              loading={shiftsQuery.isLoading}
              filterOption={(input, option) => {
                const label = typeof option?.label === 'string' ? option.label : ''
                return label.toLocaleLowerCase().includes(input.toLocaleLowerCase())
              }}
            />
          </Form.Item>
          <Form.Item
            name="status"
            label="Durum"
            rules={[{ required: true, message: 'Durum seçiniz.' }]}
          >
            <Select options={statusOptions} />
          </Form.Item>
          <Form.Item name="notes" label="Not">
            <Input.TextArea rows={3} placeholder="Dilerseniz not ekleyebilirsiniz." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={isDetailOpen}
        title="Atama Detayı"
        footer={null}
        onCancel={handleCloseDetail}
        destroyOnClose
        width={720}
      >
        {assignmentDetailQuery.isLoading ? (
          <Typography.Text>Yükleniyor...</Typography.Text>
        ) : assignmentDetailQuery.data ? (
          <Tabs
            defaultActiveKey="detail"
            items={[
              {
                key: 'detail',
                label: 'Detay',
                children: (
                  <Space direction="vertical" size={16} style={{ width: '100%' }}>
                    <Card type="inner" title="Atama Bilgileri">
                      <Space direction="vertical" size={8} style={{ width: '100%' }}>
                        <Typography.Text strong>Çalışan</Typography.Text>
                        <Typography.Text>
                          {assignmentDetailQuery.data.employee.name} ·{' '}
                          {assignmentDetailQuery.data.employee.department} ·{' '}
                          {assignmentDetailQuery.data.employee.position}
                        </Typography.Text>
                        <Typography.Text strong>Vardiya</Typography.Text>
                        <Typography.Text>
                          {formatDate(assignmentDetailQuery.data.shift.date)} ·{' '}
                          {formatTime(assignmentDetailQuery.data.shift.start_time)} -
                          {formatTime(assignmentDetailQuery.data.shift.end_time)} ·{' '}
                          {assignmentDetailQuery.data.shift.shift_type}
                        </Typography.Text>
                        <Typography.Text strong>Durum</Typography.Text>
                        <Tag color={statusColors[assignmentDetailQuery.data.status]}>
                          {statusOptions.find((o) => o.value === assignmentDetailQuery.data.status)?.label}
                        </Tag>
                        <Typography.Text strong>Not</Typography.Text>
                        <Typography.Paragraph>
                          {assignmentDetailQuery.data.notes || 'Not bulunmuyor.'}
                        </Typography.Paragraph>
                        <Typography.Text type="secondary">
                          Oluşturulma: {formatDateTime(assignmentDetailQuery.data.created_at)}
                        </Typography.Text>
                        <Typography.Text type="secondary">
                          Güncelleme: {formatDateTime(assignmentDetailQuery.data.updated_at)}
                        </Typography.Text>
                      </Space>
                    </Card>
                  </Space>
                ),
              },
              {
                key: 'employee-assignments',
                label: 'Çalışanın Diğer Atamaları',
                children: (
                  <Card type="inner">
                    <Space direction="vertical" size={12} style={{ width: '100%' }}>
                      {(assignmentsByEmployeeQuery.data?.assignments ?? []).map((assignment) => (
                        <Card key={assignment.id} type="inner">
                          <Typography.Text strong>{formatDate(assignment.shift.date)}</Typography.Text>
                          <Typography.Paragraph style={{ marginBottom: 8 }}>
                            {assignment.shift.shift_type} · {formatTime(assignment.shift.start_time)} -
                            {formatTime(assignment.shift.end_time)}
                          </Typography.Paragraph>
                          <Tag color={statusColors[assignment.status]}>
                            {statusOptions.find((o) => o.value === assignment.status)?.label}
                          </Tag>
                        </Card>
                      ))}
                      {(assignmentsByEmployeeQuery.data?.assignments ?? []).length === 0 ? (
                        <Typography.Text>Bu çalışanın başka ataması yok.</Typography.Text>
                      ) : null}
                    </Space>
                  </Card>
                ),
              },
              {
                key: 'shift-assignments',
                label: 'Vardiyanın Diğer Atamaları',
                children: (
                  <Card type="inner">
                    <Space direction="vertical" size={12} style={{ width: '100%' }}>
                      {(assignmentsByShiftQuery.data?.assignments ?? []).map((assignment) => (
                        <Card key={assignment.id} type="inner">
                          <Typography.Text strong>{assignment.employee.name}</Typography.Text>
                          <Typography.Paragraph style={{ marginBottom: 8 }}>
                            {assignment.employee.department} · {assignment.employee.position}
                          </Typography.Paragraph>
                          <Tag color={statusColors[assignment.status]}>
                            {statusOptions.find((o) => o.value === assignment.status)?.label}
                          </Tag>
                        </Card>
                      ))}
                      {(assignmentsByShiftQuery.data?.assignments ?? []).length === 0 ? (
                        <Typography.Text>Bu vardiyanın başka ataması yok.</Typography.Text>
                      ) : null}
                    </Space>
                  </Card>
                ),
              },
            ]}
          />
        ) : (
          <Typography.Text>Atama bilgisi alınamadı.</Typography.Text>
        )}
      </Modal>
    </Space>
  )
}

export default ShiftAssignmentsPage



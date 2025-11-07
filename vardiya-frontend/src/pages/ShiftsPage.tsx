import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  App,
  Button,
  Card,
  DatePicker,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  TimePicker,
  Typography,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { SelectProps } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import {
  createShift,
  deleteShift,
  getAvailableEmployeesForShift,
  getShift,
  getShifts,
  updateShift,
} from '../api/shifts'
import {
  cancelShiftAssignment,
  confirmShiftAssignment,
  createShiftAssignment,
  deleteShiftAssignment,
} from '../api/shiftAssignments'
import type {
  Shift,
  ShiftAssignment,
  ShiftPayload,
  ShiftStatus,
  ShiftType,
  PaginatedShiftsResponse,
} from '../api/types'
import { ApiError } from '../api/client'
import { useApiError } from '../hooks/useApiError'
import { formatDate, formatDateTime, formatTime } from '../utils/date'

type FiltersState = {
  page: number
  per_page: number
  status?: ShiftStatus
  shift_type?: ShiftType
  start_date?: string
  end_date?: string
  order_by?: string
  order_direction?: 'asc' | 'desc'
}

const defaultFilters: FiltersState = {
  page: 1,
  per_page: 10,
  order_by: 'date',
  order_direction: 'asc',
}

const shiftStatusOptions: { label: string; value: ShiftStatus }[] = [
  { label: 'Planlandı', value: 'scheduled' },
  { label: 'Devam Ediyor', value: 'in_progress' },
  { label: 'Tamamlandı', value: 'completed' },
  { label: 'İptal', value: 'cancelled' },
]

const shiftStatusColors: Record<ShiftStatus, string> = {
  scheduled: 'blue',
  in_progress: 'gold',
  completed: 'green',
  cancelled: 'red',
}

const shiftTypeOptions: { label: string; value: ShiftType }[] = [
  { label: 'Sabah', value: 'morning' },
  { label: 'Öğle', value: 'afternoon' },
  { label: 'Gece', value: 'night' },
]

const shiftTypeColors: Record<ShiftType, string> = {
  morning: 'cyan',
  afternoon: 'purple',
  night: 'geekblue',
}

const assignmentStatusLabels: Record<ShiftAssignment['status'], string> = {
  pending: 'Beklemede',
  confirmed: 'Onaylandı',
  cancelled: 'İptal',
  completed: 'Tamamlandı',
}

const assignmentStatusColors: Record<ShiftAssignment['status'], string> = {
  pending: 'gold',
  confirmed: 'green',
  cancelled: 'red',
  completed: 'blue',
}

interface ShiftFormValues {
  shift_type: ShiftType
  date: Dayjs
  start_time: Dayjs
  end_time: Dayjs
  required_employees: number
  status: ShiftStatus
  description?: string
}

const mergeDateAndTime = (date: Dayjs, time: Dayjs) =>
  dayjs(date)
    .hour(time.hour())
    .minute(time.minute())
    .second(time.second())
    .millisecond(0)

const ShiftsPage = () => {
  const [filters, setFilters] = useState<FiltersState>(defaultFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingShift, setEditingShift] = useState<Shift | null>(null)
  const [detailShiftId, setDetailShiftId] = useState<number | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [assignmentForm] = Form.useForm<{ employee_id: number; notes?: string }>()
  const [form] = Form.useForm<ShiftFormValues>()
  const queryClient = useQueryClient()
  const { message, modal } = App.useApp()

  const shiftsQuery = useQuery<PaginatedShiftsResponse>({
    queryKey: ['shifts', filters],
    queryFn: () =>
      getShifts({
        page: filters.page,
        per_page: filters.per_page,
        status: filters.status,
        shift_type: filters.shift_type,
        start_date: filters.start_date,
        end_date: filters.end_date,
        order_by: filters.order_by,
        order_direction: filters.order_direction,
      }),
    placeholderData: keepPreviousData,
  })

  useApiError(shiftsQuery.error)

  const shiftDetailQuery = useQuery({
    queryKey: ['shift-detail', detailShiftId],
    queryFn: () => getShift(detailShiftId!),
    enabled: detailShiftId !== null,
  })

  useApiError(shiftDetailQuery.error)

  const availableEmployeesQuery = useQuery({
    queryKey: ['shift-available', detailShiftId],
    queryFn: () => getAvailableEmployeesForShift(detailShiftId!),
    enabled: detailShiftId !== null,
  })

  useApiError(availableEmployeesQuery.error)

  const createShiftMutation = useMutation({
    mutationFn: (payload: ShiftPayload) => createShift(payload),
    onSuccess: () => {
      message.success('Vardiya oluşturuldu.')
      queryClient.invalidateQueries({ queryKey: ['shifts'] })
      handleModalClose()
    },
    onError: (error: unknown) => handleApiError(error, 'Vardiya oluşturulamadı.'),
  })

  const updateShiftMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ShiftPayload }) =>
      updateShift(id, payload),
    onSuccess: () => {
      message.success('Vardiya güncellendi.')
      queryClient.invalidateQueries({ queryKey: ['shifts'] })
      if (detailShiftId) {
        queryClient.invalidateQueries({ queryKey: ['shift-detail', detailShiftId] })
        queryClient.invalidateQueries({ queryKey: ['shift-available', detailShiftId] })
      }
      handleModalClose()
    },
    onError: (error: unknown) => handleApiError(error, 'Vardiya güncellenemedi.'),
  })

  const deleteShiftMutation = useMutation({
    mutationFn: (id: number) => deleteShift(id),
    onSuccess: () => {
      message.success('Vardiya silindi.')
      queryClient.invalidateQueries({ queryKey: ['shifts'] })
      if (detailShiftId) {
        queryClient.invalidateQueries({ queryKey: ['shift-detail', detailShiftId] })
        queryClient.invalidateQueries({ queryKey: ['shift-available', detailShiftId] })
      }
    },
    onError: (error: unknown) => handleApiError(error, 'Vardiya silinemedi.'),
  })

  const createAssignmentMutation = useMutation({
    mutationFn: (payload: { employee_id: number; shift_id: number; notes?: string }) =>
      createShiftAssignment(payload),
    onSuccess: () => {
      message.success('Atama oluşturuldu.')
      assignmentForm.resetFields()
      refreshDetail()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama oluşturulamadı.'),
  })

  const confirmAssignmentMutation = useMutation({
    mutationFn: (id: number) => confirmShiftAssignment(id),
    onSuccess: () => {
      message.success('Atama onaylandı.')
      refreshDetail()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama onaylanamadı.'),
  })

  const cancelAssignmentMutation = useMutation({
    mutationFn: (id: number) => cancelShiftAssignment(id),
    onSuccess: () => {
      message.success('Atama iptal edildi.')
      refreshDetail()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama iptal edilemedi.'),
  })

  const deleteAssignmentMutation = useMutation({
    mutationFn: (id: number) => deleteShiftAssignment(id),
    onSuccess: () => {
      message.success('Atama silindi.')
      refreshDetail()
    },
    onError: (error: unknown) => handleApiError(error, 'Atama silinemedi.'),
  })

  function handleApiError(error: unknown, fallbackMessage: string) {
    const apiError = error instanceof ApiError ? error : new ApiError(fallbackMessage)
    message.error(apiError.errors[0] ?? apiError.message ?? fallbackMessage)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingShift(null)
    form.resetFields()
  }

  const refreshDetail = () => {
    if (!detailShiftId) return
    queryClient.invalidateQueries({ queryKey: ['shift-detail', detailShiftId] })
    queryClient.invalidateQueries({ queryKey: ['shift-available', detailShiftId] })
    queryClient.invalidateQueries({ queryKey: ['shifts'] })
  }

  const handleCreate = () => {
    setEditingShift(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (shift: Shift) => {
    setEditingShift(shift)
    form.setFieldsValue({
      shift_type: shift.shift_type,
      date: dayjs(shift.date),
      start_time: dayjs(shift.start_time),
      end_time: dayjs(shift.end_time),
      required_employees: shift.required_employees,
      status: shift.status,
      description: shift.description,
    })
    setIsModalOpen(true)
  }

  const handleDelete = (shift: Shift) => {
    modal.confirm({
      title: 'Vardiyayı Sil',
      content: `${formatDate(shift.date)} tarihli vardiyayı silmek istediğinize emin misiniz?`,
      okText: 'Sil',
      okType: 'danger',
      cancelText: 'Vazgeç',
      onOk: () => deleteShiftMutation.mutate(shift.id),
    })
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload: ShiftPayload = {
        shift_type: values.shift_type,
        date: values.date.format('YYYY-MM-DD'),
        start_time: mergeDateAndTime(values.date, values.start_time).toISOString(),
        end_time: mergeDateAndTime(values.date, values.end_time).toISOString(),
        required_employees: values.required_employees,
        status: values.status,
        description: values.description?.trim() ? values.description.trim() : undefined,
      }

      if (editingShift) {
        updateShiftMutation.mutate({ id: editingShift.id, payload })
      } else {
        createShiftMutation.mutate(payload)
      }
    } catch (err) {
      // Antd form handles validation errors
    }
  }

  const handleOpenDetail = (shift: Shift) => {
    setDetailShiftId(shift.id)
    setIsDetailOpen(true)
  }

  const handleCloseDetail = () => {
    setIsDetailOpen(false)
    setDetailShiftId(null)
    assignmentForm.resetFields()
  }

  const handleAssignmentCreate = async () => {
    if (!detailShiftId) return
    try {
      const values = await assignmentForm.validateFields()
      createAssignmentMutation.mutate({
        shift_id: detailShiftId,
        employee_id: values.employee_id,
        notes: values.notes?.trim() ? values.notes.trim() : undefined,
      })
    } catch (err) {
      // form validation errors handled automatically
    }
  }

  const tableData = useMemo(() => shiftsQuery.data?.shifts ?? [], [shiftsQuery.data])
  const pagination = shiftsQuery.data?.pagination
  const availableEmployeeOptions = useMemo<SelectProps['options']>(
    () =>
      (availableEmployeesQuery.data?.available_employees ?? []).map((employee) => ({
        label: `${employee.name} · ${employee.department} (${employee.position})`,
        value: employee.id,
      })),
    [availableEmployeesQuery.data?.available_employees],
  )

  const columns: ColumnsType<Shift> = [
    {
      title: 'Tarih',
      dataIndex: 'date',
      key: 'date',
      render: (value: string) => formatDate(value),
    },
    {
      title: 'Vardiya Tipi',
      dataIndex: 'shift_type',
      key: 'shift_type',
      render: (value: ShiftType) => (
        <Tag color={shiftTypeColors[value]}>{shiftTypeOptions.find((o) => o.value === value)?.label}</Tag>
      ),
    },
    {
      title: 'Başlangıç',
      dataIndex: 'start_time',
      key: 'start_time',
      render: (value: string) => formatTime(value),
    },
    {
      title: 'Bitiş',
      dataIndex: 'end_time',
      key: 'end_time',
      render: (value: string) => formatTime(value),
    },
    {
      title: 'Gereken / Onaylı',
      key: 'required_employees',
      render: (_, record) => (
        <Space size={4} direction="vertical">
          <Typography.Text strong>{`${record.required_employees} kişi`}</Typography.Text>
          <Typography.Text type={record.fully_staffed ? 'success' : 'warning'}>
            {`${record.assigned_employees_count} onaylı · ${record.available_slots} boş`}
          </Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Durum',
      dataIndex: 'status',
      key: 'status',
      render: (value: ShiftStatus) => (
        <Tag color={shiftStatusColors[value]}>{shiftStatusOptions.find((o) => o.value === value)?.label}</Tag>
      ),
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_, record) => (
        <Space size={8}>
          <Button type="link" onClick={() => handleOpenDetail(record)}>
            Detay
          </Button>
          <Button type="link" onClick={() => handleEdit(record)}>
            Düzenle
          </Button>
          <Button type="link" danger onClick={() => handleDelete(record)}>
            Sil
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={24} style={{ width: '100%' }}>
      <Typography.Title level={3}>Vardiya Yönetimi</Typography.Title>

      <Card title="Filtreler" bordered={false}>
        <Form layout="vertical">
          <Space size={16} wrap>
            <Form.Item label="Durum">
              <Select<ShiftStatus | undefined>
                allowClear
                placeholder="Seçiniz"
                style={{ width: 200 }}
                options={shiftStatusOptions}
                value={filters.status}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    status: value ?? undefined,
                    page: 1,
                  }))
                }
              />
            </Form.Item>
            <Form.Item label="Vardiya Tipi">
              <Select<ShiftType | undefined>
                allowClear
                placeholder="Seçiniz"
                style={{ width: 200 }}
                options={shiftTypeOptions}
                value={filters.shift_type}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    shift_type: value ?? undefined,
                    page: 1,
                  }))
                }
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
                style={{ width: 220 }}
                onChange={(value) => {
                  const [order_by, order_direction] = value.split('-') as [string, 'asc' | 'desc']
                  setFilters((prev) => ({ ...prev, order_by, order_direction }))
                }}
                options={[
                  { label: 'Tarihe Göre (Artan)', value: 'date-asc' },
                  { label: 'Tarihe Göre (Azalan)', value: 'date-desc' },
                  { label: 'Oluşturulma Tarihi (Yeni → Eski)', value: 'created_at-desc' },
                  { label: 'Oluşturulma Tarihi (Eski → Yeni)', value: 'created_at-asc' },
                ]}
              />
            </Form.Item>
            <Form.Item label=" ">
              <Space>
                <Button onClick={() => setFilters(defaultFilters)}>Temizle</Button>
                <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['shifts'] })}>
                  Yenile
                </Button>
              </Space>
            </Form.Item>
          </Space>
        </Form>
      </Card>

      <Card
        title="Vardiya Listesi"
        extra={
          <Button type="primary" onClick={handleCreate}>
            Yeni Vardiya
          </Button>
        }
      >
        <Table
          rowKey="id"
          dataSource={tableData}
          columns={columns}
          loading={shiftsQuery.isLoading || shiftsQuery.isFetching}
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
        title={editingShift ? 'Vardiya Güncelle' : 'Yeni Vardiya'}
        okText={editingShift ? 'Güncelle' : 'Oluştur'}
        cancelText="İptal"
        onCancel={handleModalClose}
        onOk={handleSubmit}
        confirmLoading={createShiftMutation.isPending || updateShiftMutation.isPending}
        destroyOnClose
        width={520}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="shift_type"
            label="Vardiya Tipi"
            rules={[{ required: true, message: 'Vardiya tipini seçiniz.' }]}
          >
            <Select options={shiftTypeOptions} placeholder="Seçiniz" />
          </Form.Item>
          <Form.Item
            name="date"
            label="Tarih"
            rules={[{ required: true, message: 'Tarih zorunludur.' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="start_time"
            label="Başlangıç Saati"
            rules={[{ required: true, message: 'Başlangıç saati zorunludur.' }]}
          >
            <TimePicker style={{ width: '100%' }} format="HH:mm" />
          </Form.Item>
          <Form.Item
            name="end_time"
            label="Bitiş Saati"
            rules={[{ required: true, message: 'Bitiş saati zorunludur.' }]}
          >
            <TimePicker style={{ width: '100%' }} format="HH:mm" />
          </Form.Item>
          <Form.Item
            name="required_employees"
            label="Gerekli Personel Sayısı"
            rules={[{ required: true, message: 'Personel sayısı zorunludur.' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="Durum"
            rules={[{ required: true, message: 'Durum zorunludur.' }]}
          >
            <Select options={shiftStatusOptions} placeholder="Seçiniz" />
          </Form.Item>
          <Form.Item name="description" label="Açıklama">
            <Input.TextArea rows={3} placeholder="Dilerseniz not ekleyebilirsiniz." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={isDetailOpen}
        title="Vardiya Detayı"
        footer={null}
        onCancel={handleCloseDetail}
        width={760}
        destroyOnClose
      >
        {shiftDetailQuery.isLoading ? (
          <Typography.Text>Yükleniyor...</Typography.Text>
        ) : shiftDetailQuery.data ? (
          <Space direction="vertical" size={24} style={{ width: '100%' }}>
            <Descriptions bordered column={1} size="middle">
              <Descriptions.Item label="Tarih">{formatDate(shiftDetailQuery.data.date)}</Descriptions.Item>
              <Descriptions.Item label="Vardiya Tipi">
                <Tag color={shiftTypeColors[shiftDetailQuery.data.shift_type]}>
                  {shiftTypeOptions.find((o) => o.value === shiftDetailQuery.data.shift_type)?.label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Saat">
                {`${formatTime(shiftDetailQuery.data.start_time)} - ${formatTime(shiftDetailQuery.data.end_time)}`}
              </Descriptions.Item>
              <Descriptions.Item label="Durum">
                <Tag color={shiftStatusColors[shiftDetailQuery.data.status]}>
                  {shiftStatusOptions.find((o) => o.value === shiftDetailQuery.data.status)?.label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Personel">
                {`${shiftDetailQuery.data.assigned_employees_count} / ${shiftDetailQuery.data.required_employees}`}
              </Descriptions.Item>
              <Descriptions.Item label="Boş Slot">
                <Tag color={shiftDetailQuery.data.available_slots > 0 ? 'orange' : 'green'}>
                  {shiftDetailQuery.data.available_slots}
                </Tag>
              </Descriptions.Item>
              {shiftDetailQuery.data.description ? (
                <Descriptions.Item label="Açıklama">
                  {shiftDetailQuery.data.description}
                </Descriptions.Item>
              ) : null}
              <Descriptions.Item label="Oluşturulma">
                {formatDateTime(shiftDetailQuery.data.created_at)}
              </Descriptions.Item>
            </Descriptions>

            <Card
              title={`Atamalar (${shiftDetailQuery.data.assignments?.length ?? 0})`}
              bordered={false}
            >
              <Space direction="vertical" style={{ width: '100%' }} size={16}>
                {(shiftDetailQuery.data.assignments ?? []).map((assignment) => (
                  <Card key={assignment.id} type="inner">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Space size={12} wrap>
                        <Typography.Text strong>{assignment.employee.name}</Typography.Text>
                        <Tag color={assignmentStatusColors[assignment.status]}>
                          {assignmentStatusLabels[assignment.status]}
                        </Tag>
                      </Space>
                      <Typography.Text type="secondary">
                        {assignment.employee.department} · {assignment.employee.position}
                      </Typography.Text>
                      <Typography.Text type="secondary">
                        Atama: {formatDateTime(assignment.assigned_at)}
                      </Typography.Text>
                      {assignment.notes ? (
                        <Typography.Paragraph style={{ marginBottom: 8 }}>
                          Not: {assignment.notes}
                        </Typography.Paragraph>
                      ) : null}
                      <Space>
                        {assignment.status !== 'confirmed' && assignment.status !== 'completed' ? (
                          <Button
                            size="small"
                            type="primary"
                            loading={confirmAssignmentMutation.isPending}
                            onClick={() => confirmAssignmentMutation.mutate(assignment.id)}
                          >
                            Onayla
                          </Button>
                        ) : null}
                        {assignment.status !== 'cancelled' && assignment.status !== 'completed' ? (
                          <Button
                            size="small"
                            danger
                            loading={cancelAssignmentMutation.isPending}
                            onClick={() => cancelAssignmentMutation.mutate(assignment.id)}
                          >
                            İptal Et
                          </Button>
                        ) : null}
                        <Button
                          size="small"
                          danger
                          type="text"
                          loading={deleteAssignmentMutation.isPending}
                          onClick={() =>
                            modal.confirm({
                              title: 'Atamayı Sil',
                              content: `${assignment.employee.name} atamasını silmek istediğinize emin misiniz?`,
                              okText: 'Sil',
                              okType: 'danger',
                              cancelText: 'Vazgeç',
                              onOk: () => deleteAssignmentMutation.mutate(assignment.id),
                            })
                          }
                        >
                          Sil
                        </Button>
                      </Space>
                    </Space>
                  </Card>
                ))}
                {(shiftDetailQuery.data.assignments ?? []).length === 0 ? (
                  <Typography.Text>Bu vardiyaya henüz atama yapılmamış.</Typography.Text>
                ) : null}
              </Space>
            </Card>

            <Card title="Yeni Atama" bordered={false}>
              <Form form={assignmentForm} layout="vertical">
                <Form.Item
                  name="employee_id"
                  label="Çalışan"
                  rules={[{ required: true, message: 'Çalışan seçiniz.' }]}
                >
                  <Select
                    showSearch
                    placeholder="Uygun çalışan seçiniz"
                    loading={availableEmployeesQuery.isLoading}
                    notFoundContent={
                      availableEmployeesQuery.isLoading
                        ? 'Yükleniyor...'
                        : 'Uygun çalışan bulunamadı.'
                    }
                    filterOption={(input, option) => {
                      const label = typeof option?.label === 'string' ? option.label : ''
                      return label.toLocaleLowerCase().includes(input.toLocaleLowerCase())
                    }}
                    options={availableEmployeeOptions}
                    disabled={(availableEmployeesQuery.data?.available_slots ?? 0) <= 0}
                  />
                </Form.Item>
                <Form.Item name="notes" label="Not">
                  <Input.TextArea rows={3} placeholder="Gerekirse not ekleyiniz." />
                </Form.Item>
                <Space>
                  <Button
                    type="primary"
                    onClick={handleAssignmentCreate}
                    loading={createAssignmentMutation.isPending}
                    disabled={(availableEmployeesQuery.data?.available_slots ?? 0) <= 0}
                  >
                    Atama Oluştur
                  </Button>
                  <Typography.Text type="secondary">
                    Uygun slot: {availableEmployeesQuery.data?.available_slots ?? 0}
                  </Typography.Text>
                </Space>
              </Form>
            </Card>
          </Space>
        ) : (
          <Typography.Text>Vardiya bilgisi alınamadı.</Typography.Text>
        )}
      </Modal>
    </Space>
  )
}

export default ShiftsPage



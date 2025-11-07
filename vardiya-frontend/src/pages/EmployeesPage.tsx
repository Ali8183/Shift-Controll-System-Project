import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button, Card, Form, Input, Modal, Select, Space, Table, Tag, Typography } from 'antd'
import {
  createEmployee,
  deleteEmployee,
  getEmployees,
  updateEmployee,
} from '../api/employees'
import { ApiError } from '../api/client'
import type { Employee, EmployeePayload, EmployeeStatus, PaginatedEmployeesResponse } from '../api/types'
import { useApiError } from '../hooks/useApiError'

const statusOptions: { label: string; value: EmployeeStatus }[] = [
  { label: 'Aktif', value: 'active' },
  { label: 'Pasif', value: 'inactive' },
  { label: 'İzinde', value: 'on_leave' },
]

const statusColors: Record<EmployeeStatus, string> = {
  active: 'green',
  inactive: 'red',
  on_leave: 'orange',
}

interface FiltersState {
  page: number
  per_page: number
  status?: EmployeeStatus
  department?: string
  position?: string
  search?: string
}

const defaultFilters: FiltersState = {
  page: 1,
  per_page: 10,
}

const EmployeesPage = () => {
  const [filters, setFilters] = useState<FiltersState>(defaultFilters)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [form] = Form.useForm<EmployeePayload>()
  const queryClient = useQueryClient()
  const { message, modal } = App.useApp()

  const { data, isLoading, error, isFetching } = useQuery<PaginatedEmployeesResponse>({
    queryKey: ['employees', filters],
    queryFn: () => getEmployees(filters),
    placeholderData: keepPreviousData,
  })

  useApiError(error)

  const createMutation = useMutation({
    mutationFn: (payload: EmployeePayload) => createEmployee(payload),
    onSuccess: () => {
      message.success('Çalışan başarıyla oluşturuldu.')
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      handleModalClose()
    },
    onError: (err: unknown) => {
      const apiError = err instanceof ApiError ? err : new ApiError('Çalışan oluşturulamadı.')
      message.error(apiError.errors[0] ?? apiError.message)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EmployeePayload }) =>
      updateEmployee(id, payload),
    onSuccess: () => {
      message.success('Çalışan bilgileri güncellendi.')
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      handleModalClose()
    },
    onError: (err: unknown) => {
      const apiError = err instanceof ApiError ? err : new ApiError('Çalışan güncellenemedi.')
      message.error(apiError.errors[0] ?? apiError.message)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteEmployee(id),
    onSuccess: () => {
      message.success('Çalışan silindi.')
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
    onError: (err: unknown) => {
      const apiError = err instanceof ApiError ? err : new ApiError('Çalışan silinemedi.')
      message.error(apiError.errors[0] ?? apiError.message)
    },
  })

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingEmployee(null)
    form.resetFields()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingEmployee) {
        updateMutation.mutate({ id: editingEmployee.id, payload: values })
      } else {
        createMutation.mutate(values)
      }
    } catch (err) {
      // validation errors handled by form
    }
  }

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee)
    form.setFieldsValue({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      position: employee.position,
      status: employee.status,
    })
    setIsModalOpen(true)
  }

  const handleDelete = (employee: Employee) => {
    modal.confirm({
      title: 'Çalışanı Sil',
      content: `${employee.name} adlı çalışanı silmek istediğinize emin misiniz?`,
      okText: 'Sil',
      okType: 'danger',
      cancelText: 'Vazgeç',
      onOk: () => deleteMutation.mutate(employee.id),
    })
  }

  const tableData = useMemo(() => data?.employees ?? [], [data])
  const pagination = data?.pagination

  return (
    <Space direction="vertical" size={24} style={{ width: '100%' }}>
      <Typography.Title level={3}>Çalışan Yönetimi</Typography.Title>

      <Card title="Filtreler" bordered={false}>
        <Form layout="vertical">
          <Space size={16} wrap>
            <Form.Item label="Arama">
              <Input.Search
                placeholder="İsim, e-posta veya telefon"
                allowClear
                onSearch={(value) =>
                  setFilters((prev) => ({ ...prev, search: value || undefined, page: 1 }))
                }
                enterButton
                style={{ width: 280 }}
              />
            </Form.Item>
            <Form.Item label="Durum">
              <Select<EmployeeStatus | undefined>
                placeholder="Seçiniz"
                allowClear
                style={{ width: 200 }}
                options={statusOptions}
                value={filters.status}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, status: value ?? undefined, page: 1 }))
                }
              />
            </Form.Item>
            <Form.Item label="Departman">
              <Input
                placeholder="Departman"
                allowClear
                value={filters.department}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    department: event.target.value || undefined,
                    page: 1,
                  }))
                }
                style={{ width: 200 }}
              />
            </Form.Item>
            <Form.Item label="Pozisyon">
              <Input
                placeholder="Pozisyon"
                allowClear
                value={filters.position}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    position: event.target.value || undefined,
                    page: 1,
                  }))
                }
                style={{ width: 200 }}
              />
            </Form.Item>
            <Form.Item label=" ">
              <Space>
                <Button onClick={() => setFilters(defaultFilters)}>Temizle</Button>
                <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['employees'] })}>
                  Yenile
                </Button>
              </Space>
            </Form.Item>
          </Space>
        </Form>
      </Card>

      <Card
        title="Çalışan Listesi"
        extra={
          <Button type="primary" onClick={() => setIsModalOpen(true)}>
            Yeni Çalışan
          </Button>
        }
      >
        <Table
          rowKey="id"
          dataSource={tableData}
          loading={isLoading || isFetching}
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
          columns={[
            {
              title: 'İsim',
              dataIndex: 'name',
              key: 'name',
            },
            {
              title: 'E-posta',
              dataIndex: 'email',
              key: 'email',
            },
            {
              title: 'Telefon',
              dataIndex: 'phone',
              key: 'phone',
            },
            {
              title: 'Departman',
              dataIndex: 'department',
              key: 'department',
            },
            {
              title: 'Pozisyon',
              dataIndex: 'position',
              key: 'position',
            },
            {
              title: 'Durum',
              dataIndex: 'status',
              key: 'status',
              render: (value: EmployeeStatus) => (
                <Tag color={statusColors[value]}>{statusOptions.find((o) => o.value === value)?.label}</Tag>
              ),
            },
            {
              title: 'Atanan Vardiya',
              dataIndex: 'shifts_count',
              key: 'shifts_count',
              render: (value: number | undefined) => value ?? 0,
            },
            {
              title: 'İşlemler',
              key: 'actions',
              render: (_, record: Employee) => (
                <Space size={8}>
                  <Button type="link" onClick={() => handleEdit(record)}>
                    Düzenle
                  </Button>
                  <Button type="link" danger onClick={() => handleDelete(record)}>
                    Sil
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={isModalOpen}
        title={editingEmployee ? 'Çalışanı Düzenle' : 'Yeni Çalışan'}
        okText={editingEmployee ? 'Güncelle' : 'Oluştur'}
        cancelText="İptal"
        onCancel={handleModalClose}
        onOk={handleSubmit}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="İsim"
            rules={[{ required: true, message: 'İsim zorunludur.' }]}
          >
            <Input placeholder="Çalışan adı" />
          </Form.Item>
          <Form.Item
            name="email"
            label="E-posta"
            rules={[
              { required: true, message: 'E-posta zorunludur.' },
              { type: 'email', message: 'Geçerli bir e-posta giriniz.' },
            ]}
          >
            <Input placeholder="ornek@firma.com" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Telefon"
            rules={[{ required: true, message: 'Telefon zorunludur.' }]}
          >
            <Input placeholder="0500 000 0000" />
          </Form.Item>
          <Form.Item
            name="department"
            label="Departman"
            rules={[{ required: true, message: 'Departman zorunludur.' }]}
          >
            <Input placeholder="Departman" />
          </Form.Item>
          <Form.Item
            name="position"
            label="Pozisyon"
            rules={[{ required: true, message: 'Pozisyon zorunludur.' }]}
          >
            <Input placeholder="Pozisyon" />
          </Form.Item>
          <Form.Item
            name="status"
            label="Durum"
            rules={[{ required: true, message: 'Durum zorunludur.' }]}
          >
            <Select options={statusOptions} placeholder="Durum seçiniz" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}

export default EmployeesPage


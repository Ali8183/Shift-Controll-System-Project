import api from './client'
import type { ApiResponse } from './client'
import type {
  Employee,
  EmployeePayload,
  PaginatedEmployeesResponse,
} from './types'

export interface EmployeeListParams {
  page?: number
  per_page?: number
  status?: string
  department?: string
  position?: string
  search?: string
}

export const getEmployees = async (params: EmployeeListParams = {}) => {
  const { data } = await api.get<ApiResponse<PaginatedEmployeesResponse>>('/employees', {
    params,
  })
  return data.data
}

export const getEmployee = async (id: number) => {
  const { data } = await api.get<ApiResponse<Employee>>(`/employees/${id}`)
  return data.data
}

export const createEmployee = async (payload: EmployeePayload) => {
  const { data } = await api.post<ApiResponse<Employee>>('/employees', {
    employee: payload,
  })
  return data.data
}

export const updateEmployee = async (id: number, payload: EmployeePayload) => {
  const { data } = await api.put<ApiResponse<Employee>>(`/employees/${id}`, {
    employee: payload,
  })
  return data.data
}

export const deleteEmployee = async (id: number) => {
  const { data } = await api.delete<ApiResponse<{ message: string }>>(`/employees/${id}`)
  return data.data
}

export const searchEmployees = async (query: string) => {
  const { data } = await api.get<ApiResponse<{ employees: Employee[]; count: number }>>(
    '/employees/search',
    {
      params: { q: query },
    },
  )
  return data.data
}

export const getEmployeesByDepartment = async (department: string) => {
  const { data } = await api.get<ApiResponse<{ department: string; employees: Employee[]; count: number }>>(
    '/employees/by_department',
    {
      params: { department },
    },
  )
  return data.data
}


import api from './client'
import type { ApiResponse } from './client'
import type {
  PaginatedAssignmentsResponse,
  PendingAssignmentsResponse,
  ShiftAssignment,
} from './types'

export interface AssignmentListParams {
  page?: number
  per_page?: number
  status?: string
  employee_id?: number
  shift_id?: number
  start_date?: string
  end_date?: string
  order_by?: string
  order_direction?: 'asc' | 'desc'
}

export const getShiftAssignmentsList = async (params: AssignmentListParams = {}) => {
  const { data } = await api.get<ApiResponse<PaginatedAssignmentsResponse>>('/shift_assignments', {
    params,
  })
  return data.data
}

export const getShiftAssignment = async (id: number) => {
  const { data } = await api.get<ApiResponse<ShiftAssignment>>(`/shift_assignments/${id}`)
  return data.data
}

export const createShiftAssignment = async (payload: {
  employee_id: number
  shift_id: number
  status?: string
  notes?: string
}) => {
  const { data } = await api.post<ApiResponse<ShiftAssignment>>('/shift_assignments', {
    shift_assignment: payload,
  })
  return data.data
}

export const updateShiftAssignment = async (
  id: number,
  payload: {
    employee_id?: number
    shift_id?: number
    status?: string
    notes?: string
  },
) => {
  const { data } = await api.put<ApiResponse<ShiftAssignment>>(`/shift_assignments/${id}`, {
    shift_assignment: payload,
  })
  return data.data
}

export const deleteShiftAssignment = async (id: number) => {
  const { data } = await api.delete<ApiResponse<{ message: string }>>(`/shift_assignments/${id}`)
  return data.data
}

export const confirmShiftAssignment = async (id: number) => {
  const { data } = await api.post<ApiResponse<ShiftAssignment>>(`/shift_assignments/${id}/confirm`)
  return data.data
}

export const cancelShiftAssignment = async (id: number) => {
  const { data } = await api.post<ApiResponse<ShiftAssignment>>(`/shift_assignments/${id}/cancel`)
  return data.data
}

export const getAssignmentsByEmployee = async (employeeId: number) => {
  const { data } = await api.get<ApiResponse<{ assignments: ShiftAssignment[]; count: number }>>(
    '/shift_assignments/by_employee',
    {
      params: { employee_id: employeeId },
    },
  )
  return data.data
}

export const getAssignmentsByShift = async (shiftId: number) => {
  const { data } = await api.get<ApiResponse<{ assignments: ShiftAssignment[]; count: number }>>(
    '/shift_assignments/by_shift',
    {
      params: { shift_id: shiftId },
    },
  )
  return data.data
}

export const getPendingAssignments = async () => {
  const { data } = await api.get<ApiResponse<PendingAssignmentsResponse>>('/shift_assignments/pending')
  return data.data
}


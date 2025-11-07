import api from './client'
import type { ApiResponse } from './client'
import type {
  PaginatedShiftsResponse,
  Shift,
  ShiftPayload,
  ShiftStatisticsResponse,
  UpcomingShiftsResponse,
  Employee,
} from './types'

export interface ShiftListParams {
  page?: number
  per_page?: number
  status?: string
  shift_type?: string
  date?: string
  start_date?: string
  end_date?: string
  order_by?: string
  order_direction?: 'asc' | 'desc'
}

export const getShifts = async (params: ShiftListParams = {}) => {
  const { data } = await api.get<ApiResponse<PaginatedShiftsResponse>>('/shifts', {
    params,
  })
  return data.data
}

export const getShift = async (id: number) => {
  const { data } = await api.get<ApiResponse<Shift>>(`/shifts/${id}`)
  return data.data
}

export const createShift = async (payload: ShiftPayload) => {
  const { data } = await api.post<ApiResponse<Shift>>('/shifts', {
    shift: payload,
  })
  return data.data
}

export const updateShift = async (id: number, payload: ShiftPayload) => {
  const { data } = await api.put<ApiResponse<Shift>>(`/shifts/${id}`, {
    shift: payload,
  })
  return data.data
}

export const deleteShift = async (id: number) => {
  const { data } = await api.delete<ApiResponse<{ message: string }>>(`/shifts/${id}`)
  return data.data
}

export const getUpcomingShifts = async (days?: number) => {
  const { data } = await api.get<ApiResponse<UpcomingShiftsResponse>>('/shifts/upcoming', {
    params: days ? { days } : undefined,
  })
  return data.data
}

export const getShiftsByDateRange = async (startDate: string, endDate: string) => {
  const { data } = await api.get<ApiResponse<{ shifts: Shift[]; count: number }>>(
    '/shifts/by_date_range',
    {
      params: { start_date: startDate, end_date: endDate },
    },
  )
  return data.data
}

export const getShiftsByStatus = async (status: string) => {
  const { data } = await api.get<ApiResponse<{ shifts: Shift[]; count: number; status: string }>>(
    '/shifts/by_status',
    {
      params: { status },
    },
  )
  return data.data
}

export const getShiftsByType = async (shiftType: string) => {
  const { data } = await api.get<ApiResponse<{ shifts: Shift[]; count: number; shift_type: string }>>(
    '/shifts/by_type',
    {
      params: { shift_type: shiftType },
    },
  )
  return data.data
}

export const getShiftStatistics = async (params?: { start_date?: string; end_date?: string }) => {
  const { data } = await api.get<ApiResponse<ShiftStatisticsResponse>>('/shifts/statistics', {
    params,
  })
  return data.data
}

export const getShiftAssignments = async (id: number) => {
  const { data } = await api.get<ApiResponse<{ assignments: Shift['assignments']; count: number; shift: Shift }>>(
    `/shifts/${id}/assignments`,
  )
  return data.data
}

export const getAvailableEmployeesForShift = async (id: number) => {
  const { data } = await api.get<
    ApiResponse<{
      shift: Shift
      available_employees: Array<Pick<Employee, 'id' | 'name' | 'email' | 'department' | 'position'>>
      count: number
      available_slots: number
    }>
  >(`/shifts/${id}/available_employees`)
  return data.data
}


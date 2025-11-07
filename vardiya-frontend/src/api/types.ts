export type EmployeeStatus = 'active' | 'inactive' | 'on_leave'

export interface Employee {
  id: number
  name: string
  email: string
  phone: string
  department: string
  position: string
  status: EmployeeStatus
  shifts_count?: number
  created_at?: string
  updated_at?: string
}

export interface EmployeePayload {
  name: string
  email: string
  phone: string
  department: string
  position: string
  status: EmployeeStatus
}

export type ShiftStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
export type ShiftType = 'morning' | 'afternoon' | 'night'

export interface Shift {
  id: number
  shift_type: ShiftType
  start_time: string
  end_time: string
  date: string
  required_employees: number
  assigned_employees_count: number
  available_slots: number
  fully_staffed: boolean
  status: ShiftStatus
  description?: string
  created_at?: string
  updated_at?: string
  assignments?: ShiftAssignment[]
}

export interface ShiftPayload {
  shift_type: ShiftType
  start_time: string
  end_time: string
  date: string
  required_employees: number
  status: ShiftStatus
  description?: string
}

export type AssignmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface ShiftAssignment {
  id: number
  employee: Pick<Employee, 'id' | 'name' | 'email' | 'department' | 'position'>
  shift: Pick<
    Shift,
    'id' | 'shift_type' | 'date' | 'start_time' | 'end_time' | 'status'
  >
  status: AssignmentStatus
  notes?: string
  assigned_at?: string
  created_at?: string
  updated_at?: string
}

export interface PaginationMeta {
  current_page: number
  total_pages: number
  total_count: number
  per_page: number
}

export interface PaginatedEmployeesResponse {
  employees: Employee[]
  pagination: PaginationMeta
}

export interface PaginatedShiftsResponse {
  shifts: Shift[]
  pagination: PaginationMeta
}

export interface PaginatedAssignmentsResponse {
  assignments: ShiftAssignment[]
  pagination: PaginationMeta
}

export interface ShiftStatisticsResponse {
  total_shifts: number
  by_status: Record<string, number>
  by_type: Record<string, number>
  fully_staffed: number
  understaffed: number
  total_required_employees: number
  total_assigned_employees: number
  average_staffing_rate: number
}

export interface UpcomingShiftsResponse {
  shifts: Shift[]
  count: number
}

export interface PendingAssignmentsResponse {
  assignments: ShiftAssignment[]
  count: number
}


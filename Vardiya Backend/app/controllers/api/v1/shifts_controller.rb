class Api::V1::ShiftsController < ApplicationController
  before_action :set_shift, only: [:show, :update, :destroy, :assignments, :available_employees]

  # GET /api/v1/shifts
  def index
    shifts = Shift.all

    # Filtreleme
    shifts = shifts.where(status: params[:status]) if params[:status].present?
    shifts = shifts.where(shift_type: params[:shift_type]) if params[:shift_type].present?
    shifts = shifts.where(date: params[:date]) if params[:date].present?

    # Tarih aralığı
    if params[:start_date].present? && params[:end_date].present?
      shifts = shifts.where(date: params[:start_date]..params[:end_date])
    end

    # Sıralama
    order_by = params[:order_by] || 'date'
    order_direction = params[:order_direction] || 'asc'
    shifts = shifts.order("#{order_by} #{order_direction}")

    # Pagination
    page = params[:page] || 1
    per_page = params[:per_page] || 20
    shifts = shifts.page(page).per(per_page)

    render_success({
      shifts: shifts.map { |s| shift_json(s) },
      pagination: {
        current_page: shifts.current_page,
        total_pages: shifts.total_pages,
        total_count: shifts.total_count,
        per_page: per_page.to_i
      }
    })
  end

  # GET /api/v1/shifts/:id
  def show
    render_success(shift_json(@shift, include_assignments: true))
  end

  # POST /api/v1/shifts
  def create
    shift = Shift.new(shift_params)

    if shift.save
      render_success(shift_json(shift), status: :created)
    else
      render_error(shift.errors.full_messages)
    end
  end

  # PATCH/PUT /api/v1/shifts/:id
  def update
    if @shift.update(shift_params)
      render_success(shift_json(@shift))
    else
      render_error(@shift.errors.full_messages)
    end
  end

  # DELETE /api/v1/shifts/:id
  def destroy
    if @shift.destroy
      render_success({ message: 'Shift deleted successfully' })
    else
      render_error(@shift.errors.full_messages)
    end
  end

  # GET /api/v1/shifts/upcoming
  def upcoming
    days = params[:days].presence || 30
    days = days.to_i
    shifts = Shift.upcoming.where('date <= ?', Date.today + days.days)
                  .order(:date, :start_time)

    render_success({
      shifts: shifts.map { |s| shift_json(s) },
      count: shifts.count
    })
  end

  # GET /api/v1/shifts/by_date_range
  def by_date_range
    start_date = params[:start_date]
    end_date = params[:end_date]

    return render_error(['start_date and end_date are required'], status: :bad_request) unless start_date && end_date

    shifts = Shift.by_date_range(start_date, end_date).order(:date, :start_time)

    render_success({
      start_date: start_date,
      end_date: end_date,
      shifts: shifts.map { |s| shift_json(s) },
      count: shifts.count
    })
  end

  # GET /api/v1/shifts/by_status
  def by_status
    status = params[:status]
    return render_error(['Status parameter is required'], status: :bad_request) unless status.present?

    shifts = Shift.by_status(status).order(:date, :start_time)

    render_success({
      status: status,
      shifts: shifts.map { |s| shift_json(s) },
      count: shifts.count
    })
  end

  # GET /api/v1/shifts/by_type
  def by_type
    shift_type = params[:shift_type]
    return render_error(['shift_type parameter is required'], status: :bad_request) unless shift_type.present?

    shifts = Shift.by_type(shift_type).order(:date, :start_time)

    render_success({
      shift_type: shift_type,
      shifts: shifts.map { |s| shift_json(s) },
      count: shifts.count
    })
  end

  # GET /api/v1/shifts/statistics
  def statistics
    start_date = params[:start_date] || Date.today.beginning_of_month
    end_date = params[:end_date] || Date.today.end_of_month

    shifts = Shift.where(date: start_date..end_date)

    stats = {
      total_shifts: shifts.count,
      by_status: shifts.group(:status).count,
      by_type: shifts.group(:shift_type).count,
      fully_staffed: shifts.select(&:fully_staffed?).count,
      understaffed: shifts.reject(&:fully_staffed?).count,
      total_required_employees: shifts.sum(:required_employees),
      total_assigned_employees: shifts.sum { |s| s.assigned_employees_count },
      average_staffing_rate: shifts.count > 0 ? (shifts.sum { |s| s.assigned_employees_count }.to_f / shifts.sum(:required_employees) * 100).round(2) : 0
    }

    render_success(stats)
  end

  # GET /api/v1/shifts/:id/assignments
  def assignments
    assignments = @shift.shift_assignments.includes(:employee)
    render_success({
      shift: shift_json(@shift),
      assignments: assignments.map { |a| assignment_json(a) },
      count: assignments.count
    })
  end

  # GET /api/v1/shifts/:id/available_employees
  def available_employees
    # Bu vardiyaya atanmamış aktif çalışanları getir
    assigned_employee_ids = @shift.shift_assignments.where(status: ['pending', 'confirmed']).pluck(:employee_id)
    available = Employee.active.where.not(id: assigned_employee_ids)

    render_success({
      shift: shift_json(@shift),
      available_employees: available.map { |e| employee_json(e) },
      count: available.count,
      available_slots: @shift.available_slots
    })
  end

  private

  def set_shift
    @shift = Shift.find(params[:id])
  end

  def shift_params
    params.require(:shift).permit(:shift_type, :start_time, :end_time, :date, :required_employees, :status, :description)
  end

  def shift_json(shift, include_assignments: false)
    json = {
      id: shift.id,
      shift_type: shift.shift_type,
      start_time: shift.start_time,
      end_time: shift.end_time,
      date: shift.date,
      required_employees: shift.required_employees,
      assigned_employees_count: shift.assigned_employees_count,
      available_slots: shift.available_slots,
      fully_staffed: shift.fully_staffed?,
      status: shift.status,
      description: shift.description,
      created_at: shift.created_at,
      updated_at: shift.updated_at
    }

    if include_assignments
      json[:assignments] = shift.shift_assignments.includes(:employee).map { |a| assignment_json(a) }
    end

    json
  end

  def assignment_json(assignment)
    {
      id: assignment.id,
      employee: employee_json(assignment.employee),
      status: assignment.status,
      notes: assignment.notes,
      assigned_at: assignment.assigned_at,
      created_at: assignment.created_at
    }
  end

  def employee_json(employee)
    {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      position: employee.position
    }
  end
end

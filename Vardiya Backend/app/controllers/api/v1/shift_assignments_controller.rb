class Api::V1::ShiftAssignmentsController < ApplicationController
  before_action :set_shift_assignment, only: [:show, :update, :destroy, :confirm, :cancel]

  # GET /api/v1/shift_assignments
  def index
    assignments = ShiftAssignment.includes(:employee, :shift)

    # Filtreleme
    assignments = assignments.where(status: params[:status]) if params[:status].present?
    assignments = assignments.where(employee_id: params[:employee_id]) if params[:employee_id].present?
    assignments = assignments.where(shift_id: params[:shift_id]) if params[:shift_id].present?

    # Tarih aralığı
    if params[:start_date].present? && params[:end_date].present?
      assignments = assignments.joins(:shift).where(shifts: { date: params[:start_date]..params[:end_date] })
    end

    # Sıralama
    order_by = params[:order_by] || 'created_at'
    order_direction = params[:order_direction] || 'desc'
    assignments = assignments.order("#{order_by} #{order_direction}")

    # Pagination
    page = params[:page] || 1
    per_page = params[:per_page] || 20
    assignments = assignments.page(page).per(per_page)

    render_success({
      assignments: assignments.map { |a| assignment_json(a) },
      pagination: {
        current_page: assignments.current_page,
        total_pages: assignments.total_pages,
        total_count: assignments.total_count,
        per_page: per_page.to_i
      }
    })
  end

  # GET /api/v1/shift_assignments/:id
  def show
    render_success(assignment_json(@shift_assignment))
  end

  # POST /api/v1/shift_assignments
  def create
    assignment = ShiftAssignment.new(shift_assignment_params)

    # Vardiyanın durumunu kontrol et
    shift = assignment.shift
    if shift.fully_staffed?
      return render_error(['Shift is already fully staffed'], status: :unprocessable_entity)
    end

    # Çalışanın aktif olup olmadığını kontrol et
    unless assignment.employee.status == 'active'
      return render_error(['Employee is not active'], status: :unprocessable_entity)
    end

    if assignment.save
      render_success(assignment_json(assignment), status: :created)
    else
      render_error(assignment.errors.full_messages)
    end
  end

  # PATCH/PUT /api/v1/shift_assignments/:id
  def update
    if @shift_assignment.update(shift_assignment_params)
      render_success(assignment_json(@shift_assignment))
    else
      render_error(@shift_assignment.errors.full_messages)
    end
  end

  # DELETE /api/v1/shift_assignments/:id
  def destroy
    if @shift_assignment.destroy
      render_success({ message: 'Shift assignment deleted successfully' })
    else
      render_error(@shift_assignment.errors.full_messages)
    end
  end

  # POST /api/v1/shift_assignments/:id/confirm
  def confirm
    if @shift_assignment.status == 'confirmed'
      return render_error(['Assignment is already confirmed'], status: :unprocessable_entity)
    end

    if @shift_assignment.confirm!
      render_success(assignment_json(@shift_assignment))
    else
      render_error(@shift_assignment.errors.full_messages)
    end
  end

  # POST /api/v1/shift_assignments/:id/cancel
  def cancel
    if @shift_assignment.status == 'cancelled'
      return render_error(['Assignment is already cancelled'], status: :unprocessable_entity)
    end

    if @shift_assignment.cancel!
      render_success(assignment_json(@shift_assignment))
    else
      render_error(@shift_assignment.errors.full_messages)
    end
  end

  # GET /api/v1/shift_assignments/by_employee
  def by_employee
    employee_id = params[:employee_id]
    return render_error(['employee_id parameter is required'], status: :bad_request) unless employee_id.present?

    assignments = ShiftAssignment.by_employee(employee_id).includes(:shift).order('shifts.date DESC')

    render_success({
      employee_id: employee_id,
      assignments: assignments.map { |a| assignment_json(a) },
      count: assignments.count
    })
  end

  # GET /api/v1/shift_assignments/by_shift
  def by_shift
    shift_id = params[:shift_id]
    return render_error(['shift_id parameter is required'], status: :bad_request) unless shift_id.present?

    assignments = ShiftAssignment.by_shift(shift_id).includes(:employee)

    render_success({
      shift_id: shift_id,
      assignments: assignments.map { |a| assignment_json(a) },
      count: assignments.count
    })
  end

  # GET /api/v1/shift_assignments/pending
  def pending
    assignments = ShiftAssignment.pending.includes(:employee, :shift).order('shifts.date ASC')

    render_success({
      assignments: assignments.map { |a| assignment_json(a) },
      count: assignments.count
    })
  end

  private

  def set_shift_assignment
    @shift_assignment = ShiftAssignment.find(params[:id])
  end

  def shift_assignment_params
    params.require(:shift_assignment).permit(:employee_id, :shift_id, :status, :notes)
  end

  def assignment_json(assignment)
    {
      id: assignment.id,
      employee: {
        id: assignment.employee.id,
        name: assignment.employee.name,
        email: assignment.employee.email,
        department: assignment.employee.department,
        position: assignment.employee.position
      },
      shift: {
        id: assignment.shift.id,
        shift_type: assignment.shift.shift_type,
        date: assignment.shift.date,
        start_time: assignment.shift.start_time,
        end_time: assignment.shift.end_time,
        status: assignment.shift.status
      },
      status: assignment.status,
      notes: assignment.notes,
      assigned_at: assignment.assigned_at,
      created_at: assignment.created_at,
      updated_at: assignment.updated_at
    }
  end
end

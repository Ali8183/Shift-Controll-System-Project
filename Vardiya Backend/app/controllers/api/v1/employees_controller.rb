class Api::V1::EmployeesController < ApplicationController
  before_action :set_employee, only: [:show, :update, :destroy]

  # GET /api/v1/employees
  def index
    employees = Employee.all

    # Filtreleme
    employees = employees.where(status: params[:status]) if params[:status].present?
    employees = employees.where(department: params[:department]) if params[:department].present?
    employees = employees.where(position: params[:position]) if params[:position].present?

    # Arama
    if params[:search].present?
      search_term = "%#{params[:search]}%"
      employees = employees.where("name ILIKE ? OR email ILIKE ? OR phone ILIKE ?", search_term, search_term, search_term)
    end

    # Pagination
    page = params[:page] || 1
    per_page = params[:per_page] || 20
    employees = employees.page(page).per(per_page)

    render_success({
      employees: employees.map { |e| employee_json(e) },
      pagination: {
        current_page: employees.current_page,
        total_pages: employees.total_pages,
        total_count: employees.total_count,
        per_page: per_page.to_i
      }
    })
  end

  # GET /api/v1/employees/:id
  def show
    render_success(employee_json(@employee))
  end

  # POST /api/v1/employees
  def create
    employee = Employee.new(employee_params)

    if employee.save
      render_success(employee_json(employee), status: :created)
    else
      render_error(employee.errors.full_messages)
    end
  end

  # PATCH/PUT /api/v1/employees/:id
  def update
    if @employee.update(employee_params)
      render_success(employee_json(@employee))
    else
      render_error(@employee.errors.full_messages)
    end
  end

  # DELETE /api/v1/employees/:id
  def destroy
    if @employee.destroy
      render_success({ message: 'Employee deleted successfully' })
    else
      render_error(@employee.errors.full_messages)
    end
  end

  # GET /api/v1/employees/search
  def search
    query = params[:q] || params[:search]
    return render_error(['Search query is required'], status: :bad_request) unless query.present?

    search_term = "%#{query}%"
    employees = Employee.where(
      "name ILIKE ? OR email ILIKE ? OR phone ILIKE ? OR department ILIKE ? OR position ILIKE ?",
      search_term, search_term, search_term, search_term, search_term
    )

    render_success({
      employees: employees.map { |e| employee_json(e) },
      count: employees.count
    })
  end

  # GET /api/v1/employees/by_department
  def by_department
    department = params[:department]
    return render_error(['Department parameter is required'], status: :bad_request) unless department.present?

    employees = Employee.where(department: department)
    render_success({
      department: department,
      employees: employees.map { |e| employee_json(e) },
      count: employees.count
    })
  end

  private

  def set_employee
    @employee = Employee.find(params[:id])
  end

  def employee_params
    params.require(:employee).permit(:name, :email, :phone, :department, :position, :status)
  end

  def employee_json(employee)
    {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      position: employee.position,
      status: employee.status,
      shifts_count: employee.shifts.count,
      created_at: employee.created_at,
      updated_at: employee.updated_at
    }
  end
end

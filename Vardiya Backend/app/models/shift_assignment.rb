class ShiftAssignment < ApplicationRecord
  belongs_to :employee
  belongs_to :shift

  validates :status, inclusion: { in: %w[pending confirmed cancelled completed] }
  validates :employee_id, uniqueness: { scope: :shift_id, message: 'is already assigned to this shift' }

  scope :confirmed, -> { where(status: 'confirmed') }
  scope :pending, -> { where(status: 'pending') }
  scope :by_employee, ->(employee_id) { where(employee_id: employee_id) }
  scope :by_shift, ->(shift_id) { where(shift_id: shift_id) }

  before_create :set_assigned_at

  def confirm!
    update(status: 'confirmed', assigned_at: Time.current)
  end

  def cancel!
    update(status: 'cancelled')
  end

  private

  def set_assigned_at
    self.assigned_at ||= Time.current
  end
end

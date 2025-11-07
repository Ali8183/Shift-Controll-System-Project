class Shift < ApplicationRecord
  has_many :shift_assignments, dependent: :destroy
  has_many :employees, through: :shift_assignments

  validates :shift_type, presence: true, inclusion: { in: %w[morning afternoon night] }
  validates :start_time, presence: true
  validates :end_time, presence: true
  validates :date, presence: true
  validates :required_employees, presence: true, numericality: { greater_than: 0 }
  validates :status, inclusion: { in: %w[scheduled in_progress completed cancelled] }

  validate :end_time_after_start_time
  validate :date_not_in_past, on: :create

  scope :upcoming, -> { where('date >= ?', Date.today) }
  scope :by_date_range, ->(start_date, end_date) { where(date: start_date..end_date) }
  scope :by_status, ->(status) { where(status: status) }
  scope :by_type, ->(type) { where(shift_type: type) }

  def assigned_employees_count
    shift_assignments.where(status: 'confirmed').count
  end

  def available_slots
    required_employees - assigned_employees_count
  end

  def fully_staffed?
    assigned_employees_count >= required_employees
  end

  private

  def end_time_after_start_time
    return unless start_time && end_time

    errors.add(:end_time, 'must be after start time') if end_time <= start_time
  end

  def date_not_in_past
    return unless date

    errors.add(:date, 'cannot be in the past') if date < Date.today
  end
end

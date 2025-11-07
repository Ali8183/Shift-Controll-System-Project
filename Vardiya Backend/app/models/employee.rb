class Employee < ApplicationRecord
  has_many :shift_assignments, dependent: :destroy
  has_many :shifts, through: :shift_assignments

  validates :name, presence: true
  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :phone, presence: true
  validates :status, inclusion: { in: %w[active inactive on_leave] }

  scope :active, -> { where(status: 'active') }
  scope :by_department, ->(dept) { where(department: dept) }

  def active?
    status == 'active'
  end
end

class CreateShifts < ActiveRecord::Migration[8.1]
  def change
    create_table :shifts do |t|
      t.string :shift_type
      t.datetime :start_time
      t.datetime :end_time
      t.date :date
      t.integer :required_employees
      t.string :status
      t.text :description

      t.timestamps
    end
  end
end

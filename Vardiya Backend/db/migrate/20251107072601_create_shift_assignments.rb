class CreateShiftAssignments < ActiveRecord::Migration[8.1]
  def change
    create_table :shift_assignments do |t|
      t.references :employee, null: false, foreign_key: true
      t.references :shift, null: false, foreign_key: true
      t.string :status
      t.text :notes
      t.datetime :assigned_at

      t.timestamps
    end
  end
end

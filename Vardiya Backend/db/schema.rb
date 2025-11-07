# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2025_11_07_072601) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "employees", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "department"
    t.string "email"
    t.string "name"
    t.string "phone"
    t.string "position"
    t.string "status"
    t.datetime "updated_at", null: false
  end

  create_table "shift_assignments", force: :cascade do |t|
    t.datetime "assigned_at"
    t.datetime "created_at", null: false
    t.bigint "employee_id", null: false
    t.text "notes"
    t.bigint "shift_id", null: false
    t.string "status"
    t.datetime "updated_at", null: false
    t.index ["employee_id"], name: "index_shift_assignments_on_employee_id"
    t.index ["shift_id"], name: "index_shift_assignments_on_shift_id"
  end

  create_table "shifts", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.date "date"
    t.text "description"
    t.datetime "end_time"
    t.integer "required_employees"
    t.string "shift_type"
    t.datetime "start_time"
    t.string "status"
    t.datetime "updated_at", null: false
  end

  add_foreign_key "shift_assignments", "employees"
  add_foreign_key "shift_assignments", "shifts"
end

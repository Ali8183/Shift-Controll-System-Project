# Örnek çalışanlar oluştur
departments = ['IT', 'İnsan Kaynakları', 'Satış', 'Muhasebe', 'Üretim']
positions = ['Developer', 'Manager', 'Analyst', 'Specialist', 'Coordinator']

employees = [
  { name: 'Ahmet Yılmaz', email: 'ahmet@example.com', phone: '05551234567', department: 'IT', position: 'Developer', status: 'active' },
  { name: 'Ayşe Demir', email: 'ayse@example.com', phone: '05551234568', department: 'IT', position: 'Developer', status: 'active' },
  { name: 'Mehmet Kaya', email: 'mehmet@example.com', phone: '05551234569', department: 'Satış', position: 'Manager', status: 'active' },
  { name: 'Fatma Şahin', email: 'fatma@example.com', phone: '05551234570', department: 'İnsan Kaynakları', position: 'Specialist', status: 'active' },
  { name: 'Ali Çelik', email: 'ali@example.com', phone: '05551234571', department: 'Muhasebe', position: 'Analyst', status: 'active' },
  { name: 'Zeynep Arslan', email: 'zeynep@example.com', phone: '05551234572', department: 'Üretim', position: 'Coordinator', status: 'active' },
  { name: 'Can Özdemir', email: 'can@example.com', phone: '05551234573', department: 'IT', position: 'Developer', status: 'active' },
  { name: 'Elif Yıldız', email: 'elif@example.com', phone: '05551234574', department: 'Satış', position: 'Specialist', status: 'active' }
]

employees.each do |emp_data|
  Employee.find_or_create_by!(email: emp_data[:email]) do |employee|
    employee.name = emp_data[:name]
    employee.phone = emp_data[:phone]
    employee.department = emp_data[:department]
    employee.position = emp_data[:position]
    employee.status = emp_data[:status]
  end
end

puts "✅ #{Employee.count} çalışan oluşturuldu"

# Örnek vardiyalar oluştur
shift_types = ['morning', 'afternoon', 'night']
statuses = ['scheduled', 'scheduled', 'scheduled', 'in_progress', 'completed']

# Bugünden itibaren 7 gün için vardiyalar oluştur
(0..6).each do |day_offset|
  date = Date.today + day_offset.days
  
  shift_types.each_with_index do |shift_type, index|
    start_hour = case shift_type
                 when 'morning'
                   8
                 when 'afternoon'
                   14
                 when 'night'
                   22
                 end
    
    start_time = DateTime.new(date.year, date.month, date.day, start_hour, 0, 0)
    end_time = start_time + 8.hours
    
    shift = Shift.find_or_create_by!(
      date: date,
      shift_type: shift_type,
      start_time: start_time
    ) do |s|
      s.end_time = end_time
      s.required_employees = rand(3..6)
      s.status = statuses.sample
      s.description = "#{shift_type.capitalize} vardiyası - #{date.strftime('%d.%m.%Y')}"
    end
  end
end

puts "✅ #{Shift.count} vardiya oluşturuldu"

# Örnek vardiya atamaları oluştur
active_employees = Employee.active.limit(5)
upcoming_shifts = Shift.upcoming.limit(10)

active_employees.each do |employee|
  upcoming_shifts.sample(rand(2..4)).each do |shift|
    next if shift.fully_staffed?
    
    ShiftAssignment.find_or_create_by!(
      employee: employee,
      shift: shift
    ) do |assignment|
      assignment.status = ['pending', 'confirmed'].sample
      assignment.notes = "#{employee.name} için otomatik atama"
    end
  end
end

puts "✅ #{ShiftAssignment.count} vardiya ataması oluşturuldu"

puts "\n🎉 Seed verileri başarıyla yüklendi!"

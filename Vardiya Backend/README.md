# Vardiya Yönetim Sistemi - Backend API

Ruby on Rails ile geliştirilmiş kapsamlı vardiya yönetim sistemi backend API'si.

## Özellikler

- ✅ Çalışan (Employee) yönetimi
- ✅ Vardiya (Shift) yönetimi
- ✅ Vardiya atama (Shift Assignment) sistemi
- ✅ Filtreleme ve arama özellikleri
- ✅ Pagination desteği
- ✅ İstatistikler ve raporlama
- ✅ RESTful API yapısı
- ✅ CORS desteği

## Kurulum

### Gereksinimler

- Ruby 3.4+
- PostgreSQL
- Bundler

### Adımlar

1. Gem'leri yükleyin:
```bash
bundle install
```

2. Veritabanını oluşturun ve migrate edin:
```bash
rails db:create
rails db:migrate
```

3. (Opsiyonel) Örnek verileri yükleyin:
```bash
rails db:seed
```

4. Sunucuyu başlatın:
```bash
rails server
```

API `http://localhost:3000` adresinde çalışacaktır.

## API Endpointleri

### Çalışanlar (Employees)

#### Tüm çalışanları listele
```
GET /api/v1/employees
```

**Query Parametreleri:**
- `status` - Durum filtresi (active, inactive, on_leave)
- `department` - Departman filtresi
- `position` - Pozisyon filtresi
- `search` - Arama terimi (isim, email, telefon)
- `page` - Sayfa numarası (varsayılan: 1)
- `per_page` - Sayfa başına kayıt (varsayılan: 20)

**Örnek:**
```
GET /api/v1/employees?status=active&department=IT&page=1&per_page=10
```

#### Çalışan detayı
```
GET /api/v1/employees/:id
```

#### Yeni çalışan oluştur
```
POST /api/v1/employees
```

**Body:**
```json
{
  "employee": {
    "name": "Ahmet Yılmaz",
    "email": "ahmet@example.com",
    "phone": "05551234567",
    "department": "IT",
    "position": "Developer",
    "status": "active"
  }
}
```

#### Çalışan güncelle
```
PATCH /api/v1/employees/:id
PUT /api/v1/employees/:id
```

#### Çalışan sil
```
DELETE /api/v1/employees/:id
```

#### Çalışan ara
```
GET /api/v1/employees/search?q=ahmet
```

#### Departmana göre çalışanlar
```
GET /api/v1/employees/by_department?department=IT
```

---

### Vardiyalar (Shifts)

#### Tüm vardiyaları listele
```
GET /api/v1/shifts
```

**Query Parametreleri:**
- `status` - Durum filtresi (scheduled, in_progress, completed, cancelled)
- `shift_type` - Vardiya tipi (morning, afternoon, night)
- `date` - Tarih filtresi (YYYY-MM-DD)
- `start_date` - Başlangıç tarihi
- `end_date` - Bitiş tarihi
- `order_by` - Sıralama alanı (varsayılan: date)
- `order_direction` - Sıralama yönü (asc, desc)
- `page` - Sayfa numarası
- `per_page` - Sayfa başına kayıt

#### Vardiya detayı
```
GET /api/v1/shifts/:id
```

#### Yeni vardiya oluştur
```
POST /api/v1/shifts
```

**Body:**
```json
{
  "shift": {
    "shift_type": "morning",
    "start_time": "2024-01-15T08:00:00",
    "end_time": "2024-01-15T16:00:00",
    "date": "2024-01-15",
    "required_employees": 5,
    "status": "scheduled",
    "description": "Sabah vardiyası"
  }
}
```

#### Vardiya güncelle
```
PATCH /api/v1/shifts/:id
PUT /api/v1/shifts/:id
```

#### Vardiya sil
```
DELETE /api/v1/shifts/:id
```

#### Yaklaşan vardiyalar
```
GET /api/v1/shifts/upcoming?days=30
```

#### Tarih aralığına göre vardiyalar
```
GET /api/v1/shifts/by_date_range?start_date=2024-01-01&end_date=2024-01-31
```

#### Duruma göre vardiyalar
```
GET /api/v1/shifts/by_status?status=scheduled
```

#### Tipe göre vardiyalar
```
GET /api/v1/shifts/by_type?shift_type=morning
```

#### İstatistikler
```
GET /api/v1/shifts/statistics?start_date=2024-01-01&end_date=2024-01-31
```

**Yanıt:**
```json
{
  "data": {
    "total_shifts": 50,
    "by_status": {
      "scheduled": 30,
      "completed": 20
    },
    "by_type": {
      "morning": 20,
      "afternoon": 15,
      "night": 15
    },
    "fully_staffed": 45,
    "understaffed": 5,
    "total_required_employees": 250,
    "total_assigned_employees": 245,
    "average_staffing_rate": 98.0
  }
}
```

#### Vardiya atamaları
```
GET /api/v1/shifts/:id/assignments
```

#### Vardiyaya uygun çalışanlar
```
GET /api/v1/shifts/:id/available_employees
```

---

### Vardiya Atamaları (Shift Assignments)

#### Tüm atamaları listele
```
GET /api/v1/shift_assignments
```

**Query Parametreleri:**
- `status` - Durum filtresi (pending, confirmed, cancelled, completed)
- `employee_id` - Çalışan ID'si
- `shift_id` - Vardiya ID'si
- `start_date` - Başlangıç tarihi
- `end_date` - Bitiş tarihi
- `order_by` - Sıralama alanı
- `order_direction` - Sıralama yönü
- `page` - Sayfa numarası
- `per_page` - Sayfa başına kayıt

#### Atama detayı
```
GET /api/v1/shift_assignments/:id
```

#### Yeni atama oluştur
```
POST /api/v1/shift_assignments
```

**Body:**
```json
{
  "shift_assignment": {
    "employee_id": 1,
    "shift_id": 1,
    "status": "pending",
    "notes": "İlk atama"
  }
}
```

#### Atama güncelle
```
PATCH /api/v1/shift_assignments/:id
PUT /api/v1/shift_assignments/:id
```

#### Atama sil
```
DELETE /api/v1/shift_assignments/:id
```

#### Atamayı onayla
```
POST /api/v1/shift_assignments/:id/confirm
```

#### Atamayı iptal et
```
POST /api/v1/shift_assignments/:id/cancel
```

#### Çalışana göre atamalar
```
GET /api/v1/shift_assignments/by_employee?employee_id=1
```

#### Vardiyaya göre atamalar
```
GET /api/v1/shift_assignments/by_shift?shift_id=1
```

#### Bekleyen atamalar
```
GET /api/v1/shift_assignments/pending
```

---

## Yanıt Formatı

### Başarılı Yanıt
```json
{
  "data": {
    // Yanıt verisi
  }
}
```

### Hata Yanıtı
```json
{
  "errors": [
    "Hata mesajı 1",
    "Hata mesajı 2"
  ]
}
```

### Pagination Yanıtı
```json
{
  "data": {
    "employees": [...],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_count": 100,
      "per_page": 20
    }
  }
}
```

## HTTP Durum Kodları

- `200 OK` - Başarılı istek
- `201 Created` - Kayıt başarıyla oluşturuldu
- `400 Bad Request` - Geçersiz istek
- `404 Not Found` - Kayıt bulunamadı
- `422 Unprocessable Entity` - Validasyon hatası
- `500 Internal Server Error` - Sunucu hatası

## Veritabanı Modelleri

### Employee (Çalışan)
- `name` (string) - İsim
- `email` (string) - Email (unique)
- `phone` (string) - Telefon
- `department` (string) - Departman
- `position` (string) - Pozisyon
- `status` (string) - Durum (active, inactive, on_leave)

### Shift (Vardiya)
- `shift_type` (string) - Vardiya tipi (morning, afternoon, night)
- `start_time` (datetime) - Başlangıç zamanı
- `end_time` (datetime) - Bitiş zamanı
- `date` (date) - Tarih
- `required_employees` (integer) - Gerekli çalışan sayısı
- `status` (string) - Durum (scheduled, in_progress, completed, cancelled)
- `description` (text) - Açıklama

### ShiftAssignment (Vardiya Ataması)
- `employee_id` (integer) - Çalışan ID (foreign key)
- `shift_id` (integer) - Vardiya ID (foreign key)
- `status` (string) - Durum (pending, confirmed, cancelled, completed)
- `notes` (text) - Notlar
- `assigned_at` (datetime) - Atama zamanı

## Validasyonlar

### Employee
- `name` - Zorunlu
- `email` - Zorunlu, unique, geçerli email formatı
- `phone` - Zorunlu
- `status` - Sadece: active, inactive, on_leave

### Shift
- `shift_type` - Zorunlu, sadece: morning, afternoon, night
- `start_time` - Zorunlu
- `end_time` - Zorunlu, start_time'dan sonra olmalı
- `date` - Zorunlu, geçmiş tarih olamaz
- `required_employees` - Zorunlu, 0'dan büyük olmalı
- `status` - Sadece: scheduled, in_progress, completed, cancelled

### ShiftAssignment
- `employee_id` - Zorunlu
- `shift_id` - Zorunlu
- `status` - Sadece: pending, confirmed, cancelled, completed
- Aynı çalışan aynı vardiyaya iki kez atanamaz

## Geliştirme

### Test Çalıştırma
```bash
rails test
```

### Konsol
```bash
rails console
```

### Veritabanı Resetleme
```bash
rails db:reset
```

## Lisans

Bu proje özel kullanım içindir.

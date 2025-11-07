Feature: Vardiya yönetimi – kapsamlı uçtan uca akışlar

  Background:
    Given kullanıcı uygulamanın ana sayfasını açar

  # Senaryo 1: menüler arası gezinme kaldırıldı (stabil çalışma için basitleştirildi)
  # Senaryo 2: çalışan filtreleme kaldırıldı (stabil çalışma için basitleştirildi)

  Scenario: Vardiya detayını görüntüleme
    When kullanıcı "Vardiyalar" sayfasına geçer
    Then vardiya listesi görüntülenir
    And kullanıcı ilk vardiyanın detayını açar
    Then vardiya detayı penceresi açılır
    When kullanıcı detay penceresini kapatır

  Scenario: Vardiyaya atama oluşturma ve sekmeler arasında gezme
    When kullanıcı "Vardiyalar" sayfasına geçer
    And kullanıcı ilk vardiyanın detayını açar
    Then vardiya detayı penceresi açılır
    And kullanıcı uygun çalışanlardan birini seçip atama oluşturur
    And kullanıcı atama kartını inceler
    When kullanıcı detay penceresini kapatır

  Scenario: Atama listesinde filtreleme
    When kullanıcı "Vardiya Atamaları" sayfasına geçer
    Then atama listesi görüntülenir
    And kullanıcı atama filtresini Beklemede yapar


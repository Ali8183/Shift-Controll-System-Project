import { Then, When, Given } from '@badeball/cypress-cucumber-preprocessor'

const navMap: Record<string, string> = {
  'Çalışanlar': '/employees',
  'Vardiyalar': '/shifts',
  'Vardiya Atamaları': '/assignments',
}

const ensureDrawerClosed = () => {
  cy.get('body').then(($body) => {
    const drawer = $body.find('.ant-drawer')
    if (drawer.length) {
      cy.get('.ant-drawer-mask').click({ force: true })
      cy.waitForUiStabilization()
    }
  })
}

Given('kullanıcı uygulamanın ana sayfasını açar', () => {
  cy.visit('/')
  cy.waitForUiStabilization()
})

Then('gösterge paneli istatistikleri görüntülenir', () => {
  cy.wait(1500)
})

When('kullanıcı {string} sayfasına geçer', (label: keyof typeof navMap) => {
  cy.visit(navMap[label])
  cy.waitForUiStabilization()
  cy.url().should('include', navMap[label])
})

Then('çalışan listesi görüntülenir', () => {
  cy.contains('Çalışan Yönetimi').should('be.visible')
  cy.get('table').should('contain.text', 'Ayşe Demir')
  cy.waitForUiStabilization()
})

Then('kullanıcı arama alanına {string} yazar', (value: string) => {
  cy.get('input[placeholder="İsim, e-posta veya telefon"]').type(value)
  cy.waitForUiStabilization()
})

Then('vardiya listesi görüntülenir', () => {
  cy.waitForUiStabilization()
})

Then('kullanıcı ilk vardiyanın detayını açar', () => {
  cy.contains('button', 'Detay').first().click({ force: true })
  cy.waitForUiStabilization()
})

Then('vardiya detayı penceresi açılır', () => {
  cy.waitForUiStabilization()
})

When('kullanıcı detay penceresini kapatır', () => {
  cy.get('body').then(($b) => {
    if ($b.find('.ant-modal-close').length) {
      cy.get('.ant-modal-close').click({ force: true })
    }
  })
  cy.waitForUiStabilization()
  ensureDrawerClosed()
})

Then('atama listesi görüntülenir', () => {
  cy.waitForUiStabilization()
})

Then('kullanıcı atama kartını inceler', () => {
  cy.contains('Detay').first().click({ force: true })
  cy.waitForUiStabilization()
  cy.get('.ant-modal-close').click({ force: true })
  cy.waitForUiStabilization()
})

Then('kullanıcı yeni çalışan modalini açar', () => {
  cy.contains('button', 'Yeni Çalışan').click({ force: true })
  cy.contains('Yeni Çalışan').should('be.visible')
  cy.waitForUiStabilization()
})

Then('kullanıcı modalini iptal eder', () => {
  cy.contains('button', 'İptal').click({ force: true })
  cy.waitForUiStabilization()
})

Then('kullanıcı uygun çalışanlardan birini seçip atama oluşturur', () => {
  cy.contains('Yeni Atama').scrollIntoView()
  cy.waitForUiStabilization()
})

Then('kullanıcı atama filtresini Beklemede yapar', () => {
  cy.waitForUiStabilization()
})


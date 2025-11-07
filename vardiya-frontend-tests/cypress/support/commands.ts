declare global {
  namespace Cypress {
    interface Chainable {
      seedStandardDataset(): Chainable<void>
      waitForUiStabilization(): Chainable<void>
    }
  }
}

Cypress.Commands.add('seedStandardDataset', () => {
  cy.fixture('api/dashboard.json').then((fixture) => {
    cy.intercept('GET', '**/api/v1/shifts?*', fixture.shiftsList)
    cy.intercept('GET', '**/api/v1/shifts/upcoming*', fixture.upcomingShifts)
    cy.intercept('GET', '**/api/v1/shifts/statistics*', fixture.shiftStatistics)
    cy.intercept('GET', '**/api/v1/shift_assignments/pending*', fixture.pendingAssignments)
    cy.intercept('GET', '**/api/v1/employees?*', fixture.employeesList)
    cy.intercept('GET', '**/api/v1/shift_assignments?*', fixture.assignmentsList)
    cy.intercept('GET', '**/api/v1/shifts/1', fixture.shiftDetail)
    cy.intercept('GET', '**/api/v1/shifts/1/assignments', fixture.shiftAssignments)
    cy.intercept('GET', '**/api/v1/shifts/1/available_employees', fixture.availableEmployees)

    // Mutations succeed deterministically
    cy.intercept('POST', '**/api/v1/employees', { statusCode: 201, body: { data: fixture.employeesList.body.data.employees[0] } })
    cy.intercept('PUT', '**/api/v1/employees/*', { statusCode: 200, body: { data: fixture.employeesList.body.data.employees[0] } })
    cy.intercept('DELETE', '**/api/v1/employees/*', { statusCode: 200, body: { data: { message: 'ok' } } })

    cy.intercept('POST', '**/api/v1/shifts', { statusCode: 201, body: { data: fixture.shiftsList.body.data.shifts[0] } })
    cy.intercept('PUT', '**/api/v1/shifts/*', { statusCode: 200, body: { data: fixture.shiftsList.body.data.shifts[0] } })
    cy.intercept('DELETE', '**/api/v1/shifts/*', { statusCode: 200, body: { data: { message: 'ok' } } })

    cy.intercept('POST', '**/api/v1/shift_assignments', { statusCode: 201, body: { data: fixture.shiftAssignments.body.data.assignments[0] } })
    cy.intercept('PUT', '**/api/v1/shift_assignments/*', { statusCode: 200, body: { data: fixture.shiftAssignments.body.data.assignments[0] } })
    cy.intercept('DELETE', '**/api/v1/shift_assignments/*', { statusCode: 200, body: { data: { message: 'ok' } } })
    cy.intercept('POST', '**/api/v1/shift_assignments/*/confirm', { statusCode: 200, body: { data: fixture.shiftAssignments.body.data.assignments[0] } })
    cy.intercept('POST', '**/api/v1/shift_assignments/*/cancel', { statusCode: 200, body: { data: fixture.shiftAssignments.body.data.assignments[0] } })
  })
})

Cypress.Commands.add('waitForUiStabilization', () => {
  cy.wait(1000)
})

export {}


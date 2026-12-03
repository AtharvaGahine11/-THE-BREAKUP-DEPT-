describe('TC-06: End-to-End Exit Interview Workflow', () => {
  const apiUrl = Cypress.env('apiUrl') || 'http://localhost:5000/api/v1';

  before(() => {
    cy.request({
      method: 'POST',
      url: `${apiUrl}/__test__/reset`,
      failOnStatusCode: false,
    });
  });

  it('completes a quick guest exit interview from landing page to persisted report', () => {
    // Step 1: Visit landing page and click hero-cta-start
    cy.visit('/');
    cy.get('[data-testid="hero-cta-start"]').click();

    // Step 2: Start quick mode and verify /interview/:24-hex-id URL
    cy.get('[data-testid="interview-start-mode-quick"]').click();
    cy.url().should('match', /\/interview\/[a-f0-9]{24}$/);

    // Step 3: Answer all 15 questions with option A, clicking btn-next except on last
    for (let i = 0; i < 15; i += 1) {
      cy.get('[data-testid="question-counter"]').should('have.text', `${i + 1} of 15`);
      cy.get('[data-testid="question-prompt"]').should('be.visible');
      cy.get('[data-testid="answer-option-A"]').click();
      if (i < 14) {
        cy.get('[data-testid="btn-next"]').click();
      }
    }

    // Step 4: Submit -> URL includes /evaluating
    cy.get('[data-testid="btn-submit"]').should('not.be.disabled').click();
    cy.url().should('include', '/evaluating');

    // Step 5: Report renders within 15 seconds with valid BD-XXXX-YYYY code and classification
    cy.get('[data-testid="report-id"]', { timeout: 15000 })
      .should('be.visible')
      .invoke('text')
      .then((rawCode) => {
        const reportCode = rawCode.trim();
        expect(reportCode).to.match(/^BD-[A-Z0-9]{4}-\d{4}$/);

        cy.get('[data-testid="classification-label"]')
          .should('be.visible')
          .invoke('text')
          .should('not.be.empty');

        // Step 6: Read displayed scores and verify persisted backend report via GET /reports/:reportCode
        const displayed = {};
        const dims = ['communication', 'loyalty', 'effort', 'drama', 'commitment', 'overall'];

        cy.wrap(dims)
          .each((dim) => {
            cy.get(`[data-testid="score-${dim}"]`)
              .invoke('attr', 'data-value')
              .then((val) => {
                displayed[dim] = Number(val);
              });
          })
          .then(() => {
            cy.window().then((win) => {
              const guestToken = win.sessionStorage.getItem('bd_guest_token');
              expect(guestToken).to.be.a('string').and.not.be.empty;

              cy.request({
                method: 'GET',
                url: `${apiUrl}/reports/${reportCode}`,
                headers: {
                  'X-Guest-Token': guestToken,
                },
              }).then((resp) => {
                expect(resp.status).to.eq(200);
                const persisted = resp.body.data.report;
                expect(persisted.classification.code).to.be.a('string').and.not.be.empty;
                dims.forEach((dim) => {
                  expect(persisted.scores[dim]).to.eq(displayed[dim]);
                });
              });
            });
          });
      });
  });
});

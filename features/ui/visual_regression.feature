# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Visual Regression Testing
#
#  FIRST RUN:  No baselines exist → screenshots are SAVED as baselines.
#  LATER RUNS: Screenshots are COMPARED to baselines; pixel diff > threshold fails.
#
#  Baselines live in: visual-baselines/
#  Diff images saved to: reports/visual-diffs/
# ─────────────────────────────────────────────────────────────────────────────

@ui @visual
Feature: Visual Regression

  @smoke
  Scenario: Home page matches visual baseline
    Given I am on the home page
    When I take a visual snapshot named "home-page"
    Then the snapshot should match the baseline within 0.1 percent difference

  @regression
  Scenario: Products page matches visual baseline
    Given I am on the products page
    When I take a visual snapshot named "products-page"
    Then the snapshot should match the baseline within 0.1 percent difference

  @regression
  Scenario: Login page matches visual baseline
    Given I am on the login page
    When I take a visual snapshot named "login-page"
    Then the snapshot should match the baseline within 0.1 percent difference

  @regression
  Scenario: Contact Us page matches visual baseline
    Given I am on the contact us page
    When I take a visual snapshot named "contact-page"
    Then the snapshot should match the baseline within 0.1 percent difference

  @regression
  Scenario: Product detail page matches visual baseline
    Given I am on the products page
    When I click view product for the first product
    And I take a visual snapshot named "product-detail-page"
    Then the snapshot should match the baseline within 0.2 percent difference

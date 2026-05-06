# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Accessibility (a11y) Testing using axe-core
#  Each scenario runs an automated WCAG audit on a key page and asserts
#  zero critical / serious violations.
# ─────────────────────────────────────────────────────────────────────────────

@ui @a11y
Feature: Accessibility Testing

  @smoke
  Scenario: Home page has no critical accessibility violations
    Given I am on the home page
    When I run an accessibility audit on the page
    Then there should be no critical accessibility violations
    And there should be no serious accessibility violations

  @regression
  Scenario: Login page has no critical accessibility violations
    Given I am on the login page
    When I run an accessibility audit on the page
    Then there should be no critical accessibility violations

  @regression
  Scenario: Products page has no critical accessibility violations
    Given I am on the products page
    When I run an accessibility audit on the page
    Then there should be no critical accessibility violations

  @regression
  Scenario: Contact Us page has no critical accessibility violations
    Given I am on the contact us page
    When I run an accessibility audit on the page
    Then there should be no critical accessibility violations

  @regression
  Scenario: Product detail page has no critical accessibility violations
    Given I am on the products page
    When I click view product for the first product
    And I run an accessibility audit on the page
    Then there should be no critical accessibility violations

  @regression
  Scenario: Accessibility audit report is attached to test results
    Given I am on the home page
    When I run a full accessibility audit on the page
    Then the full accessibility report should be attached to the test

# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Mobile & Responsive Testing
#  Runs key journeys at mobile/tablet viewport sizes using Playwright device emulation.
# ─────────────────────────────────────────────────────────────────────────────

@ui @mobile
Feature: Mobile and Responsive Testing

  @smoke
  Scenario: Home page renders correctly on iPhone 12
    Given I am using a "iPhone 12" device emulation
    And I am on the home page
    Then the page title should contain "Automation Exercise"
    And the home page should be responsive on mobile

  @regression
  Scenario: Navigation is usable on mobile
    Given I am using a "iPhone 12" device emulation
    And I am on the home page
    Then the mobile navigation should be accessible

  @regression
  Scenario: Products page renders on iPad
    Given I am using a "iPad" device emulation
    And I am on the products page
    Then the "All Products" heading should be visible
    And at least one product card should be displayed

  @regression
  Scenario: Login form is usable on mobile
    Given I am using a "iPhone 12" device emulation
    And I am on the login page
    Then the login form should be visible on mobile

  @regression
  Scenario: Add to cart works on mobile viewport
    Given I am using a "iPhone 12" device emulation
    And I am on the home page
    When I add the first product to the cart
    Then the cart modal should appear

  @regression
  Scenario: Home page renders correctly on Pixel 5
    Given I am using a "Pixel 5" device emulation
    And I am on the home page
    Then the page title should contain "Automation Exercise"
    And the home page should be responsive on mobile

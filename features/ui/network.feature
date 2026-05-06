# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Network Interception, Mocking & Response Capture
#  Uses Playwright's route interception to test edge cases the live API
#  cannot produce on demand (empty lists, server errors, slow responses).
# ─────────────────────────────────────────────────────────────────────────────

@ui @network
Feature: Network Interception and Mocking

  @regression
  Scenario: UI handles empty product list gracefully
    Given I am on the home page
    When I mock the products API to return an empty list
    And I navigate to the products page
    Then the products page should not crash
    And no product cards should be displayed

  @regression
  Scenario: UI handles API server error gracefully
    Given I am on the home page
    When I mock the products API to return a 500 server error
    And I navigate to the products page
    Then the products page should not crash

  @regression
  Scenario: Capture real API response when products page loads
    Given I am on the home page
    When I intercept the products API response
    And I navigate to the products page
    Then the captured API response should contain products

  @regression
  Scenario: UI search sends correct network request
    Given I am on the products page
    When I monitor outgoing network requests
    And I search for product "Top"
    Then a network request to the search API should have been made

  @regression
  Scenario: Block all images and verify page still renders text content
    Given I am on the home page
    When I block all image requests
    And I navigate to the products page
    Then product names should still be visible without images

  @regression
  Scenario: Simulate slow network and verify timeout handling
    Given I am on the home page
    When I simulate a slow network response for the products API
    And I navigate to the products page with extended timeout
    Then the page should eventually load or show an appropriate message

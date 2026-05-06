# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Performance Testing (Web Vitals via Playwright + CDP)
#  Measures LCP, FID, CLS, TTFB, DOM load time for key pages.
# ─────────────────────────────────────────────────────────────────────────────

@ui @performance
Feature: Page Performance Metrics

  @smoke
  Scenario: Home page loads within acceptable time
    Given I am on the home page
    When I collect performance metrics for the current page
    Then the Time to First Byte should be under 3000 ms
    And the DOM Content Loaded time should be under 5000 ms
    And the Full Page Load time should be under 8000 ms

  @regression
  Scenario: Products page loads within acceptable time
    Given I am on the products page
    When I collect performance metrics for the current page
    Then the DOM Content Loaded time should be under 5000 ms
    And the Full Page Load time should be under 8000 ms

  @regression
  Scenario: Home page network requests are within acceptable count
    Given I am on the home page
    When I count all network requests on the page
    Then the total number of network requests should be under 100

  @regression
  Scenario: API response times are within SLA
    Given I have an API context
    When I measure the response time for GET "/productsList"
    Then the API response time should be under 5000 ms
    When I measure the response time for GET "/brandsList"
    Then the API response time should be under 5000 ms

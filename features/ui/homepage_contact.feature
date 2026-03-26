# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Home Page, Contact Us, Subscription, Scroll
# ─────────────────────────────────────────────────────────────────────────────
@ui @home
Feature: Home Page Functionality

  @smoke
  Scenario: Home page loads successfully
    Given I am on the home page
    Then the page title should contain "Automation Exercise"
    And the slider section should be visible
    And the featured products section should be visible
    And the categories panel should be visible
    And the brands panel should be visible

  @regression
  Scenario: Newsletter subscription with valid email
    Given I am on the home page
    When I scroll to the subscription section
    And I subscribe with email "autotest_<timestamp>@mail.com"
    Then I should see the subscription success message

  @regression
  Scenario: Scroll to top functionality
    Given I am on the home page
    When I scroll to the bottom of the page
    And I click the scroll to top button
    Then the page should scroll to the top

  @regression
  Scenario: All navigation links are present and clickable
    Given I am on the home page
    Then the "Home" nav link should be visible
    And the "Products" nav link should be visible
    And the "Cart" nav link should be visible
    And the "Signup / Login" nav link should be visible
    And the "Test Cases" nav link should be visible
    And the "API Testing" nav link should be visible
    And the "Contact us" nav link should be visible
# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Contact Us Form
# ─────────────────────────────────────────────────────────────────────────────

  @ui @contact @smoke
  Scenario: Successfully submit contact us form
    Given I am on the contact us page
    Then the "Get In Touch" header should be visible
    When I fill in the contact form with name "Auto Tester" email "auto@test.com" subject "Test Query" and message "This is a test message from Playwright."
    And I submit the contact form
    Then I should see the contact success message

  @regression
  Scenario: Upload a file via the contact form
    Given I am on the contact us page
    When I fill in the contact form with name "File Uploader" email "file@test.com" subject "File Upload Test" and message "Attaching a test file."
    And I upload a test file
    And I submit the contact form
    Then I should see the contact success message

  @regression
  Scenario: Return to home from contact us page
    Given I am on the contact us page
    When I fill in the contact form with name "Auto Tester" email "auto@test.com" subject "Test" and message "Test message"
    And I submit the contact form
    Then I should see the contact success message
    When I click the home button on contact page
    Then I should be on the home page
# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Test Cases Page
# ─────────────────────────────────────────────────────────────────────────────

  @ui @testcases @smoke
  Scenario: Test cases page is accessible and has content
    Given I am on the home page
    When I click on the Test Cases link in the navigation
    Then I should be on the test cases page
    And the page should list test cases

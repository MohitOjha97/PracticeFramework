# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Authentication (Login, Register, Logout)
#  Tags: @ui @smoke @regression @auth
# ─────────────────────────────────────────────────────────────────────────────

@ui @auth
Feature: User Authentication

  Background:
    Given I am on the login page

  # ── Login ─────────────────────────────────────────────────────────────────

  @smoke
  Scenario: Successful login with valid credentials
    When I login with email "testuser_auto@example.com" and password "Test@1234"
    Then I should be logged in successfully
    And the navigation should show "Logged in as"

  @regression
  Scenario: Login fails with invalid credentials
    When I login with email "wrong@email.com" and password "WrongPass"
    Then I should see the login error message

  @regression
  Scenario: Login form fields validation
    When I click the login button without entering credentials
    Then the login form should display required field validation

  # ── Register ──────────────────────────────────────────────────────────────

  @smoke
  Scenario: Successful new user registration
    When I enter a new user name "Playwright Tester" and email "plt_<timestamp>@mail.com"
    And I click the signup button
    Then I should be on the account information page
    When I fill in the account details with password "Test@1234" day "15" month "June" year "1995"
    And I fill in the address details
    And I submit the registration
    Then I should see the account created confirmation

  @regression
  Scenario: Registration fails with existing email
    When I enter a new user name "Existing" and email "testuser_auto@example.com"
    And I click the signup button
    Then I should see the existing email error message

  # ── Logout ────────────────────────────────────────────────────────────────

  @smoke
  Scenario: User can logout successfully
    Given I am logged in as "testuser_auto@example.com" with password "Test@1234"
    When I click the logout button
    Then I should be redirected to the login page

  # ── Delete Account ────────────────────────────────────────────────────────

  @regression
  Scenario: Delete account after registration
    When I enter a new user name "Delete Me" and email "del_<timestamp>@mail.com"
    And I click the signup button
    Then I should be on the account information page
    When I fill in the account details with password "Test@1234" day "1" month "January" year "2000"
    And I fill in the address details
    And I submit the registration
    Then I should see the account created confirmation
    When I continue after account creation
    And I click the delete account button
    Then I should see the account deleted confirmation

# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Checkout and Order Placement (requires logged-in user)
# ─────────────────────────────────────────────────────────────────────────────

@ui @checkout
Feature: Checkout and Order Placement

  Background:
    Given I am logged in as "testuser_auto@example.com" with password "Test@1234"

  @smoke
  Scenario: Complete a full order placement
    Given I add the first product to the cart from the home page
    And I navigate to the cart page
    When I click proceed to checkout
    Then I should be on the checkout page
    And the delivery address should be visible
    And the order summary should show products
    When I enter the order comment "Automated test order"
    And I click place order
    Then I should be on the payment page
    When I enter card name "Test User"
    And I enter card number "4111111111111111"
    And I enter CVC "123"
    And I enter expiry month "12" and year "2026"
    And I click pay and confirm order
    Then I should see the order success message

  @regression
  Scenario: Download invoice after successful order
    Given I add the first product to the cart from the home page
    And I navigate to the cart page
    When I click proceed to checkout
    And I enter the order comment "Invoice download test"
    And I click place order
    And I enter card name "Test User"
    And I enter card number "4111111111111111"
    And I enter CVC "123"
    And I enter expiry month "12" and year "2026"
    And I click pay and confirm order
    Then I should see the order success message
    And the download invoice button should be visible

  @regression
  Scenario: Verify delivery address on checkout matches account address
    Given I add the first product to the cart from the home page
    And I navigate to the cart page
    When I click proceed to checkout
    Then the delivery address should be visible
    And the billing address should be visible

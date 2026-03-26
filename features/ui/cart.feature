# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Shopping Cart
# ─────────────────────────────────────────────────────────────────────────────

@ui @cart
Feature: Shopping Cart

  # ── Add to Cart ───────────────────────────────────────────────────────────

  @smoke
  Scenario: Add a product to the cart from the home page
    Given I am on the home page
    When I add the first product to the cart
    And I click "Continue Shopping"
    Then the cart icon should show items

  @smoke
  Scenario: Add multiple products to the cart
    Given I am on the products page
    When I add the product at index 0 to the cart
    And I continue shopping
    And I add the product at index 1 to the cart
    And I view the cart
    Then the cart should contain 2 products

  @regression
  Scenario: Cart persists products after navigation
    Given I am on the home page
    When I add the first product to the cart
    And I continue shopping
    And I navigate to the products page
    And I navigate to the cart page
    Then the cart should contain at least 1 product

  # ── Remove from Cart ──────────────────────────────────────────────────────

  @regression
  Scenario: Remove a product from the cart
    Given I am on the home page
    When I add the first product to the cart
    And I view the cart from the modal
    Then the cart should contain at least 1 product
    When I remove the first cart item
    Then the cart should be empty

  # ── Cart Details ──────────────────────────────────────────────────────────

  @regression
  Scenario: Verify cart product details
    Given I am on the products page
    When I click view product for the first product
    And I add the product to the cart from the detail page
    And I view the cart from the modal
    Then the product name in the cart should be visible
    And the product price in the cart should be visible
    And the product total in the cart should be visible

  # ── Checkout from Cart ────────────────────────────────────────────────────

  @smoke
  Scenario: Proceed to checkout requires login
    Given I am on the home page
    When I add the first product to the cart
    And I view the cart from the modal
    And I click proceed to checkout
    Then I should see the checkout modal or be redirected to login

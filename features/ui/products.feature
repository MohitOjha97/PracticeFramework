# ─────────────────────────────────────────────────────────────────────────────
#  Feature: Products – browsing, search, detail, review, category, brand
# ─────────────────────────────────────────────────────────────────────────────

@ui @products
Feature: Products

  # ── All Products ──────────────────────────────────────────────────────────

  @smoke
  Scenario: Navigate to all products page
    Given I am on the home page
    When I click on the Products link in the navigation
    Then I should be on the products page
    And the "All Products" heading should be visible
    And at least one product card should be displayed

  # ── Product Detail ────────────────────────────────────────────────────────

  @smoke
  Scenario: View product detail page
    Given I am on the products page
    When I click view product for the first product
    Then I should be on the product detail page
    And the product name should be visible
    And the product category should be visible
    And the product price should be visible
    And the product availability should be visible
    And the product condition should be visible
    And the product brand should be visible

  @regression
  Scenario: Add product with custom quantity from detail page
    Given I am on the products page
    When I click view product for the first product
    And I set the product quantity to 3
    And I click add to cart on the detail page
    Then the cart modal should appear
    When I view the cart from the modal
    Then the product quantity in cart should be 3

  # ── Search ────────────────────────────────────────────────────────────────

  @smoke
  Scenario: Search for an existing product
    Given I am on the products page
    When I search for product "Top"
    Then the "Searched Products" heading should be visible
    And all search results should contain the word "Top"

  @regression
  Scenario: Search for a non-existing product returns no results
    Given I am on the products page
    When I search for product "XYZNOTEXIST999"
    Then the "Searched Products" heading should be visible
    And no product cards should be displayed

  # ── Categories ────────────────────────────────────────────────────────────

  @regression
  Scenario Outline: Browse products by category
    Given I am on the home page
    When I expand the "<category>" category in the sidebar
    And I click on the "<subCategory>" sub-category
    Then I should see products for "<subCategory>"

    Examples:
      | category | subCategory  |
      | Women    | Dress        |
      | Women    | Tops         |
      | Men      | Tshirts      |
      | Kids     | Dress        |

  # ── Brands ────────────────────────────────────────────────────────────────

  @regression
  Scenario Outline: Browse products by brand
    Given I am on the products page
    When I click on the brand "<brand>" in the sidebar
    Then I should see products from the brand "<brand>"

    Examples:
      | brand  |
      | Polo   |
      | H&M    |
      | Biba   |

  # ── Review ────────────────────────────────────────────────────────────────

  @regression
  Scenario: Submit a product review
    Given I am on the products page
    When I click view product for the first product
    And I submit a review with name "QA Tester" email "qa@test.com" and review "Great product! Automated review."
    Then I should see the review success message

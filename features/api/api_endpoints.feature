# ─────────────────────────────────────────────────────────────────────────────
#  Feature: API Testing – All 14 endpoints from automationexercise.com/api_list
# ─────────────────────────────────────────────────────────────────────────────
@api
Feature: REST API Testing
  # ── API 1: Get All Products ───────────────────────────────────────────────

  @smoke
  Scenario: GET all products returns 200 and product list
    When I send a GET request to "/productsList"
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response should contain a "products" array
    And the "products" array should not be empty

  @regression
  Scenario: POST to products list returns 405 Method Not Allowed
    When I send a POST request to "/productsList" with no body
    Then the HTTP status code should be 200
    And the response body should have responseCode 405
    And the response message should contain "not supported"
  # ── API 2: Get All Brands ─────────────────────────────────────────────────

  @smoke
  Scenario: GET all brands returns brand list
    When I send a GET request to "/brandsList"
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response should contain a "brands" array
    And the "brands" array should not be empty

  @regression
  Scenario: PUT to brands list returns 405
    When I send a PUT request to "/brandsList" with no body
    Then the HTTP status code should be 200
    And the response body should have responseCode 405
  # ── API 3: Search Products ────────────────────────────────────────────────

  @smoke
  Scenario: POST search product with valid term returns matching products
    When I send a POST request to "/searchProduct" with body:
      | product_name | Top |
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response should contain a "products" array
    And the "products" array should not be empty

  @regression
  Scenario: POST search product without product_name returns 400
    When I send a POST request to "/searchProduct" with no body
    Then the HTTP status code should be 200
    And the response body should have responseCode 400
    And the response message should contain "parameter is missing"
  # ── API 4: Verify Login ───────────────────────────────────────────────────

  @smoke
  Scenario: POST verify login with valid credentials returns success
    When I send a POST request to "/verifyLogin" with body:
      | email    | testuser_auto@example.com |
      | password | Test@1234                 |
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response message should contain "User exists"

  @regression
  Scenario: POST verify login with invalid credentials returns 404
    When I send a POST request to "/verifyLogin" with body:
      | email    | notexist@nowhere.com |
      | password | WrongPassword        |
    Then the HTTP status code should be 200
    And the response body should have responseCode 404
    And the response message should contain "User not found"

  @regression
  Scenario: POST verify login without password returns 400
    When I send a POST request to "/verifyLogin" with body:
      | email | testuser_auto@example.com |
    Then the HTTP status code should be 200
    And the response body should have responseCode 400
    And the response message should contain "parameter is missing"

  @regression
  Scenario: DELETE verify login returns 405
    When I send a DELETE request to "/verifyLogin" with no body
    Then the HTTP status code should be 200
    And the response body should have responseCode 405
  # ── API 5: Create Account ─────────────────────────────────────────────────

  @smoke
  Scenario: POST create account with valid data returns 201
    When I send a POST request to "/createAccount" with body:
      | name          | API Test User            |
      | email         | api_<timestamp>@test.com |
      | password      | ApiTest@1234             |
      | title         | Mr                       |
      | birth_date    |                       10 |
      | birth_month   | October                  |
      | birth_year    |                     1990 |
      | firstname     | API                      |
      | lastname      | Tester                   |
      | company       | QA Corp                  |
      | address1      |               1 API Road |
      | address2      | Block B                  |
      | country       | India                    |
      | zipcode       |                   700001 |
      | state         | West Bengal              |
      | city          | Kolkata                  |
      | mobile_number |               9876543210 |
    Then the HTTP status code should be 200
    And the response body should have responseCode 201
    And the response message should contain "User created"

  @regression
  Scenario: POST create account with existing email returns 400
    When I send a POST request to "/createAccount" with body:
      | name     | Duplicate User            |
      | email    | testuser_auto@example.com |
      | password | Test@1234                 |
    Then the HTTP status code should be 200
    And the response body should have responseCode 400
    And the response message should contain "already exists"
  # ── API 6: Update Account ─────────────────────────────────────────────────

  @regression
  Scenario: PUT update account with valid credentials
    When I send a PUT request to "/updateAccount" with body:
      | name          | Updated API User          |
      | email         | testuser_auto@example.com |
      | password      | Test@1234                 |
      | title         | Mr                        |
      | birth_date    |                        10 |
      | birth_month   | October                   |
      | birth_year    |                      1990 |
      | firstname     | Updated                   |
      | lastname      | User                      |
      | company       | Updated Corp              |
      | address1      |         99 Updated Street |
      | country       | India                     |
      | zipcode       |                    400001 |
      | state         | Maharashtra               |
      | city          | Mumbai                    |
      | mobile_number |                9898989898 |
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response message should contain "updated"
  # ── API 7: Get User Detail by Email ──────────────────────────────────────

  @smoke
  Scenario: GET user detail by valid email returns user data
    When I send a GET request to "/getUserDetailByEmail" with query param "email" = "testuser_auto@example.com"
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response should contain a "user" object
    And the user email in the response should be "testuser_auto@example.com"

  @regression
  Scenario: GET user detail by non-existent email returns 404
    When I send a GET request to "/getUserDetailByEmail" with query param "email" = "nobody_xyz@nowhere.com"
    Then the HTTP status code should be 200
    And the response body should have responseCode 404
    And the response message should contain "Account not found"
  # ── API 8: Delete Account ─────────────────────────────────────────────────

  @regression
  Scenario: DELETE account with valid credentials returns 200
    # First create a temp account via API, then delete it
    Given I have created a temporary API user with email "del_api_<timestamp>@test.com" and password "Del@1234"
    When I send a DELETE request to "/deleteAccount" with body:
      | email    | del_api_<timestamp>@test.com |
      | password | Del@1234                     |
    Then the HTTP status code should be 200
    And the response body should have responseCode 200
    And the response message should contain "Account deleted"

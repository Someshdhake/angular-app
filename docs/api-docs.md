# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
### Login
- **Endpoint:** `/auth/login`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "yourpassword"
  }
  ```
- **Response:**
  - **200 OK:** Returns user details and token.
  - **401 Unauthorized:** Invalid credentials.

## Users
### Create User
- **Endpoint:** `/users`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "yourpassword"
  }
  ```
- **Response:**
  - **201 Created:** Returns created user details.
  - **400 Bad Request:** Validation errors.

### Get User
- **Endpoint:** `/users/:id`
- **Method:** `GET`
- **Response:**
  - **200 OK:** Returns user details.
  - **404 Not Found:** User not found.

### Update User
- **Endpoint:** `/users/:id`
- **Method:** `PUT`
- **Request Body:**
  ```json
  {
    "email": "newemail@example.com"
  }
  ```
- **Response:**
  - **200 OK:** Returns updated user details.
  - **404 Not Found:** User not found.

### Delete User
- **Endpoint:** `/users/:id`
- **Method:** `DELETE`
- **Response:**
  - **204 No Content:** User deleted.
  - **404 Not Found:** User not found.

## Categories
### Create Category
- **Endpoint:** `/categories`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "name": "New Category"
  }
  ```
- **Response:**
  - **201 Created:** Returns created category details.
  - **400 Bad Request:** Validation errors.

### Get Categories
- **Endpoint:** `/categories`
- **Method:** `GET`
- **Response:**
  - **200 OK:** Returns list of categories.

## Products
### Create Product
- **Endpoint:** `/products`
- **Method:** `POST`
- **Request Body:**
  ```json
  {
    "name": "New Product",
    "price": 100,
    "categoryId": "category-id"
  }
  ```
- **Response:**
  - **201 Created:** Returns created product details.
  - **400 Bad Request:** Validation errors.

### Get Products
- **Endpoint:** `/products`
- **Method:** `GET`
- **Response:**
  - **200 OK:** Returns list of products with pagination.

## Bulk Upload
### Bulk Upload Products
- **Endpoint:** `/products/bulk`
- **Method:** `POST`
- **Request Body:**
  ```json
  [
    {
      "name": "Product 1",
      "price": 100,
      "categoryId": "category-id"
    },
    {
      "name": "Product 2",
      "price": 150,
      "categoryId": "category-id"
    }
  ]
  ```
- **Response:**
  - **201 Created:** Returns details of uploaded products.

## Report Generation
### Generate Report
- **Endpoint:** `/reports`
- **Method:** `GET`
- **Response:**
  - **200 OK:** Returns generated report data.

## Error Handling
- All endpoints return appropriate HTTP status codes and error messages for invalid requests.
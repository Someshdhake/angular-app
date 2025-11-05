# Full Stack System

This project is a full-stack application built using Angular for the frontend and Node.js for the backend, with a relational database (MySQL/PostgreSQL) for data storage. The application includes user and category CRUD operations, product management, bulk upload functionality, report generation, and a product list API with server-side pagination, sorting, and search capabilities.

## Features

- User Management: Create, update, delete, and retrieve user information.
- Category Management: Create, update, delete, and retrieve categories.
- Product Management: Create, update, delete, and retrieve products.
- Bulk Upload: Upload multiple products at once.
- Report Generation: Generate reports based on user and product data.
- API Endpoints: RESTful API with server-side pagination, sorting, and search capabilities.
- Postman Collection: Included for API testing.

## Project Structure

- **backend/**: Contains the backend code.
  - **src/**: Source code for the backend application.
  - **package.json**: Backend dependencies and scripts.
  - **tsconfig.json**: TypeScript configuration for the backend.

- **frontend/**: Contains the frontend code.
  - **src/**: Source code for the Angular application.
  - **package.json**: Frontend dependencies and scripts.
  - **angular.json**: Angular project configuration.

- **docs/**: Documentation files.
- **postman/**: Postman collection for API testing.

## Installation

1. Clone the repository.
2. Navigate to the `backend` directory and run `npm install` to install backend dependencies.
3. Navigate to the `frontend` directory and run `npm install` to install frontend dependencies.
4. Set up the database and update the configuration in the backend.
5. Start the backend server and the frontend application.

## Testing

Unit tests are included in the backend under the `tests` directory. Run the tests using the command specified in the backend `package.json`.

## Documentation

API documentation can be found in the `docs/api-docs.md` file, and the database schema is documented in `docs/database-schema.md`.
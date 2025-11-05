# Database Schema

## Users Table
| Column Name | Data Type | Constraints          |
|-------------|-----------|----------------------|
| id          | INT       | PRIMARY KEY, AUTO_INCREMENT |
| email       | VARCHAR   | UNIQUE, NOT NULL     |
| password    | VARCHAR   | NOT NULL             |

## Categories Table
| Column Name | Data Type | Constraints          |
|-------------|-----------|----------------------|
| id          | INT       | PRIMARY KEY, AUTO_INCREMENT |
| name        | VARCHAR   | UNIQUE, NOT NULL     |
| uniqueID    | VARCHAR   | UNIQUE, NOT NULL     |

## Products Table
| Column Name | Data Type | Constraints          |
|-------------|-----------|----------------------|
| id          | INT       | PRIMARY KEY, AUTO_INCREMENT |
| name        | VARCHAR   | NOT NULL             |
| image       | VARCHAR   |                      |
| price       | DECIMAL   | NOT NULL             |
| uniqueID    | VARCHAR   | UNIQUE, NOT NULL     |
| categoryId  | INT       | FOREIGN KEY REFERENCES Categories(id) |
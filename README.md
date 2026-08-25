# CivicConnect

A modern, production-ready **Civic Issue Reporting System** built with Spring Boot, Spring MVC, Thymeleaf, and PostgreSQL. Citizens can report public problems — potholes, drainage issues, garbage, water leakage, broken street lights, traffic signal issues, and more — and track them through to resolution, while administrators manage, triage, and resolve complaints from a dedicated dashboard.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

---

## Table of Contents

- [Features](#features)
- [Technologies](#technologies)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [How to Run](#how-to-run)
- [Default Admin Credentials](#default-admin-credentials)
- [Environment Variables](#environment-variables)
- [Deployment Guide](#deployment-guide)
- [Screenshots](#screenshots--pages)

---

## Features

### Citizen
- Register, log in, log out (session-based authentication)
- Edit profile (name, phone, address)
- Submit a complaint with title, description, category, one photo, and a map location
- Track the status of every submitted complaint
- Receive an email notification whenever a complaint's status changes

### Admin
- Dashboard with total / pending / resolved complaint counts
- View all complaints and full complaint details
- Search complaints by keyword
- Filter complaints by category and status
- Update complaint status (Submitted → In Progress → Resolved)
- Delete inappropriate complaints

### Platform
- Session-based authentication with Spring Security and BCrypt password hashing
- Role-based authorization (`ROLE_CITIZEN`, `ROLE_ADMIN`)
- Interactive map location selection using Leaflet.js + OpenStreetMap
- Server-side and client-side form validation
- Centralized exception handling with friendly error pages (404, 403)
- Premium, dark-themed, fully responsive SaaS-style UI

---

## Technologies

**Backend:** Java 21, Spring Boot 3.3, Spring MVC, Spring Data JPA, Spring Security, Hibernate, Maven
**Frontend:** Thymeleaf, HTML5, CSS3, JavaScript, Bootstrap 5, Bootstrap Icons, Leaflet.js, OpenStreetMap
**Database:** PostgreSQL 16
**Other:** Spring Mail (email notifications), BCrypt, Docker

---

## Project Structure

```
civicconnect/
├── src/main/java/com/civicconnect/
│   ├── config/          # Security, web (uploads), and data-seed configuration
│   ├── controller/      # MVC controllers (Home, Auth, Citizen, Admin)
│   ├── security/        # UserDetails / UserDetailsService implementations
│   ├── entity/          # JPA entities (User, Role, Complaint, enums)
│   ├── repository/      # Spring Data JPA repositories
│   ├── service/         # Service interfaces
│   │   └── impl/        # Service implementations
│   ├── dto/              # Request DTOs with validation annotations
│   └── exception/        # Custom exceptions + global exception handler
├── src/main/resources/
│   ├── templates/         # Thymeleaf views (fragments, auth, citizen, admin, error)
│   ├── static/css/js/images
│   └── application.properties
├── Dockerfile
├── docker-compose.yml
└── pom.xml
```

---

## Installation

### Prerequisites
- Java 21 (JDK)
- Maven 3.9+ (or use the included wrapper if present)
- PostgreSQL 14+
- IntelliJ IDEA (recommended) or any Java IDE

### Clone / Import
1. Unzip the project.
2. Open IntelliJ IDEA → **File → Open** → select the `civicconnect` folder.
3. IntelliJ will automatically detect the `pom.xml` and import all Maven dependencies.

---

## Database Setup

1. Make sure PostgreSQL is running locally.
2. Unlike MySQL, PostgreSQL does **not** auto-create databases from the JDBC URL, so create it manually first:

```sql
CREATE DATABASE civicconnect_db;
```

3. Update credentials in `src/main/resources/application.properties` if your PostgreSQL username/password differ from the defaults (`postgres` / `postgres`), or set the environment variables described below.

Hibernate is configured with `spring.jpa.hibernate.ddl-auto=update`, so all required tables (`users`, `roles`, `user_roles`, `complaints`) are created automatically on startup.

---

## How to Run

### Option 1 — IntelliJ IDEA
1. Open the project as described above.
2. Locate `CivicConnectApplication.java`.
3. Right-click → **Run 'CivicConnectApplication'**.
4. Visit **http://localhost:8080**.

### Option 2 — Command Line
```bash
mvn clean install
mvn spring-boot:run
```

### Option 3 — Docker Compose (App + PostgreSQL)
```bash
docker-compose up --build
```
Then visit **http://localhost:8080**.

---

## Default Admin Credentials

A default administrator account is automatically seeded on first startup:

| Field    | Value                      |
|----------|-----------------------------|
| Email    | `admin@civicconnect.com`    |
| Password | `Admin@123`                 |

> ⚠️ Change this password immediately in a production environment.

Citizens can self-register from the **Register** page.

---

## Environment Variables

| Variable         | Description                              | Default              |
|-------------------|-------------------------------------------|-----------------------|
| `DB_HOST`         | PostgreSQL host                           | `localhost`           |
| `DB_PORT`         | PostgreSQL port                           | `5432`                |
| `DB_NAME`         | Database name                             | `civicconnect_db`     |
| `DB_USERNAME`     | PostgreSQL username                       | `postgres`             |
| `DB_PASSWORD`     | PostgreSQL password                       | `postgres`             |
| `PORT`            | Application port                          | `8080`                |
| `UPLOAD_DIR`      | Directory for uploaded complaint images   | `uploads`              |
| `MAIL_ENABLED`    | Enable/disable email notifications        | `false`                |
| `MAIL_HOST`       | SMTP host                                 | `smtp.gmail.com`       |
| `MAIL_PORT`       | SMTP port                                 | `587`                  |
| `MAIL_USERNAME`   | SMTP username / from-address              | *(empty)*               |
| `MAIL_PASSWORD`   | SMTP password / app password              | *(empty)*               |

To enable real email notifications, set `MAIL_ENABLED=true` along with valid SMTP credentials (e.g. a Gmail App Password).

---

## Deployment Guide

### Render / Railway
1. Push this project to a GitHub repository.
2. Create a new **Web Service** on Render or Railway and point it at the repo.
3. Set the build command to `mvn clean package -DskipTests` and the start command to `java -jar target/civicconnect.jar`.
4. Provision a PostgreSQL database add-on (or use an external PostgreSQL instance) and set the environment variables listed above (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`). Both Render and Railway offer managed PostgreSQL out of the box.
5. Set `UPLOAD_DIR` to a persistent disk path if the platform supports it, since uploaded images are stored on the filesystem.

### Docker
```bash
docker build -t civicconnect .
docker run -p 8080:8080 \
  -e DB_HOST=<your-postgres-host> \
  -e DB_USERNAME=<user> \
  -e DB_PASSWORD=<password> \
  civicconnect
```

Or simply use the provided `docker-compose.yml` to spin up both the app and a PostgreSQL container together:
```bash
docker-compose up --build
```

---

## Screenshots & Pages

- Landing Page — hero, live stats, features, how-it-works, CTA, footer
- About / Features / Contact
- Login / Register
- Citizen Dashboard — stats + complaint table
- Report Issue form — with map, category, and image preview
- Complaint Details — status timeline + read-only map
- Citizen Profile
- Admin Dashboard — stats, search, filters, complaint table
- Admin Complaint Management — status update, delete, map view
- 404 and Access Denied pages

---

## License

This project is provided as-is for educational and portfolio purposes.

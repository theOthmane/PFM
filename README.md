# 📅 Event Management System - BDE Edition

A modern, full-stack event management application built with Laravel and React. Designed for student associations to manage events, track registrations, and handle waitlists seamlessly.

**Status:** Production Ready | **Last Updated:** May 2026

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Configuration](#configuration)
- [Architecture](#architecture)
- [Business Rules](#business-rules)
- [Routes & API](#routes--api)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

---

## Overview

This application provides a complete solution for managing student association events. It offers two distinct user roles with specialized workflows:

- **Administrators** can create, edit, and delete events; monitor registrations; export data; and view analytics
- **Students** can browse upcoming events; register and manage their registrations; view personal history; and access event details

Built with modern technologies and following Laravel best practices, the system handles complex business logic including automatic confirmations, waitlist management, and transaction-safe operations.

---

## Features

### 🎓 Student Features
- 📱 Browse upcoming events in an interactive calendar
- ✅ One-click event registration
- ⏳ Automatic placement on waitlist when event is full
- 🔔 View registration status in real-time
- 📝 Personal registration history
- ❌ Cancel registrations with automatic promotion from waitlist
- 📍 Event details including date, time, location, and capacity

### 👨‍💼 Admin Features
- ✨ Full CRUD operations for events
- 📊 Real-time registration dashboard
- 👥 Detailed attendee management
- 📤 Export registrations to CSV
- 🗑️ Bulk registration management
- 🔒 Event status control (published/draft/past)
- 📈 Event analytics and statistics

### 🔐 System Features
- Role-based access control (Admin/Student)
- Database transactions for data consistency
- Request validation and error handling
- Responsive design for all devices
- RESTful API architecture
- Comprehensive test coverage

---

## Tech Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| **PHP** | 8.3 | Backend runtime |
| **Laravel** | 13 | Web framework |
| **Inertia.js** | v2 | Server-side rendering for React |
| **React** | Latest | Frontend UI framework |
| **Tailwind CSS** | v4 | Utility-first CSS framework |
| **MySQL** | 8+ | Database with InnoDB |
| **Pest** | v4 | PHP testing framework |
| **Vite** | Latest | Frontend build tool |

---

## Quick Start

### Prerequisites
- PHP 8.3+
- Composer
- Node.js & npm
- MySQL 8+

### 30-Second Setup

```bash
# Clone and install dependencies
composer install
npm install

# Configure environment
cp .env.example .env
php artisan key:generate

# Set up database
php artisan migrate:fresh --seed

# Start development servers
npm run dev        # In one terminal
php artisan serve  # In another terminal
```

Visit `https://pfm.test` (or configured URL) in your browser.

---

## Installation

### 1. Dependencies

```bash
# Backend dependencies
composer install

# Frontend dependencies
npm install
```

### 2. Environment Configuration

```bash
cp .env.example .env
```

Edit `.env` and configure:
- **Database credentials** (MySQL 8+ required)
- **App URL** (e.g., `APP_URL=https://pfm.test`)
- **Mail settings** (for notifications)

### 3. Generate Application Key

```bash
php artisan key:generate
```

### 4. Database Setup

```bash
# Run migrations and seeders
php artisan migrate:fresh --seed

# Or run migrations only
php artisan migrate
```

### 5. Start Development Servers

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
php artisan serve
```

Or use Laravel Herd for automatic serving.

---

## Configuration

### Database Connection

Update `.env` with your MySQL credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pfm
DB_USERNAME=root
DB_PASSWORD=
```

### Application URL

```env
APP_URL=https://pfm.test
APP_DEBUG=false  # Set to true only in development
```

### Mail Configuration (Optional)

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=587
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_FROM_ADDRESS=noreply@bde.ma
```

---

## Architecture

### Directory Structure

```
app/
├── Http/
│   ├── Controllers/          # Request handlers
│   ├── Middleware/           # Route middleware
│   └── Requests/             # Form request validation
├── Models/                   # Eloquent models
│   ├── User.php
│   ├── Event.php
│   └── Registration.php
└── Services/                 # Business logic
    └── RegistrationService.php

resources/
├── js/
│   ├── Pages/               # React page components
│   ├── Components/          # Reusable React components
│   ├── Layouts/             # Layout components
│   └── app.jsx              # Root React component
└── views/
    └── app.blade.php        # Inertia layout

database/
├── migrations/              # Database schema
├── factories/               # Model factories for testing
└── seeders/                 # Database seeders

tests/
├── Feature/                 # Integration tests
└── Unit/                    # Unit tests
```

### Data Flow

```
Request → Middleware → Controller → Service → Model → Database
                         ↓
                      Validation
                         ↓
                   Inertia Response
                         ↓
                    React Component
```

---

## Business Rules

### RG1: Automatic Confirmation & Waitlist
- Registrations are automatically confirmed until the event reaches maximum capacity
- When full, new registrations are placed on the waitlist
- **Implementation:** Checked in `RegistrationService::register()`
- **Data:** `registrations.status` ∈ ['confirmed', 'waitlisted']

### RG2: Single Registration per Student & Event
- Each student can register for an event only once
- Prevents duplicate registrations at the database level
- **Implementation:** Unique constraint on `(user_id, event_id)` in registrations table
- **Error:** HTTP 422 if attempting duplicate registration

### RG3: Cancellation with Automatic Promotion
- When a student cancels, the first waitlisted student is automatically promoted
- Uses database transactions to ensure consistency
- **Implementation:** `RegistrationService::cancel()` with `DB::transaction()`
- **Database:** Ensures atomic promotion operation

### RG4: Past Event Protection
- Events that have already occurred cannot be modified or deleted
- Applies to both admin edits and deletions
- **Implementation:** Middleware/Policy check on `updated_at > now()`
- **Response:** HTTP 403 Forbidden for past events

### RG5: Student Calendar Filtering
- Student calendar displays only upcoming events
- Past events are hidden from student view
- **Implementation:** Query scope filtering on `events.status = 'a_venir'`
- **Display:** Dynamic filtering on student dashboard

### RG6: Admin Route Protection
- All admin routes require authentication and `admin` role
- Non-admins receive immediate 403 response
- **Implementation:** `Middleware::where('auth', 'admin')`
- **Fallback:** Redirects to student dashboard

---

## Routes & API

### Public Routes
```
GET  /                              Landing page
GET  /login                          Login form
POST /login                          Process login
GET  /register                       Registration form
POST /register                       Process registration
POST /logout                         Logout
```

### Student Routes (`/events`)
```
GET  /events                         List all upcoming events
GET  /events/{id}                    View event details
POST /events/{id}/register           Register for event
DELETE /events/{id}/registrations/{rid}  Cancel registration
GET  /registrations                  Personal registration history
```

### Admin Routes (`/admin/events`)
```
GET  /admin/events                   List all events
GET  /admin/events/create            Create event form
POST /admin/events                   Store new event
GET  /admin/events/{id}/edit         Edit event form
PUT  /admin/events/{id}              Update event
DELETE /admin/events/{id}            Delete event
GET  /admin/registrations            View registrations
POST /admin/registrations/export     Export to CSV
```

### Response Format
```json
{
  "data": {},
  "meta": {
    "total": 10,
    "per_page": 15,
    "current_page": 1
  }
}
```

---

## Database Schema

### Users
```sql
id (PK)
name
email (UNIQUE)
password
role ENUM('student', 'admin')
created_at, updated_at
```

### Events
```sql
id (PK)
name
description
date_start (DATETIME)
date_end (DATETIME)
location
capacite_max (INT)
status ENUM('a_venir', 'passe', 'draft')
created_by (FK: users.id)
created_at, updated_at
```

### Registrations
```sql
id (PK)
user_id (FK: users.id)
event_id (FK: events.id)
status ENUM('confirmed', 'waitlisted')
registered_at (DATETIME)
created_at, updated_at
UNIQUE KEY (user_id, event_id)
```

---

## Testing

### Run All Tests

```bash
php artisan test --compact
```

### Run Specific Test Suite

```bash
# Business rules tests
php artisan test --compact --filter=RegistrationRulesTest

# Feature tests only
php artisan test --compact tests/Feature

# Unit tests only
php artisan test --compact tests/Unit
```

### Test Coverage

Our test suite covers:
- ✅ All business rules (RG1-RG6)
- ✅ Authentication and authorization
- ✅ Form validation
- ✅ Database transactions
- ✅ Edge cases and error scenarios
- ✅ API responses

### Writing New Tests

```bash
# Create a new feature test
php artisan make:test --pest YourFeatureTest

# Create a new unit test
php artisan make:test --pest --unit YourUnitTest
```

---

## Development

### Local Server with Herd

```bash
# Start development server
herd serve

# Server automatically runs at https://pfm.test
```

### Development Commands

```bash
# Watch for frontend changes
npm run dev

# Build frontend for production
npm run build

# Format PHP code with Pint
vendor/bin/pint

# Run migrations
php artisan migrate

# Seed database
php artisan db:seed

# Clear cache
php artisan cache:clear
```

### Debugging

```bash
# Tinker shell
php artisan tinker

# Check logs
tail -f storage/logs/laravel.log

# Database inspector
php artisan inspect
```

---

## Demo Scenario

The default seeder creates a demo environment:

### Events
- **Demo Night** (Upcoming)
  - Capacity: 2
  - Participants: Student A (confirmed), Student B (confirmed), Student C (waitlisted)
- **Past Event** (Already occurred)
  - Demonstrates RG4 protection

### Test Accounts

| Email | Password | Role |
|-------|----------|------|
| `admin@bde.ma` | `password` | Admin |
| `etudiant@bde.ma` | `password` | Student |
| `etudiant.a@bde.ma` | `password` | Student |
| `etudiant.b@bde.ma` | `password` | Student |
| `etudiant.c@bde.ma` | `password` | Student |

**Demo Scenario:**
1. Log in as Admin to create/manage events
2. Log in as Student A to see confirmed registration
3. Log in as Student C to see waitlisted status
4. Try canceling Student A's registration (Student C should auto-promote)

---

## Troubleshooting

### Vite Manifest Error
```
Illuminate\Foundation\ViteException: Unable to locate file in Vite manifest
```
**Solution:** Run `npm run build` or `npm run dev`

### Database Connection Failed
```
SQLSTATE[HY000] [2002] Connection refused
```
**Check:** MySQL is running and `.env` database credentials are correct

### Migration Errors
```bash
# Reset and re-run all migrations
php artisan migrate:refresh --seed

# Check migration status
php artisan migrate:status
```

### Port Already in Use
```bash
# Change Laravel server port
php artisan serve --port=8001

# Change Vite port in vite.config.js
```

### Clear Cache
```bash
php artisan cache:clear
php artisan config:clear
php artisan view:clear
npm run build  # Rebuild frontend
```

---

## Contributing

### Getting Started
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and add tests
4. Run tests: `php artisan test --compact`
5. Format code: `vendor/bin/pint`
6. Commit: `git commit -m 'Add amazing feature'`
7. Push and create Pull Request

### Code Standards
- Follow Laravel conventions
- Use PHP 8.3+ features (constructor property promotion, named arguments)
- Add type hints to all methods
- Write descriptive variable names
- Include tests for new features

### Testing Requirements
- All tests must pass: `php artisan test --compact`
- Maintain or improve code coverage
- New features must include tests

---

## License

This project is proprietary software for the BDE (Bureau des Étudiants) association.

---

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review existing issues on the repository
3. Contact the development team

---

**Made with ❤️ by the BDE community**

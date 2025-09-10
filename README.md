# VoteEasy - Online Voting System 🗳️

A secure and robust online voting system built with Spring Boot that allows users to participate in various elections with proper authentication and authorization.

## 🌟 Features

### User Management
- ✅ User registration and authentication
- ✅ JWT-based secure login/logout
- ✅ User profile management
- ✅ Role-based access (Admin/Voter)

### Election Management
- ✅ Create elections with multiple candidates
- ✅ Manage election timelines (Upcoming, Ongoing, Completed)
- ✅ Admin-only election creation and management
- ✅ Real-time election status tracking

### Voting System
- ✅ Secure vote casting with one-vote-per-election validation
- ✅ Vote verification and prevention of duplicate voting
- ✅ Real-time results viewing for completed elections
- ✅ Election status-based voting restrictions

### Security
- ✅ JWT authentication with secure token management
- ✅ Password encryption using BCrypt
- ✅ Role-based authorization
- ✅ Input validation and sanitization

## 🛠️ Technology Stack

### Backend
- **Java 17** - Programming language
- **Spring Boot 3.x** - Application framework
- **Spring Security** - Authentication and authorization
- **Spring Data JPA** - Database operations
- **H2 Database** - In-memory database (development)
- **JWT** - JSON Web Tokens for authentication
- **Lombok** - Reduced boilerplate code
- **Maven** - Dependency management

### Development Tools
- **Spring Tool Suite** / IntelliJ IDEA
- **Postman** / Thunder Client for API testing
- **H2 Console** - Database management

## 📦 Installation & Setup

### Prerequisites
- Java 17 or higher
- Maven 3.6+
- Git

### Clone the Repository
```bash
git clone  https://github.com/vishnu-vardhan-chary/VoteEasy.git
cd voteeasy-backend

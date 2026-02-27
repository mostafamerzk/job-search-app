# Job Search Application API

A comprehensive RESTful API for a job search platform built with Node.js, Express, MongoDB, and GraphQL. The application supports user authentication, company management, job postings, and job applications.

## Features

### Authentication & Authorization

- **User Registration** with email verification (OTP-based)
- **Login** with JWT access & refresh tokens
- **Google OAuth 2.0** integration
- **Password Reset** via OTP email
- **Role-based Access Control** (User, Admin)
- **Rate Limiting** to prevent abuse

### User Management

- Profile CRUD operations
- Profile & cover image upload (Cloudinary)
- Password change functionality
- Account freeze/soft delete
- Public profile sharing

### Company Management

- Create, update, and freeze companies
- Company logo & cover image management
- Legal attachment upload (required for registration)
- Admin approval workflow
- Company search by name
- View company with associated jobs

### Job Management

- Create, update, and delete job postings
- Filter jobs by:
  - Working time (full-time, part-time)
  - Job location (onsite, remote, hybrid)
  - Seniority level (Fresh, Junior, Mid-Level, Senior, Team-Lead, CTO)
  - Technical skills
- View job applications

### Admin Features (GraphQL)

- View all users and companies
- Ban/unban users
- Ban/unban companies
- Approve companies

### Security

- Helmet.js for HTTP headers security
- CORS enabled
- Password hashing (bcrypt)
- Mobile number encryption (crypto-js)
- JWT token authentication
- Input validation (Joi)
- Rate limiting

## Technologies

| Category       | Technology                |
| -------------- | ------------------------- |
| Runtime        | Node.js v21.2.0           |
| Framework      | Express.js                |
| Database       | MongoDB with Mongoose ODM |
| Authentication | JWT, Google OAuth 2.0     |
| File Upload    | Multer + Cloudinary       |
| Validation     | Joi                       |
| Security       | Helmet, bcrypt, crypto-js |
| API            | REST + GraphQL            |
| Email          | Nodemailer                |
| Scheduling     | node-cron                 |
| Real-time      | Socket.io (scaffolded)    |

## Project Structure

```
├── index.js                 # Application entry point
├── src/
│   ├── DB/
│   │   ├── connection.js    # MongoDB connection
│   │   └── Models/          # Mongoose schemas
│   │       ├── user.js
│   │       ├── company.js
│   │       ├── jop.js
│   │       ├── Application.js
│   │       └── chat.js
│   ├── graphQL/
│   │   └── Schema.js        # GraphQL schema & resolvers
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── authorization.middleware.js
│   │   └── validation.middleware.js
│   ├── modules/
│   │   ├── app.controller.js
│   │   ├── auth/
│   │   ├── User/
│   │   ├── company/
│   │   └── job/
│   ├── socket.js            # Socket.io setup (commented out)
│   └── utils/
│       ├── email/
│       ├── encryption/
│       ├── error handling/
│       ├── hashing/
│       ├── multer/
│       ├── otp/
│       └── token/
```

## API Endpoints

### Auth Routes (`/auth`)

| Method | Endpoint            | Description                |
| ------ | ------------------- | -------------------------- |
| POST   | `/register`         | Register new user          |
| POST   | `/login`            | Login with email/password  |
| POST   | `/signWithGmail`    | Sign up with Google        |
| POST   | `/loginWithGmail`   | Login with Google          |
| POST   | `/activate_account` | Verify email with OTP      |
| POST   | `/forgetPassword`   | Request password reset OTP |
| POST   | `/resetPassword`    | Reset password with OTP    |
| POST   | `/new_access_token` | Refresh access token       |

### User Routes (`/user`)

| Method | Endpoint                     | Description               |
| ------ | ---------------------------- | ------------------------- |
| GET    | `/profile`                   | Get current user profile  |
| PATCH  | `/profile/update`            | Update profile            |
| POST   | `/profile/image`             | Upload profile picture    |
| POST   | `/profile/image/cover`       | Upload cover image        |
| DELETE | `/profile/deleteImage`       | Delete profile picture    |
| DELETE | `/profile/image/deleteCover` | Delete cover image        |
| PATCH  | `/profile/changePassword`    | Change password           |
| DELETE | `/profile/freeze`            | Freeze account            |
| GET    | `/profile/sendOtp`           | Send OTP for verification |
| POST   | `/profile/verifyOtp`         | Verify OTP                |
| GET    | `/profile/:userId`           | Get public profile        |

### Company Routes (`/company`)

| Method | Endpoint                     | Description              |
| ------ | ---------------------------- | ------------------------ |
| POST   | `/addCompany`                | Create company           |
| PATCH  | `/updateCompany`             | Update company           |
| DELETE | `/freezeCompany`             | Freeze company           |
| GET    | `/sendOtp`                   | Send verification OTP    |
| POST   | `/verifyOtp`                 | Verify OTP               |
| POST   | `/uploadLogo`                | Upload company logo      |
| POST   | `/uploadCover`               | Upload cover image       |
| DELETE | `/deleteLogo`                | Delete logo              |
| DELETE | `/deleteCover`               | Delete cover             |
| GET    | `/search`                    | Search companies by name |
| GET    | `/getCompanyJobs/:companyId` | Get company with jobs    |

### Job Routes (`/job`)

| Method | Endpoint                    | Description                      |
| ------ | --------------------------- | -------------------------------- |
| POST   | `/addJob`                   | Create job posting               |
| PATCH  | `/updateJob/:jobId`         | Update job                       |
| DELETE | `/deleteJob/:jobId`         | Delete job                       |
| GET    | `/getJobs/:companyId?`      | Get jobs (optionally by company) |
| GET    | `/gerFilteredJobs`          | Get filtered jobs                |
| GET    | `/jobs/:jobId/applications` | Get job applications             |

### GraphQL (`/graphql`) - Admin Only

- Query: `getAllData` - Get all users and companies
- Mutations: `banUser`, `unbanUser`, `banCompany`, `unbanCompany`, `approveCompany`

## Environment Variables

Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret
ACCESS_TOKEN_EXPIRE=1h
REFRESH_TOKEN_EXPIRE=7d

# Google OAuth
WEB_CLIENT_ID=your_google_client_id

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_USER=your_email
EMAIL_PASS=your_email_password

# Encryption
ENCRYPTION_KEY=your_encryption_key
```

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd "Jop Search App"
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   - Copy the `.env.example` to `.env` and fill in your values

4. **Start the server**

   ```bash
   npm start
   # or for development
   npm run dev
   ```

5. **Server runs on** `http://localhost:3000`

## ⚠️ Known Issues & Incomplete Work

### Incomplete Features

1. **Socket.io** - Real-time chat functionality is scaffolded but commented out in `socket.js`.

2. **Job Applications** - No endpoint to submit job applications (only viewing applications exists).

3. **Chat functionality** - Chat model exists but no routes or services implemented.

4. **HR Management** - HRs array in Company model but no endpoints to manage HRs.

### Potential Improvements

- Add pagination to list endpoints
- Implement job application submission endpoint
- Complete real-time notifications via Socket.io
- Add unit and integration tests
- Add API documentation (Swagger/OpenAPI)
- Implement email templates for OTP emails

## 📝 License

ISC

## 👤 Author

Mostafa Merzk

# WanderLust

WanderLust is a full-stack accommodation listing application built with Node.js and Express. It supports user authentication, listing management, image uploads, map-based location display, and reviews.

This project is designed as a learning-focused application that demonstrates MVC architecture, MongoDB integration, authentication, authorization, validation, and secure web form handling.

## Features

- User signup, login, and logout with Passport
- Session persistence with MongoDB
- Create, edit, and delete accommodation listings
- Listing ownership authorization
- Cloudinary image uploads with a 5 MB limit
- Default listing image when no upload is provided
- Mapbox geocoding and interactive map display
- Review creation and deletion with author authorization
- Joi request validation
- CSRF protection for standard and multipart forms
- Flash messages and centralized error handling
- Responsive Bootstrap interface
- Unit tests for core controllers, middleware, schemas, security helpers, and seed data

## Tech Stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js 22 |
| Server | Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | Passport, Passport Local Mongoose |
| Sessions | express-session, connect-mongo |
| Templates | EJS, ejs-mate |
| Validation | Joi |
| Uploads | Multer, Cloudinary |
| Maps | Mapbox SDK and Mapbox GL JS |
| Security | CSRF tokens, HttpOnly cookies, SameSite cookies |
| Testing | Node.js built-in test runner |

## Project Structure

```text
.
├── app.js                 # Application setup and server startup
├── controllers/           # Route business logic
├── init/                  # Seed data and database initializer
├── middleware.js          # Authentication, authorization, CSRF, validation
├── models/                # Mongoose models
├── public/                # Browser CSS and JavaScript
├── routes/                # Express route definitions
├── schema.js              # Joi validation schemas
├── test/                  # Unit tests
├── utils/                 # Shared helpers and error utilities
└── views/                 # EJS templates and layouts
```

## Prerequisites

- Node.js 22.x
- npm
- A MongoDB database
- A Cloudinary account
- A Mapbox access token

## Environment Variables

Create a `.env` file in the project root:

```env
ATLASDB_URL=mongodb://127.0.0.1:27017/wanderlust
SECRET_KEY=replace-with-a-long-random-secret
MAP_KEY=your-mapbox-access-token
CLOUD_NAME=your-cloudinary-cloud-name
CLOUD_API_KEY=your-cloudinary-api-key
CLOUD_API_SECRET=your-cloudinary-api-secret
```

| Variable | Purpose |
| --- | --- |
| `ATLASDB_URL` | MongoDB connection string used by the application and session store |
| `SECRET_KEY` | Session signing and session-store encryption secret |
| `MAP_KEY` | Mapbox token used for server-side geocoding |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |

Never commit `.env` or real credentials. The repository `.gitignore` excludes environment files.

## Installation

```bash
git clone <repository-url>
cd majorProject
npm install
```

Create the `.env` file described above, then start the application:

```bash
npm start
```

The application listens on:

```text
http://localhost:8080
```

## Tests

Run the unit test suite:

```bash
npm test
```

The tests use Node.js's built-in test runner and cover:

- Listing create/update behavior
- Geocoding failure handling
- Review creation/deletion
- Authentication callbacks
- Authorization middleware
- CSRF protection
- Joi validation
- XSS-safe inline JSON serialization
- Seed data geometry

## Database Seed Data

The project includes sample listings in `init/data.js`.

The seed script uses `ATLASDB_URL` from `.env` and assigns the first existing user as the listing owner:

```bash
node init/index.js
```

Before running it, ensure MongoDB is available and that at least one user exists in the database. Running the seed script deletes existing listings.

## Security Notes

- Passwords are hashed by Passport Local Mongoose.
- CSRF tokens protect unsafe form submissions.
- Session cookies are HttpOnly and use `SameSite=Lax`.
- Production cookies are marked `Secure`.
- Listing data embedded in inline scripts is escaped.
- Map popup content uses `textContent` rather than raw HTML.
- Uploaded files are limited to 5 MB.
- Environment secrets are excluded from Git.

For a public deployment, also configure HTTPS, a production MongoDB connection, secure secret rotation, and deployment-specific proxy/session settings.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the application with Node.js |
| `npm test` | Run the unit test suite |

## License

This project is licensed under the ISC License.

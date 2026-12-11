# Campus Placement Backend

The `backend/` folder is the npm project root. Run npm commands from this folder.

## Folder structure

```text
backend/
├── src/
│   ├── app.js            Express application and route mounts
│   ├── server.js         HTTP server entry point
│   ├── config/           MySQL connection, schema.sql, and upload settings
│   ├── controllers/      Request handlers
│   ├── middleware/       Authentication middleware
│   └── routes/           API route definitions
├── node_modules/         Dependencies created by npm ci
├── uploads/              Local PDF storage for the resume upload route
├── .env                  Local configuration
├── .env.example          Configuration template
├── .gitignore
├── package.json
├── package-lock.json
├── campus-placement-api.postman_collection.json
└── README.md
```

## Local setup

1. From the repository root, install dependencies with Node.js 22 and npm.

   ```cmd
   cd backend
   npm ci
   ```

2. If `.env` is missing, copy `.env.example` to `.env`. Enter your MySQL connection details and set `JWT_SECRET` to a private random value. The default HTTP port is 5000.
3. In your MySQL client, execute [src/config/schema.sql](src/config/schema.sql) to create the default `campus_placement_db` database and initialize its tables.
4. Start the development server.

   ```cmd
   npm run dev
   ```

   Node watch mode restarts the server when a loaded source file changes. Use `npm start` to start the server in normal mode.

## Test with Postman

Import [the Postman collection](campus-placement-api.postman_collection.json), set the local `accountPassword` variable, and run **Register Student**, **Log In**, and **Log Out**. The collection saves the login JWT and attaches it to protected requests.

## Admin and Company APIs

All protected routes require `Authorization: Bearer <token>`. Admin and Company profile records are created along with their user accounts during registration. Company accounts represent recruiters.

### Creating Admin and Recruiter accounts

Use `POST /api/auth/register` with a unique email and a password of at least eight characters:

```json
{
  "name": "Example Admin",
  "email": "admin@example.com",
  "password": "change-this-password",
  "role": "ADMIN"
}
```

For a recruiter, use `"role": "COMPANY"` instead. Registration creates the Admin profile automatically; Company registration creates a pending company profile. Log in using the same email and password to get a token. The recruiter can then submit company details to `POST /api/companies`; an Admin can review the company.

The current registration endpoint accepts `ADMIN` as a public role choice. This is suitable only for local testing; production deployments should restrict Admin account creation to a trusted provisioning flow.

### Admin

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/me` | View the authenticated Admin profile |
| `PUT` | `/api/admin/me` | Update the Admin profile |
| `DELETE` | `/api/admin/me` | Deactivate the Admin account |
| `GET` | `/api/admin/students` | List student profiles |
| `POST` | `/api/admin/students` | Create a profile for an existing Student account |
| `GET` | `/api/admin/students/:id` | View a student profile |
| `PUT` | `/api/admin/students/:id` | Update student profile and account name/email |
| `DELETE` | `/api/admin/students/:id` | Deactivate the Student account without deleting placement records |

Creating a student profile requires an existing Student `user_id` and the profile fields `prn_number`, `roll_number`, `course`, `study_year`, `graduation_year`, and `cgpa`. Courses are `BCS`, `BCA`, or `BSC`; study years are `First Year`, `Second Year`, `Third Year`, or `Final Year`.

### Company (Recruiter)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/companies/me` | View the authenticated Company's profile |
| `POST` | `/api/companies` | Save the Company's profile for review |
| `PUT` | `/api/companies/me` | Update the Company's profile |
| `DELETE` | `/api/companies/me` | Deactivate the Company account while retaining related records |
| `GET` | `/api/companies` | Admin: list registered companies |
| `PATCH` | `/api/companies/:id/approval` | Admin: approve or reject a company |

Profile endpoints validate required fields and reject invalid values. Deactivated accounts cannot log in or continue using an existing token.

The app also mounts student, job, application, interview, notification, and dashboard routes. The resume upload route requires Multer and the configured upload directory.

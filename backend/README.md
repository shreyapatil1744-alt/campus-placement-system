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

The running app mounts the three authentication routes under `/api/auth`. The student profile, company, job, application, interview, notification, and dashboard requests are templates for route modules that still need mounting, role middleware, and compatible database tables. The resume upload route also requires Multer when enabled.

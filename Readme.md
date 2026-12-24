# CareerPilot – Job Application Tracker

CareerPilot helps a job seeker track opportunities, application progress, and which resume version was used for an application. It is a small, local-first MERN application.

## Features
- Create, view, edit and delete job applications with a delete confirmation.
- Track company, position, status, job link, location, application date, resume version label and notes.
- Dashboard counts for saved, applied, interviewing, offer and rejected.
- Search by company, position and location; filter by status.
- MongoDB persistence, required-field validation, safe HTTP(S) links, clear API errors and validation of update fields.
- Successful add clears the form; failed save preserves input.

## Technologies and architecture
React and Vite provide the UI; Express and Node.js provide the REST API; Mongoose models and MongoDB store the records. Vitest, React Testing Library, Supertest and mongodb-memory-server cover UI and API tests.

```text
React (client/src/App.jsx, components/)
  -> applicationsApi (client/src/api.js)
  -> Vite /api proxy, Express (server/src/app.js)
  -> applicationsRouter (server/src/routes/applications.js)
  -> Mongoose Application model -> MongoDB
```

The client and API are separate npm workspaces. Routes validate input before writing; the model enforces required fields and valid statuses.

## Install and run locally

Prerequisites: Node.js 20.6+ (Node 24 used during development), npm, Docker Desktop or a local MongoDB server. Clone the repository, then run from its root:

```powershell
npm install
Copy-Item .env.example .env
```

For local Docker MongoDB, start a dedicated database with a persistent volume (only localhost can access it):

```powershell
docker run -d --name careerpilot-mongo -p 127.0.0.1:27018:27017 -v careerpilot-mongo-data:/data/db mongo:8
```

Set the root `.env` to a local connection (do not commit this file):
```dotenv
MONGODB_URI=mongodb://127.0.0.1:27018/careerpilot
PORT=3001
```
If a container named careerpilot-mongo already exists, use `docker start careerpilot-mongo` rather than creating another. Alternatively use a local MongoDB instance with the URI in .env.example.

In two terminals from the repository root:
```powershell
npm run dev --workspace=server
npm run dev --workspace=client
```
Open the Vite URL (usually http://localhost:5173). The development server proxies /api requests to port 3001. The backend binds to localhost by default.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | /api/applications | List |
| GET | /api/applications/:id | Read one |
| POST | /api/applications | Create |
| PATCH | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

Required: company, position. Status defaults to saved and is constrained to the five supported states. Optional: jobUrl, location, appliedAt (ISO date or null), resumeVersion, notes. Mongoose manages timestamps. Invalid inputs return 400; missing records return 404; successful deletion returns 204.

## Demo screenshot

Actual local app with synthetic example records (not real job applications).

![CareerPilot job application tracker](docs/careerpilot-demo.png)

## Testing and demo

```powershell
npm test
npm run build
```

Latest verification: 3 UI and 4 API tests passed; Vite production build passed. The automated API suite uses an isolated in-memory database. Separate local MongoDB connection and real browser testing confirmed persistence, CRUD, successful form reset, filters and resume label. The local test database used an already-installed MongoDB 6 image to avoid a stalled download; the Docker instruction above recommends MongoDB 8 for a fresh local setup.

Suggested demo (use synthetic records only):
1. Add a sample application with status Applied and resume version Backend CV v2.
2. Check the Applied count, search by company, and filter by status.
3. Refresh to confirm the record remains in MongoDB.
4. Edit the application to Interviewing, then delete the disposable record.

## AI-assisted development

Code0 (the Frigga Cloud Labs VS Code extension) was used with the GitHub Copilot provider to plan and scaffold the MERN application. The project owner approved the plan and selected the working branch. ChatGPT/Genie was separately used for local integration checks, targeted review, regression fixes and documentation.

| Code0 activity | How it helped | Verification and outcome |
| --- | --- | --- |
| Repository and plan | Indexed the initial repository and proposed a MERN implementation plan | Owner reviewed and approved the plan, selected the existing branch |
| Backend scaffold | Generated Express routes and a Mongoose application model for CRUD | Assistant-assisted API checks against real local MongoDB confirmed CRUD and validation |
| Frontend scaffold | Generated React form, list, API adapter and styling | Assistant-assisted browser checks confirmed create/edit/delete and refresh persistence |
| Initial testing/build | Generated UI/API tests and ran the build workflow | Owner installed npm dependencies when Vitest was missing; the initial 5 tests and build passed. Additional regression tests were added separately with ChatGPT |

The owner should reproduce the demo and independently review the source before submission. The above describes actual tool-assisted activities and does not claim independent owner testing that has not occurred.

## Known limitations
This is a single-user local demo without authentication, authorization, public hosting, pagination, resume-file upload, or full resume-version history. The resume field is a label. Do not expose the API or enter sensitive job-search data on a public instance. MongoDB must be running. Automated tests use an isolated database, not production data.

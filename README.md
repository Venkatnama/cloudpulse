# CloudPulse — Cloud Incident Management System

![MERN Stack](https://img.shields.io/badge/Stack-MERN-6366F1)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248)
![Tests](https://img.shields.io/badge/Integration%20Tests-29%20Passed-success)

CloudPulse is a full-stack cloud incident management and analytics
application built using the MERN stack. It helps development and
DevOps teams report, investigate, prioritize and resolve service
incidents through a centralized dashboard.

The application provides incident lifecycle management, operational
analytics, searchable incident records, resolution history and
automated API integration testing.

## Table of Contents

- [Problem Statement](#problem-statement)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Screenshots](#application-screenshots)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [API Documentation](#api-documentation)
- [Analytics and Metrics](#analytics-and-metrics)
- [Automated Testing](#automated-testing)
- [AI Development Experience](#ai-development-experience)
- [Challenges and Solutions](#challenges-and-solutions)
- [Known Limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)
- [Author](#author)

## Problem Statement

Cloud-based applications depend on multiple interconnected
services, including databases, authentication systems, APIs,
storage services and payment gateways.

When failures occur, engineering teams need a structured way to
track incidents, assign responsibilities, investigate problems
and measure resolution performance.

CloudPulse addresses this problem by providing a centralized
platform for managing service incidents throughout their lifecycle.

## Features

### 1. Operational Dashboard

- Total incident count
- Open and investigating incidents
- Resolved incident count
- Active critical incident indicators
- Mean Time to Resolution (MTTR)
- Resolution rate
- Automatic dashboard refresh every 30 seconds while visible
- Loading skeletons and error handling

### 2. Incident Management

- Create, view, edit and delete incidents
- Assign incidents to engineers
- Categorize incidents by service
- Track incident severity
- Start investigations
- Resolve incidents with mandatory resolution notes
- Reopen previously resolved incidents
- View status history and timestamps

### 3. Search and Filtering

- Search by incident ID
- Search by incident title
- Search by service name
- Search by assigned engineer
- Filter by severity and status
- Combined filtering
- Server-side pagination
- Configurable rows per page

### 4. Analytics and Reporting

- Seven-day incident trends
- Severity distribution
- Incident status distribution
- Service-wise incident analysis
- Resolution performance comparison
- Recent activity timeline
- CSV export of analytics metrics

### 5. Validation and Error Handling

- Frontend form validation
- Backend request validation using Zod
- MongoDB ObjectId validation
- Centralized Express error handling
- Invalid request handling
- Confirmation dialogs for destructive actions
- Environment-based configuration

## Technology Stack

| Category                | Technologies                             |
| ----------------------- | ---------------------------------------- |
| Frontend                | React.js, Vite, JavaScript               |
| Styling                 | CSS3, CSS Variables                      |
| Routing                 | React Router DOM                         |
| Icons                   | Lucide React                             |
| Charts                  | Recharts                                 |
| Notifications           | React Hot Toast                          |
| HTTP Client             | Axios                                    |
| Backend                 | Node.js, Express.js                      |
| Database                | MongoDB Atlas                            |
| ODM                     | Mongoose                                 |
| Validation              | Zod                                      |
| Testing                 | Vitest, Supertest, mongodb-memory-server |
| Version Control         | Git and GitHub                           |
| AI Development          | CodeZero VS Code Extension with Codex    |
| Development Environment | Visual Studio Code                       |

## Application Screenshots

### Operational Dashboard

![CloudPulse Dashboard](screenshots/dashboard.png)

### Incident Trends and Severity Distribution

![Dashboard Charts](screenshots/charts.png)

### Service Overview and Recent Activity

![Service Overview](screenshots/services.png)

### Incident Management

![Incident Management](screenshots/incidents.png)

### Create Incident

![Create Incident](screenshots/create-incident.png)

### Advanced Analytics

![Advanced Analytics](screenshots/analytics.png)

### Automated Testing

![Integration Test Results](screenshots/tests.png)

The screenshots include synthetic demonstration incidents used
to illustrate application functionality.

## System Architecture

CloudPulse follows a layered client-server architecture.

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios API Services]
    B --> C[Express REST API]
    C --> D[Zod Validation Middleware]
    D --> E[Controllers]
    E --> F[Mongoose Models]
    E --> G[Analytics Service]
    G --> F
    F --> H[(MongoDB)]
```

### Frontend

The frontend uses reusable React components, custom hooks and
a centralized Axios configuration to communicate with backend APIs.

### Backend

The backend follows a modular architecture with separate routes,
controllers, validators, middleware, services and database models.

### Database

MongoDB stores incident information, severity levels, assigned
engineers, resolution notes, timestamps and status history.

MongoDB aggregation pipelines calculate dashboard metrics.

## Incident Lifecycle

```mermaid
flowchart TD
    A[Open] --> B[Investigating]
    A --> C[Resolved]
    B --> C
    C -->|Reopen| A
```

This diagram represents the intended user-interface workflow.

Each status change is recorded with a timestamp to maintain
an incident activity history.

## Project Structure

```text
CloudPulse/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── incidents/
│   │   │   └── layout/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 24 LTS or a compatible newer version
- npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Venkatnama/cloudpulse.git
cd cloudpulse
```

### 2. Install backend dependencies

```bash
cd server
npm ci
```

### 3. Configure backend environment variables

Create a `.env` file inside the `server` directory using
`.env.example` as a reference.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cloudpulse
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

For MongoDB Atlas, replace MONGO_URI with your own connection
string and configure the appropriate database network access.

Never commit actual database credentials to GitHub.

### 4. Start the backend

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### 5. Install frontend dependencies

Open another terminal from the project root.

```bash
cd client
npm ci
```

### 6. Configure frontend environment variables

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the frontend

```bash
npm run dev
```

Open the application:

http://localhost:5173

## Sample Database

The project includes a database seeding script that generates
24 demonstration incidents across multiple services, severity
levels and incident statuses.

Run the following command from the server directory.

```bash
npm run seed
```

The seeding script:

- Generates demonstration records with identifiable DEMO IDs.
- Creates historical incident timestamps.
- Includes open, investigating and resolved incidents.
- Preserves existing application records.
- Avoids inserting duplicate demonstration IDs on subsequent runs.
- Refuses to execute when NODE_ENV is set to production.

Use a dedicated development database for demonstration.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

| Method | Endpoint         | Description                     |
| ------ | ---------------- | ------------------------------- |
| GET    | `/health`        | Application health check        |
| POST   | `/incidents`     | Create an incident              |
| GET    | `/incidents`     | Retrieve incidents              |
| GET    | `/incidents/:id` | Retrieve an individual incident |
| PATCH  | `/incidents/:id` | Update an incident              |
| DELETE | `/incidents/:id` | Delete an incident              |
| GET    | `/analytics`     | Retrieve dashboard analytics    |

The `:id` parameter represents the MongoDB document ObjectId.

### Example request

```http
POST /api/incidents
Content-Type: application/json
```

```json
{
  "title": "Payment Gateway Failure",
  "description": "Customers are unable to complete transactions.",
  "service": "Payment Service",
  "severity": "Critical",
  "assignedTo": "Nama Venkata Sai"
}
```

### Query parameters

| Parameter | Example  | Purpose          |
| --------- | -------- | ---------------- |
| search    | Payment  | Keyword search   |
| severity  | Critical | Severity filter  |
| status    | Open     | Status filter    |
| page      | 1        | Page number      |
| limit     | 10       | Records per page |

### Example filtered request

```http
GET /api/incidents?severity=Critical&status=Open&page=1&limit=10
```

### HTTP response codes

| Status | Meaning                       |
| ------ | ----------------------------- |
| 200    | Successful request            |
| 201    | Incident created              |
| 400    | Invalid input                 |
| 404    | Resource or route unavailable |
| 500    | Internal server error         |

## Analytics and Metrics

### Mean Time to Resolution

MTTR measures the average elapsed time required to resolve incidents.

```text
MTTR = Total resolution duration / Number of resolved incidents
```

For example, incidents resolved in 10 and 30 minutes produce
an MTTR of 20 minutes.

CloudPulse calculates MTTR using the creation timestamp and
latest resolution timestamp for currently resolved incidents.

When no incidents are resolved, MTTR returns null.

### Resolution Rate

```text
Resolution Rate = (Resolved Incidents / Total Incidents) × 100
```

### Active Incidents

```text
Active Incidents = Open Incidents + Investigating Incidents
```

### Incident Trends

The application groups incident creation timestamps into seven
calendar days using the Asia/Kolkata timezone. Days without
incidents are represented by zero values.

## Automated Testing

CloudPulse uses Vitest, Supertest and mongodb-memory-server
for automated backend integration testing.

The tests use a separate temporary MongoDB instance to protect
existing application records.

### Run tests

From the server directory:

```bash
npm test
```

### Run detailed tests

```bash
npm test -- --reporter=verbose
```

The first execution may require an internet connection to
download the MongoDB testing binary.

### Recorded integration test results

| Test file         | Tests | Result |
| ----------------- | ----: | ------ |
| health.test.js    |     2 | Passed |
| incidents.test.js |    18 | Passed |
| queries.test.js   |     6 | Passed |
| analytics.test.js |     3 | Passed |
| Total             |    29 | Passed |

The recorded baseline suite passed in two consecutive runs,
taking 13.19 seconds and 14.60 seconds respectively.

### Tested functionality

- Health endpoint and unknown routes
- Incident creation and retrieval
- Input validation
- Incident updates and deletion
- Invalid and nonexistent identifiers
- Status transitions and history
- Resolution timestamp handling
- Reopening incidents
- Searching and filtering
- Pagination
- Resolution rate calculation
- MTTR calculation
- Empty database analytics
- Seven-day incident trends

The reported test pass rate applies to these integration tests.
Source-code coverage has not been measured.

### Frontend verification

From the client directory:

```bash
npm run lint
npm run build
```

## AI Development Experience

I used the CodeZero (Code0) VS Code extension with Codex during
development to understand the existing architecture, implement
automated tests and review application quality.

I also used ChatGPT for development guidance, implementation
assistance and debugging.

### Activity 1 — Application architecture analysis

**Objective**

Understand the relationships between frontend components,
backend controllers, API routes and database models.

**How Code0 helped**

Code0 inspected the project structure and explained how React,
Axios, Express, Mongoose and MongoDB interact.

It identified opportunities for improving automated testing,
maintainability and error handling.

**Independent verification**

I compared the architecture explanation with the existing
source files and manually tested backend endpoints using
PowerShell and the browser.

**Outcome**

I confirmed the main application request lifecycle and
identified automated integration testing as a priority.

### Activity 2 — Automated API integration testing

**Objective**

Establish repeatable tests for frontend-facing backend APIs
without modifying the application database.

**How Code0 helped**

Code0 generated integration tests using Vitest, Supertest
and mongodb-memory-server.

It created isolated database setup, test fixtures and tests
for incident management, validation, filtering and analytics.

**Independent verification**

I manually executed the initial two routing tests using
npm.cmd test and independently exercised the incident CRUD
and analytics workflows through PowerShell.

I reviewed the generated test results and compared the
analytics calculations with manually calculated values.

**Outcome**

Code0 reported 29 passing integration tests across four test
files in two consecutive executions.

### Activity 3 — Code quality and error-handling review

**Objective**

Identify potential application defects and opportunities
for improvement beyond the existing test cases.

**How Code0 helped**

Code0 performed a static review covering concurrent updates,
status transition validation, database failure handling,
resolution history and API response consistency.

**Independent verification**

I compared the recommendations with existing incident
workflows, including resolution, reopening and database
connectivity failures encountered during development.

**Outcome**

The review identified twelve potential improvements and
helped prioritize future reliability and consistency work.

The review itself did not modify production code.

## Challenges and Solutions

| Challenge                            | Solution                                                          |
| ------------------------------------ | ----------------------------------------------------------------- |
| MongoDB authentication failure       | Corrected database user credentials and environment configuration |
| MongoDB network connectivity         | Tested DNS, TCP connectivity and alternate network access         |
| Invalid API requests                 | Implemented Zod validation middleware                             |
| Repeated API calls during search     | Added debounced search and request cancellation                   |
| Database testing isolation           | Used mongodb-memory-server                                        |
| PowerShell npm execution restriction | Used npm.cmd for local test execution                             |
| Empty analytics datasets             | Added default values and zero-count chart categories              |

## Known Limitations

- Authentication and role-based authorization are not implemented.
- The system is intended for development and assessment demonstrations.
- The application does not automatically monitor real cloud infrastructure.
- Dashboard updates use periodic API polling.
- Service resolution percentages represent recorded incidents,
  rather than actual infrastructure uptime.
- Concurrent edits may require additional conflict handling.
- Demonstration data is synthetic.
- Production deployment requires additional security and
  operational configuration.

## Future Enhancements

- Authentication and role-based access control
- Optimistic concurrency protection
- Real-time updates using WebSockets
- SLA monitoring and escalation policies
- Email and Slack notifications
- Integration with cloud monitoring services
- Complete historical resolution records
- AI-assisted incident classification
- CI/CD integration
- Expanded frontend automated testing

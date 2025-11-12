# Run Locally: Bug Bounty Backend

This guide provides detailed instructions for setting up and running the Bug Bounty backend application on a fresh machine. It covers prerequisites, initial setup, running the application, interacting with it, and stopping procedures.

## 1. Prerequisites

Before you begin, ensure you have the following software installed on your system:

*   **Node.js**: The application is built with Node.js. We recommend using the latest LTS (Long Term Support) version. Node.js includes `npm` (Node Package Manager), which is used for managing project dependencies.
    *   Download from: [nodejs.org](https://nodejs.org/)
*   **Docker**: Docker is required to run the PostgreSQL database in an isolated container. This simplifies database setup and management.
    *   Download Docker Desktop from: [docker.com](https://www.docker.com/)
    *   After installation, ensure the Docker daemon/service is running.
*   **Git (Optional but Recommended)**: If you need to clone the codebase from a Git repository.
    *   Download from: [git-scm.com](https://git-scm.com/)

## 2. Initial Setup

Follow these steps to configure the backend application for the first time. All commands should be executed from within the `bugbounty/back-end/` directory of the project.

### 2.1. Obtain the Codebase

If you haven't already, clone the repository or download the source code and navigate to the backend directory:
```bash
# Example if cloning:
git clone https://github.com/CS320-Group-8/BugBounty.git --recurse-submodules
cd BugBounty/back-end

# If you already have the code, navigate to the correct directory:
cd path/to/your/project/bugbounty/back-end
```

### 2.2. Install Dependencies

Install the project's dependencies as defined in `package.json`:
```bash
npm install
```
This command will download and install all necessary libraries, including Express.js, Prisma, and TypeScript.

### 2.3. Configure Environment Variables

The application requires a `.env` file to store sensitive configuration like the database connection string.

1.  Create a `.env` file in the `bugbounty/back-end/` directory. You can do this by copying the example file:
    ```bash
    cp .env.example .env
    ```
2.  The `.env` file should contain the `DATABASE_URL`. The default content from `.env.example` is usually sufficient for local setup:
    ```env
    DATABASE_URL="postgresql://admin:secret@localhost:5432/mydb"
    ```
    *   `admin`: The username for the PostgreSQL database.
    *   `secret`: The password for the PostgreSQL database user.
    *   `localhost:5432`: The host and port where the PostgreSQL server will be accessible. `5432` is the default PostgreSQL port.
    *   `mydb`: The name of the database to be used by the application.

    These credentials must match the ones used when initializing the Docker container for PostgreSQL.

### 2.4. Initialize Dockerized PostgreSQL Database

This step sets up a PostgreSQL database instance running inside a Docker container.

1.  Run the following command to download the `postgres` image (if not already downloaded) and start a new container named `bug-bounty-pg`:
    ```bash
    docker run --name bug-bounty-pg -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=mydb -p 5432:5432 -d postgres
    ```
    Let's break down this command:
    *   `docker run`: Command to create and start a new container.
    *   `--name bug-bounty-pg`: Assigns a recognizable name to the container.
    *   `-e POSTGRES_USER=admin`: Sets an environment variable within the container, defining the database superuser.
    *   `-e POSTGRES_PASSWORD=secret`: Sets the password for the database superuser.
    *   `-e POSTGRES_DB=mydb`: Specifies the name of the default database to be created when the container starts.
    *   `-p 5432:5432`: Maps port `5432` on your host machine to port `5432` inside the container. This allows the backend application (running on your host) to connect to the PostgreSQL instance (running in Docker).
    *   `-d`: Runs the container in detached mode (in the background).
    *   `postgres`: Specifies the official PostgreSQL image to use from Docker Hub.

2.  **Verify the container is running:**
    You can check if the container started successfully by listing active Docker containers:
    ```bash
    docker ps
    ```
    You should see `bug-bounty-pg` in the list with status "Up".

### 2.5. Initialize Database Schema

With the PostgreSQL container running, you need to create the database tables based on your Prisma schema (`back-end/src/prisma/schema.prisma`).

Run the following command:
```bash
npm run updatedb
```
This script, as defined in `package.json`, executes:
`npx prisma db push --force-reset && npx prisma generate`

*   `npx prisma db push --force-reset`: This command drops the existing database synchronizes your database schema with your Prisma schema.
*   `npx prisma generate`: This command generates the Prisma Client, which is a type-safe database client tailored to your schema. This needs to be run whenever your `schema.prisma` file changes.


## 3. Running the Application

Once the initial setup is complete, or if you are returning to run an already set up application:

### 3.1. Ensure Docker Container is Running

If the `bug-bounty-pg` Docker container was stopped (e.g., after a machine restart or manually), you need to restart it:
```bash
docker start bug-bounty-pg
```
You can check its status with `docker ps`. If it's not listed, and you are sure it was created previously, this command will start it.

### 3.2. Build the Application

The backend is written in TypeScript and needs to be compiled into JavaScript before it can be run by Node.js.
```bash
npm run build
```
This command executes `tsc --build` (as per `package.json`), which compiles the TypeScript files from the `src` directory and outputs the JavaScript files to the `dist` directory.

### 3.3. Start the Server

Run the compiled application:
```bash
npm run dev
```
This command executes `node dist/server.js`. The server will start, and you should see a confirmation message in your console:
```
Bug Bounty backend listening at: http://localhost:3002
```
The API is now running and accessible at `http://localhost:3002`.

## 4. Database Data Management

### 4.1. Backing Up Your Data

If you have created data in your application that you want to preserve, you can use the included export utility to save all your database records as JSON files:

```bash
npm run export-data
```

This command compiles and runs the export script, which:
- Creates a `data-export` directory in your back-end folder
- Exports all database tables (users, projects, bug tickets, discussions, etc.) as separate JSON files
- Displays a summary of how many records were exported from each table

The exported files will be saved in `back-end/data-export/` and can be committed to version control or stored elsewhere as a backup.

### 4.2. Restoring Data (Optional)

To restore data from a previous backup:

1. Ensure your database schema is initialized (using `npm run updatedb` as described in section 2.5)
2. If you have a `data-export` directory with JSON files from a previous export, you can create an import script:

```typescript
// src/import-data.ts
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting data import...');
  
  const exportDir = path.join(__dirname, '../data-export');
  if (!fs.existsSync(exportDir)) {
    console.error(`Export directory not found: ${exportDir}`);
    return;
  }
  
  try {
    // Import users first (they're referenced by other tables)
    const usersFile = path.join(exportDir, 'users.json');
    if (fs.existsSync(usersFile)) {
      const users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
      for (const user of users) {
        await prisma.user.upsert({
          where: { clerkId: user.clerkId },
          update: user,
          create: user,
        });
      }
      console.log(`Imported ${users.length} users`);
    }
    
    // Import projects
    const projectsFile = path.join(exportDir, 'projects.json');
    if (fs.existsSync(projectsFile)) {
      const projects = JSON.parse(fs.readFileSync(projectsFile, 'utf-8'));
      for (const project of projects) {
        await prisma.projectPost.upsert({
          where: { id: project.id },
          update: project,
          create: project,
        });
      }
      console.log(`Imported ${projects.length} projects`);
    }
    
    // Import bug tickets
    const bugTicketsFile = path.join(exportDir, 'bug-tickets.json');
    if (fs.existsSync(bugTicketsFile)) {
      const bugTickets = JSON.parse(fs.readFileSync(bugTicketsFile, 'utf-8'));
      for (const ticket of bugTickets) {
        await prisma.bugTicket.upsert({
          where: { id: ticket.id },
          update: ticket,
          create: ticket,
        });
      }
      console.log(`Imported ${bugTickets.length} bug tickets`);
    }
    
    // Import report tickets
    const reportTicketsFile = path.join(exportDir, 'report-tickets.json');
    if (fs.existsSync(reportTicketsFile)) {
      const reportTickets = JSON.parse(fs.readFileSync(reportTicketsFile, 'utf-8'));
      for (const ticket of reportTickets) {
        await prisma.reportTicket.upsert({
          where: { id: ticket.id },
          update: ticket,
          create: ticket,
        });
      }
      console.log(`Imported ${reportTickets.length} report tickets`);
    }
    
    // Import discussions last (they may reference other tables)
    const discussionsFile = path.join(exportDir, 'discussions.json');
    if (fs.existsSync(discussionsFile)) {
      const discussions = JSON.parse(fs.readFileSync(discussionsFile, 'utf-8'));
      // Sort by ID to ensure parent threads are created before child threads
      discussions.sort((a, b) => a.id - b.id);
      
      for (const discussion of discussions) {
        await prisma.discussionResponse.upsert({
          where: { id: discussion.id },
          update: discussion,
          create: discussion,
        });
      }
      console.log(`Imported ${discussions.length} discussions`);
    }
    
    console.log('Data import completed successfully!');
  } catch (error) {
    console.error('Error importing data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
```

3. Add the import script to your package.json:

```json
{
  "scripts": {
    "import-data": "tsc && node dist/import-data.js"
  }
}
```

4. Run the import command:

```bash
npm run import-data
```

This will restore all your data from the JSON files into your database, preserving IDs and relationships.

## 5. Stopping the Application

To stop the application, you can use the following command:
```bash
npm run stop
```
This command stops the Node.js server.
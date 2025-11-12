# Run Locally: Bug Bounty Frontend

This guide provides detailed instructions for setting up and running the Bug Bounty frontend application on a fresh machine. It covers prerequisites, initial setup, running the application, interacting with it, and stopping procedures.

## 1. Prerequisites

Before you begin, ensure you have the following software installed on your system:

*   **Node.js**: The application is built with Next.js, which runs on Node.js. We recommend using the latest LTS (Long Term Support) version. Node.js includes `npm` (Node Package Manager), which is used for managing project dependencies.
    *   Download from: [nodejs.org](https://nodejs.org/)
*   **Git (Optional but Recommended)**: If you need to clone the main BugBounty repository (which includes this frontend as a submodule) or update the submodule.
    *   Download from: [git-scm.com](https://git-scm.com/)
*   **A Modern Web Browser**: Such as Chrome, Firefox, Safari, or Edge, to view and interact with the application.

## 2. Initial Setup

Follow these steps to configure the frontend application for the first time. All commands should be executed from within the `bugbounty/front-end/` directory of the project.

### 2.1. Obtain the Codebase

The frontend is a submodule of the main `BugBounty` repository.

1.  **If you are cloning the main repository for the first time:**
    Use the `--recurse-submodules` flag to clone the main repository and initialize/update all submodules (including the frontend) in one step:
    ```bash
    git clone https://github.com/CS320-Group-8/BugBounty.git --recurse-submodules
    cd BugBounty/front-end
    ```

2.  **If you have already cloned the main repository without initializing submodules:**
    Navigate to the main repository directory and initialize/update the submodules:
    ```bash
    cd path/to/your/BugBounty
    git submodule update --init --recursive
    cd front-end
    ```

3.  **If you already have the code and submodules initialized:**
    Navigate to the frontend directory:
    ```bash
    cd path/to/your/project/bugbounty/front-end
    ```

### 2.2. Install Dependencies

Install the project's dependencies as defined in `package.json`:
```bash
npm install
```
This command will download and install all necessary libraries, including Next.js, React, Tailwind CSS, and other dependencies.

### 2.3. Configure Environment Variables

The frontend application may require environment variables, particularly for connecting to the backend API. Next.js uses `.env.local` for local environment variables.

1.  Create a `.env.local` file in the `bugbounty/front-end/` directory.
    You can do this by copying an example file if one exists (e.g., `.env.example`), or create it manually. For this guide, we'll assume you need to define the backend API URL.
    ```bash
    # If .env.example exists:
    cp .env.example .env.local

    # Otherwise, create .env.local manually and add the following:
    touch .env.local
    ```

2.  Open `.env.local` and add the necessary environment variables. The most common one will be the URL for the backend API. Based on your backend guide, the backend runs on `http://localhost:3002`.
    ```env
    NEXT_PUBLIC_API_URL="http://localhost:3002"
    CLERK_SECRET_KEY=YOUR_KEY_HERE

    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_cGV0LWlndWFuYS00My5jbGVyay5hY2NvdW50cy5kZXYk

    NEXT_PUBLIC_CLERK_SIGN_IN_URL=/signin
    NEXT_PUBLIC_CLERK_SIGN_UP_URL=/signup
    NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
    NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

    NEXT_PUBLIC_CLERK_SIGN_IN_CALLBACK_URL=http://localhost:3000/signin/sso-callback
    NEXT_PUBLIC_CLERK_SIGN_UP_CALLBACK_URL=http://localhost:3000/signup/sso-callback
    ```
    *   `NEXT_PUBLIC_API_URL`: This variable will be used by the frontend to know where to send API requests. The `NEXT_PUBLIC_` prefix is important for Next.js to expose the variable to the browser-side JavaScript.

    **Note:** Ensure this URL matches where your backend application is actually running.

## 3. Running the Application

Once the initial setup is complete, or if you are returning to run an already set up application:

### 3.1. Ensure Backend Application is Running

The frontend application relies on the backend API for its data and functionality. Before starting the frontend, **ensure that the Bug Bounty backend application is running**.
Refer to the "Run Locally: Bug Bounty Backend" guide:
1.  Ensure the `bug-bounty-pg` Docker container (PostgreSQL) is running.
2.  Build and start the backend server (typically `npm run build` then `npm run dev` in the `bugbounty/back-end/` directory).
    It should be accessible at `http://localhost:3002` (or the URL configured in `NEXT_PUBLIC_API_URL`).

### 3.2. Start the Development Server

With the backend running and dependencies installed, start the Next.js development server:
```bash
npm run dev
```
This command (from `package.json`: `next dev`) compiles the application and starts a development server with hot-reloading. You should see output similar to this in your console:
```
✓ Ready in T ms
○ Compiling / ...
✓ Compiled / in S ms (XYZ modules)
○ Compiling /_error ...
✓ Compiled /_error in Z ms (ABC modules)
> Ready on http://localhost:3000
```
The frontend application is now typically running and accessible at `http://localhost:3000`.

## 4. Interacting with the Application

Once the development server is running:

1.  Open your web browser.
2.  Navigate to `http://localhost:3000` (or the URL shown in your console if different).

You should see the Bug Bounty frontend application. You can now interact with it, submit bug reports, view vulnerabilities, etc., which will communicate with your locally running backend.

## 5. Stopping the Application

To stop the frontend development server:

1.  Go to the terminal window where `npm run dev` is running.
2.  Press `Ctrl+C`.
3.  You may be prompted to confirm; type `y` and press Enter if necessary.

This will shut down the Next.js development server. Remember to also stop the backend application and the Docker container if you are done working with the entire system.

# Firebase Studio - Nexus Launchpad

This is a Next.js starter project for a student-mentor startup incubator platform, built in Firebase Studio.

## Getting Started Locally

To run this project on your local machine, follow these steps:

1.  **Install Dependencies:**
    Open your terminal in the project's root directory and run your preferred package manager's install command.

    Using `npm`:
    ```bash
    npm install
    ```
    
    Using `bun`:
    ```bash
    bun install
    ```

2.  **Set Up Environment Variables:**
    Create a file named `.env.local` in the root of your project. You will need to get your Firebase project configuration keys from the Firebase Console and add them to this file.
    
    Go to **Firebase Console > Project Settings > General > Your apps > SDK setup and configuration** and copy the config values.
    
    Your `.env.local` file should look like this:

    ```
    NEXT_PUBLIC_FIREBASE_API_KEY="YOUR_API_KEY"
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="YOUR_AUTH_DOMAIN"
    NEXT_PUBLIC_FIREBASE_PROJECT_ID="YOUR_PROJECT_ID"
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="YOUR_STORAGE_BUCKET"
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="YOUR_MESSAGING_SENDER_ID"
    NEXT_PUBLIC_FIREBASE_APP_ID="YOUR_APP_ID"
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="YOUR_MEASUREMENT_ID"
    ```

3.  **Run the Development Server:**
    Once the dependencies are installed and environment variables are set, run the `dev` command.

    Using `npm`:
    ```bash
    npm run dev
    ```

    Using `bun`:
    ```bash
    bun run dev
    ```

The application will now be running on [http://localhost:9002](http://localhost:9002).

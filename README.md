# Boarding Genius

This is a Next.js application called "Boarding Genius" built with Firebase Studio. The app generates an optimal boarding sequence for bus passengers to minimize boarding time.

## Features

- **CSV Upload & Manual Entry**: Users can input booking data by uploading a CSV file or entering it manually.
- **Boarding Sequence Generation**: The system processes the data and generates a boarding sequence based on the farthest seat and booking ID.
- **Results Display**: The generated sequence is displayed in a clear and easy-to-read table.
- **Save & View History**: Users can save the generated sequences to Firebase Firestore and view past results.

## Getting Started

Follow these steps to set up and run the project locally.

### 1. Prerequisites

- Node.js (v18 or later)
- npm or yarn

### 2. Install Dependencies

Clone the repository and install the dependencies:

```bash
npm install
```

### 3. Set Up Firebase

1.  **Create a Firebase Project**: Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2.  **Create a Web App**: In your Firebase project dashboard, click the `</>` icon to add a new Web App.
3.  **Get Firebase Config**: After creating the app, you'll see your Firebase configuration. Copy these credentials.
4.  **Set Environment Variables**: Create a file named `.env.local` in the root of the project by copying the example file:
    ```bash
    cp .env.local.example .env.local
    ```
    Paste your Firebase config credentials into `.env.local`.
5.  **Set up Firestore**:
    - In the Firebase Console, go to the **Firestore Database** section in the left-hand menu.
    - Click **Create database**.
    - Choose **Start in production mode**.
    - Select a Firestore location.
    - Click **Enable**.
6.  **Set Firestore Rules**:
    - In the Firestore Database section, go to the **Rules** tab.
    - Copy the contents of the `firestore.rules` file from this project.
    - Paste the rules into the editor and click **Publish**.

### 4. Run the Development Server

Once your environment variables are set, you can run the app:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

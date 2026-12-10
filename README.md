# Blueprint – Indoor Building Navigation System

Blueprint is a web-based indoor navigation and building management system designed to help visitors find locations inside large buildings. It also allows building professionals to manage building information, floors, rooms and floor plans.

## Features

- User registration and login using Firebase Authentication.
- Visitor and professional user roles.
- Building management and floor-plan uploads.
- Floor and room management.
- Interactive 2D indoor navigation with corridor-based route calculation.
- 3D building exploration.
- Blueprint AI assistant powered by OpenRouter.
- Light and dark mode.
- Responsive user interface.
- Contact page for developer inquiries.

## Technologies Used

**Frontend**
- React
- JavaScript
- Tailwind CSS
- React Router
- Lucide React
- Three.js

**Backend and Services**
- Firebase Authentication
- Cloud Firestore
- OpenRouter API
- Vercel Serverless Functions

**Development and Deployment**
- Vite
- Git and GitHub
- Vercel
-

## Project Structure

```text
blueprint/
│
├── api/
│   └── ask.js
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   │
│   ├── features/
│   │   ├── authentication/
│   │   │   └── AuthContext.jsx
│   │   └── theme/
│   │       └── ThemeContext.jsx
│   │
│   ├── firebase/
│   │   └── firebase.js
│   │
│   ├── layouts/
│   │   └── PublicLayout.jsx
│   │
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── ExploreBuildings.jsx
│   │   ├── LoginRegister.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── BuildingManagement.jsx
│   │   ├── UploadFloorPlans.jsx
│   │   ├── FloorNavigation.jsx
│   │   ├── ThreeDExplorer.jsx
│   │   ├── AskBlueprint.jsx
│   │   ├── TechnicalPlans.jsx
│   │   └── Contact.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env.local
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── README.md
```

*Note: The structure above highlights the main project files and folders.*

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project folder

```bash
cd blueprint
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory and add your Firebase configuration and OpenRouter API key.

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

OPENROUTER_API_KEY=your_openrouter_api_key
```

Replace the example values with your actual credentials.

**Important:** Never upload `.env.local` or expose your API keys on GitHub. The OpenRouter key is used by the server-side API function.

### 5. Start the development server

For normal frontend development:

```bash
npm run dev
```

To test the website together with the Vercel API function locally:

```bash
npx vercel dev
```

### 6. Build the project

```bash
npm run build
```

## Firebase Configuration

To use Blueprint:

1. Create a Firebase project.
2. Enable Email/Password Authentication.
3. Create a Cloud Firestore database.
4. Configure the Firestore security rules.
5. Add your Firebase configuration to `.env.local`.
6. Set up the required user, building, floor and room collections.

Professional access is assigned through the user's Firestore profile.

## AI Configuration

Blueprint AI uses the OpenRouter API through a server-side Vercel function located in `api/ask.js`.

Add `OPENROUTER_API_KEY` to your Vercel environment variables. Do not expose this key in frontend code.

## Deployment

Blueprint is deployed using Vercel.

1. Push the project to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure the required environment variables.
4. Deploy the project.
5. Test authentication, Firestore operations, navigation and the AI assistant.

## Learning Outcomes

Through this project, I gained practical experience in:

- Building reusable React components.
- Managing application state using React Hooks and Context.
- Implementing authentication and role-based access.
- Connecting a frontend application to Firebase.
- Performing database operations using Firestore.
- Implementing interactive 2D and 3D navigation.
- Integrating an AI service through an API.
- Deploying a React application.

## Developer

**Project:** Blueprint – Indoor Building Navigation System

**Contact:** Blueprint@gmail.com
# CampusHub Frontend

React 19 + Vite frontend for **CampusHub — Student Academic Management System**.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional environment configuration:
   ```bash
   cp .env.example .env
   ```
   Leave `VITE_API_BASE_URL` blank locally to use the Vite `/api` proxy to `http://localhost:5000`, or point it to your deployed backend API URL.
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build production bundle:
   ```bash
   npm run build
   ```

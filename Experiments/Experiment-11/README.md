# Experiment 11: React Components, Props, State, Hooks, Routing, and Forms

## Objective
To demonstrate core React concepts — reusable functional components with props, `useState` and `useEffect` hooks, controlled form validation, and client-side navigation using React Router — illustrated directly with CampusHub modules and an isolated example component.

## Technologies Used
- React 19
- React Router v7
- Vite

## Source Code
- Standalone component example: [CourseCardExample.jsx](./CourseCardExample.jsx)
- Production implementation inside CampusHub:
  - Components & Props: [StatusBadge.jsx](../../campushub/frontend/src/components/common/StatusBadge.jsx)
  - State, Hooks & Controlled Forms: [CourseFormModal.jsx](../../campushub/frontend/src/components/courses/CourseFormModal.jsx)
  - Routing & Protected Layouts: [App.jsx](../../campushub/frontend/src/App.jsx)

## Procedure
1. Inspect `CourseCardExample.jsx` to see props destructuring, controlled search state, and `useEffect` document title sync.
2. Start `campushub/frontend` with `npm run dev` to test live React Router transitions, controlled forms, and hooks.

## Expected Output
- Controlled inputs update state cleanly without full-page reloads.
- React Router switches views (`/dashboard`, `/courses`, `/assignments`) while keeping the sidebar shell mounted.

## Verification Instructions
Run `npm run lint` and `npm run build` inside `campushub/frontend` to verify React JSX compilation and hook dependency checks.

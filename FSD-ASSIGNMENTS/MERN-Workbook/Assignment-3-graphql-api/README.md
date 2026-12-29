# Assignment 3 — Basic GraphQL API using Express

## Objective
Build a GraphQL API using Express (`express@4`), `graphql@15`, and `express-graphql@0.12` supporting `hello`, `students`, `student(id)` queries and the `addStudent` mutation extension.

## Technologies Used
- Express.js 4
- GraphQL & `express-graphql` (GraphiQL interactive UI enabled)

## Execution
```bash
npm install
node server.js
```
Open http://localhost:4000/graphql in your browser and run queries or mutations:
```graphql
{ hello }
{ students { id name course } }
{ student(id: "1") { name course } }
mutation { addStudent(name: "Rehan", course: "CSE") { id name course } }
```

## Verification
```bash
npm test
```

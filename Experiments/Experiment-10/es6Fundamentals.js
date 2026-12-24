// Experiment 10A: JavaScript ES6+ Fundamentals (Node.js runnable)

const subjects = [
  { code: "KCS-301", title: "Data Structures", credits: 4, gradePoints: 9 },
  { code: "KFS-302", title: "Full Stack Dev", credits: 4, gradePoints: 10 },
  { code: "KCS-303", title: "Computer Org", credits: 3, gradePoints: 8 },
];

// Filter high-credit subjects using destructuring
const coreSubjects = subjects
  .filter(({ credits }) => credits >= 4)
  .map(({ code, title }) => `${code}: ${title}`);

// Compute weighted SGPA using reduce
const totals = subjects.reduce(
  (acc, { credits, gradePoints }) => ({
    creditSum: acc.creditSum + credits,
    weightedSum: acc.weightedSum + credits * gradePoints,
  }),
  { creditSum: 0, weightedSum: 0 }
);

const sgpa = (totals.weightedSum / totals.creditSum).toFixed(2);

console.log("Core 4-Credit Subjects:", coreSubjects);
console.log("Calculated SGPA:", sgpa);

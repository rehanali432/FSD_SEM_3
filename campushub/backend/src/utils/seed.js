import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import env, { validateRuntimeEnv } from "../config/env.js";
import { connectDatabase } from "../config/db.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Task from "../models/Task.js";
import StudyResource from "../models/StudyResource.js";

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export async function seedSampleData() {
  let admin = await User.findOne({ email: "admin@campushub.edu" });
  if (!admin) {
    admin = await User.create({
      name: "Dr. Meera Kulkarni",
      email: "admin@campushub.edu",
      passwordHash: await User.hashPassword("Admin@123"),
      role: "admin",
      rollNumber: "FAC-CSE-04",
      department: "Computer Science & Engineering",
      semester: 3,
      bio: "Academic coordinator and Full Stack Development instructor.",
    });
  }

  let student = await User.findOne({ email: "student@campushub.edu" });
  if (!student) {
    student = await User.create({
      name: "Rehan Ali",
      email: "student@campushub.edu",
      passwordHash: await User.hashPassword("Student@123"),
      role: "student",
      rollNumber: "25B01010826",
      department: "Computer Science & Engineering",
      semester: 3,
      bio: "Semester 3 CSE student building full-stack web applications.",
    });
  }

  const existingCourses = await Course.countDocuments();
  if (existingCourses > 0) {
    return { seeded: false, message: "Database already contains academic records." };
  }

  const courses = await Course.insertMany([
    {
      code: "KCS-301",
      title: "Data Structures & Algorithms",
      instructor: "Prof. Arvind Verma",
      credits: 4,
      semester: 3,
      colorTag: "#14534D",
      syllabusSummary:
        "Linked lists, stacks, queues, binary search trees, AVL balancing, graph traversals, and asymptotic complexity.",
      isSharedCatalog: true,
      createdBy: admin._id,
    },
    {
      code: "KFS-302",
      title: "Full Stack Web Development",
      instructor: "Dr. Meera Kulkarni",
      credits: 4,
      semester: 3,
      colorTag: "#1D4ED8",
      syllabusSummary:
        "Semantic HTML/CSS, async JavaScript, Node.js HTTP/Express APIs, MongoDB schemas, React state & authentication.",
      isSharedCatalog: true,
      createdBy: admin._id,
    },
    {
      code: "KCS-303",
      title: "Computer Organization & Architecture",
      instructor: "Prof. Sanjay Mishra",
      credits: 3,
      semester: 3,
      colorTag: "#B45309",
      syllabusSummary:
        "Instruction cycle, pipelining, cache mapping, virtual memory, and RISC vs CISC architecture.",
      isSharedCatalog: true,
      createdBy: admin._id,
    },
    {
      code: "KAS-304",
      title: "Discrete Structures & Logic",
      instructor: "Dr. Neha Kapoor",
      credits: 3,
      semester: 3,
      colorTag: "#7C2D12",
      syllabusSummary:
        "Propositional logic, relations, posets, recurrence relations, and graph isomorphism.",
      isSharedCatalog: false,
      createdBy: student._id,
    },
  ]);

  const [dsa, fsd, coa, discrete] = courses;

  const assignments = await Assignment.insertMany([
    {
      title: "Implement AVL Tree Rotations & Traversal",
      description:
        "Write C++/Java or JS implementations for LL, RR, LR, and RL rotations along with height verification tests.",
      course: dsa._id,
      createdBy: admin._id,
      dueDate: daysFromNow(1),
      maxMarks: 25,
      priority: "high",
      resourceUrl: "https://visualgo.net/en/bst",
    },
    {
      title: "Build REST API with Express & Input Validation",
      description:
        "Design modular Express routes, controllers, error middleware, and test all CRUD endpoints using Postman.",
      course: fsd._id,
      createdBy: admin._id,
      dueDate: daysFromNow(4),
      maxMarks: 50,
      priority: "high",
      resourceUrl: "https://expressjs.com/en/guide/routing.html",
    },
    {
      title: "Cache Mapping Numerical Worksheet",
      description:
        "Solve direct-mapped, 2-way set-associative, and fully associative cache address breakdown problems.",
      course: coa._id,
      createdBy: admin._id,
      dueDate: daysFromNow(-1),
      maxMarks: 20,
      priority: "medium",
    },
    {
      title: "Recurrence Relations & Master Theorem Set",
      description:
        "Complete problem sheet 4 covering homogeneous recurrences and asymptotic tree proofs.",
      course: discrete._id,
      createdBy: student._id,
      dueDate: daysFromNow(8),
      maxMarks: 30,
      priority: "low",
    },
    {
      title: "Node.js Async Event Loop Lab Report",
      description:
        "Document execution ordering across process.nextTick, Promise microtasks, setTimeout, and setImmediate.",
      course: fsd._id,
      createdBy: admin._id,
      dueDate: daysFromNow(-4),
      maxMarks: 20,
      priority: "medium",
    },
  ]);

  await Submission.create({
    assignment: assignments[4]._id,
    student: student._id,
    submissionText:
      "Verified execution order locally with Node 24: nextTick runs before microtasks, followed by timer/check queues.",
    attachmentUrl: "https://github.com/rehanali432/FSD_SEM_3",
    status: "graded",
    score: 18,
    feedback: "Clear trace output and accurate explanation of microtask queue draining.",
    gradedBy: admin._id,
    submittedAt: daysFromNow(-5),
  });

  await Task.insertMany([
    {
      user: student._id,
      course: dsa._id,
      title: "Trace LR double rotation edge cases before lab submission",
      priority: "high",
      dueDate: daysFromNow(1),
      completed: false,
    },
    {
      user: student._id,
      course: fsd._id,
      title: "Export Postman environment variables for Express testing",
      priority: "medium",
      dueDate: daysFromNow(2),
      completed: false,
    },
    {
      user: student._id,
      course: coa._id,
      title: "Revise 4-stage pipeline hazard stalls",
      priority: "medium",
      dueDate: daysFromNow(3),
      completed: false,
    },
    {
      user: student._id,
      course: discrete._id,
      title: "Summarize equivalence relation proof templates",
      priority: "low",
      completed: true,
      completedAt: daysFromNow(-1),
    },
  ]);

  await StudyResource.insertMany([
    {
      user: student._id,
      course: fsd._id,
      title: "Express Middleware & JWT Checklist",
      type: "cheatsheet",
      content:
        "1. Parse JSON body with express.json().\n2. Verify Bearer JWT in protect middleware.\n3. Check resource ownership or role before mutating records.\n4. Forward operational errors through next(err) to centralized errorHandler.",
      tags: ["express", "jwt", "backend"],
      isPinned: true,
    },
    {
      user: student._id,
      course: dsa._id,
      title: "Tree Traversal Time & Space Summary",
      type: "note",
      content:
        "Inorder on BST yields sorted order in O(n) time and O(h) recursion stack space. Balanced AVL guarantees h = O(log n).",
      tags: ["trees", "avl", "complexity"],
      isPinned: true,
    },
    {
      user: student._id,
      course: fsd._id,
      title: "MDN HTTP Status Codes Quick Guide",
      type: "link",
      content: "Reference sheet for 200, 201, 400, 401, 403, 404, 409, and 500 responses.",
      resourceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status",
      tags: ["http", "rest"],
      isPinned: false,
    },
  ]);

  return { seeded: true, message: "Sample semester records seeded successfully." };
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  validateRuntimeEnv();
  connectDatabase(env.mongoUri)
    .then(() => seedSampleData())
    .then((result) => {
      console.log(result.message);
      return mongoose.disconnect();
    })
    .catch((err) => {
      console.error("Seed error:", err.message);
      process.exit(1);
    });
}

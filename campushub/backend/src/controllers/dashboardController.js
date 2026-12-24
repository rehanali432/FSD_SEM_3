import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Task from "../models/Task.js";
import StudyResource from "../models/StudyResource.js";
import { computeAssignmentStatus } from "./assignmentController.js";

export async function getDashboardSummary(req, res) {
  const now = new Date();
  const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const courseFilter =
    req.user.role === "admin"
      ? {}
      : { $or: [{ createdBy: req.user._id }, { isSharedCatalog: true }] };

  const [courses, openTasks, recentResources] = await Promise.all([
    Course.find(courseFilter).sort({ semester: 1, code: 1 }),
    Task.find({ user: req.user._id, completed: false })
      .sort({ dueDate: 1, createdAt: -1 })
      .limit(6)
      .populate("course", "code title colorTag"),
    StudyResource.find({ user: req.user._id })
      .sort({ isPinned: -1, updatedAt: -1 })
      .limit(4)
      .populate("course", "code title colorTag"),
  ]);

  const courseIds = courses.map((c) => c._id);

  const [assignments, mySubmissions, openTasksTotal] = await Promise.all([
    courseIds.length > 0
      ? Assignment.find({ course: { $in: courseIds }, isPublished: true })
          .sort({ dueDate: 1 })
          .populate("course", "code title colorTag semester")
      : [],
    Submission.find({ student: req.user._id }),
    Task.countDocuments({ user: req.user._id, completed: false }),
  ]);

  const submissionMap = new Map(
    mySubmissions.map((sub) => [sub.assignment.toString(), sub])
  );

  const agenda = {
    overdue: [],
    dueSoon: [],
    upcoming: [],
  };

  const courseStatsMap = new Map();
  let pendingAssignmentsCount = 0;
  let dueThisWeekCount = 0;

  for (const item of assignments) {
    const sub = submissionMap.get(item._id.toString()) || null;
    const status = computeAssignmentStatus(item, sub, now);
    const due = new Date(item.dueDate);
    const courseId = item.course?._id?.toString();

    if (!sub) {
      pendingAssignmentsCount += 1;
      if (due >= now && due <= in7Days) {
        dueThisWeekCount += 1;
      }

      if (courseId) {
        const existingStats = courseStatsMap.get(courseId) || {
          pendingCount: 0,
          nextDeadline: null,
        };
        existingStats.pendingCount += 1;
        if (!existingStats.nextDeadline || due < new Date(existingStats.nextDeadline)) {
          existingStats.nextDeadline = item.dueDate;
        }
        courseStatsMap.set(courseId, existingStats);
      }

      const payload = {
        ...item.toObject(),
        mySubmission: null,
        computedStatus: status,
      };

      if (due < now) {
        agenda.overdue.push(payload);
      } else if (due <= in48Hours) {
        agenda.dueSoon.push(payload);
      } else {
        agenda.upcoming.push(payload);
      }
    }
  }

  const courseLedger = courses.map((course) => {
    const stats = courseStatsMap.get(course._id.toString()) || {
      pendingCount: 0,
      nextDeadline: null,
    };
    return {
      ...course.toObject(),
      pendingCount: stats.pendingCount,
      nextDeadline: stats.nextDeadline,
    };
  });

  res.json({
    success: true,
    data: {
      summary: {
        coursesCount: courses.length,
        pendingAssignmentsCount,
        dueThisWeekCount,
        overdueCount: agenda.overdue.length,
        openTasksCount: openTasksTotal,
        submittedCount: mySubmissions.length,
      },
      agenda: {
        overdue: agenda.overdue.slice(0, 6),
        dueSoon: agenda.dueSoon.slice(0, 6),
        upcoming: agenda.upcoming.slice(0, 8),
      },
      courses: courseLedger,
      tasks: openTasks,
      resources: recentResources,
    },
  });
}

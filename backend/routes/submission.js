import express from "express";
import Submission from "../models/submission.js";
import Assignment from "../models/assignment.js";
import Course from "../models/course.js";
import { auth, student } from "../middleware/auth.js";
import upload, { saveFile } from "../middleware/upload.js";

const router = express.Router();


router.post("/", auth, student, upload.single("file"), async (req, res) => {
  try {
    const { assignmentId } = req.body;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    const course = await Course.findOne({
      _id: assignment.courseId,
      enrolledStudents: req.user._id,
    });

    if (!course) return res.status(403).json({ message: "Not enrolled" });

    if (new Date() >= assignment.deadline)
      return res.status(400).json({ message: "Deadline passed" });

    const existing = await Submission.findOne({
      assignmentId,
      studentId: req.user._id,
    });

    if (existing) return res.status(400).json({ message: "Already submitted" });

    if (!req.file) return res.status(400).json({ message: "Upload a file" });

    const submission = await Submission.create({
      assignmentId,
      studentId: req.user._id,
      fileUrl: saveFile(req.file),
    });

    res.status(201).json(submission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.get("/my", auth, student, async (req, res) => {
  try {
    const submissions = await Submission.find({
      studentId: req.user._id,
    });

    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: "Cannot get submissions" });
  }
});

router.get("/:id/file", auth, async (req, res) => {
  try {
    const sub = await Submission.findById(req.params.id);

    if (!sub) return res.status(404).json({ message: "Not found" });

    const assignment = await Assignment.findById(sub.assignmentId);
    const course = await Course.findById(assignment.courseId);

    const allowed =
      req.user.role === "Student"
        ? sub.studentId.equals(req.user._id)
        : course.facultyId.equals(req.user._id);

    if (!allowed) return res.status(403).json({ message: "Access denied" });

    res.download(sub.fileUrl);
  } catch (err) {
    res.status(400).json({ message: "Download failed" });
  }
});












export default router;

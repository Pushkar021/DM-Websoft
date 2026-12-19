import express from "express";
import Assignment from "../models/assignment.js";
import Course from "../models/course.js";
import { auth, faculty } from "../middleware/auth.js";
import upload, { saveFile } from "../middleware/upload.js";
import Submission from "../models/submission.js";

const router = express.Router();


router.post("/", auth, faculty, upload.single("file"), async (req, res) => {
  try {
    const { courseId, title, description, deadline } = req.body;

    const course = await Course.findOne({
      _id: courseId,
      facultyId: req.user._id,
    });

    if (!course) return res.status(403).json({ message: "Course not allowed" });

    if (
      !title ||
      !description ||
      !deadline ||
      !(new Date(deadline) > new Date())
    ) {
      return res.status(400).json({ message: "Invalid assignment details" });
    }

    const assignment = await Assignment.create({
      courseId,
      title,
      description,
      deadline,
      attachmentUrl: req.file ? saveFile(req.file) : "",
    });

    res.status(201).json(assignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const filter =
      req.user.role === "Faculty"
        ? { facultyId: req.user._id }
        : { enrolledStudents: req.user._id };

    const courses = await Course.find(filter);

    const assignments = await Assignment.find({
      courseId: { $in: courses.map((c) => c._id) },
    }).populate("courseId", "title");

    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: "Cannot get assignments" });
  }
});


router.get("/:id", auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    const filter =
      req.user.role === "Faculty"
        ? { facultyId: req.user._id }
        : { enrolledStudents: req.user._id };

    const course = await Course.findOne({
      _id: assignment.courseId,
      ...filter,
    });

    if (!course) return res.status(403).json({ message: "Access denied" });

    res.json(assignment);
  } catch (err) {
    res.status(400).json({ message: "Invalid assignment" });
  }
});


router.get("/:id/submissions", auth, faculty, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) return res.status(404).json({ message: "Not found" });

    const course = await Course.findOne({
      _id: assignment.courseId,
      facultyId: req.user._id,
    });

    if (!course) return res.status(403).json({ message: "Access denied" });

    const submissions = await Submission.find({
      assignmentId: req.params.id,
    }).populate("studentId", "name email");

    res.json(submissions);
  } catch (err) {
    res.status(400).json({ message: "Cannot get submissions" });
  }
});

router.patch("/:id/status", auth, faculty, async (req, res) => {
  try {
    const { submissionId, status, facultyFeedback } = req.body;

    if (!["Checked", "Rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) return res.status(404).json({ message: "Not found" });

    const course = await Course.findOne({
      _id: assignment.courseId,
      facultyId: req.user._id,
    });

    if (!course) return res.status(403).json({ message: "Access denied" });

    const submission = await Submission.findOneAndUpdate(
      {
        _id: submissionId,
        assignmentId: req.params.id,
      },
      { status, facultyFeedback },
      { new: true },
    );

    if (!submission)
      return res.status(404).json({ message: "Submission not found" });

    res.json(submission);
  } catch (err) {
    res.status(400).json({ message: "Update failed" });
  }
});

router.get("/:id/file", auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment || !assignment.attachmentUrl)
      return res.status(404).json({ message: "File not found" });

    const filter =
      req.user.role === "Faculty"
        ? { facultyId: req.user._id }
        : { enrolledStudents: req.user._id };

    const course = await Course.findOne({
      _id: assignment.courseId,
      ...filter,
    });

    if (!course) return res.status(403).json({ message: "Access denied" });

    res.download(assignment.attachmentUrl);
  } catch (err) {
    res.status(400).json({ message: "Download failed" });
  }
});



export default router;

import express from "express";
import Course from "../models/course.js";
import { auth, faculty, student } from "../middleware/auth.js";

const router = express.Router();


router.post("/", auth, faculty, async (req, res) => {
  try {
    const { title, description } = req.body;

    const course = await Course.create({
      title,
      description,
      facultyId: req.user._id,
    });

    res.status(201).json(course);
  } catch (err) {
    res.status(400).json({ message: "Cannot create course" });
  }
});


router.get("/", auth, async (req, res) => {
  try {
   let filter;

   if (req.user.role === "Faculty") {
     filter = { facultyId: req.user._id };
   } else {
     filter = {};
   }

   const courses = await Course.find(filter);

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Cannot get courses" });
  }
});


router.post("/:id/enroll", auth, student, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { enrolledStudents: req.user._id } },
      { new: true },
    );

    if (!course) return res.status(404).json({ message: "Course not found" });

    res.json({ message: "Enrolled successfully", course });
  } catch (err) {
    res.status(400).json({ message: "Enrollment failed" });
  }
});



export default router;

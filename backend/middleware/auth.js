import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) return res.status(401).json({ message: "Token required" });

    const data = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(data.id).select("-password");//so bacically it wil give all details excluding passowrdddd

    if (!req.user) return res.status(401).json({ message: "User not found" });

    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

export const faculty = (req, res, next) => {
  if (req.user.role !== "Faculty")
    return res.status(403).json({ message: "Faculty only" });

  next();
};

export const student = (req, res, next) => {
  if (req.user.role !== "Student")
    return res.status(403).json({ message: "Student only" });

  next();
};

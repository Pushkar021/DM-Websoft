import multer from "multer";
import fs from "fs";
import { randomUUID } from "crypto";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },

  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files allowed"));
  },
});

export const saveFile = (file) => {
  if (file.buffer.subarray(0, 5).toString() !== "%PDF-") {
    throw new Error("Invalid PDF file");
  }

  fs.mkdirSync("uploads", { recursive: true });

  const filename = randomUUID() + ".pdf";

  fs.writeFileSync("uploads/" + filename, file.buffer);

  return "uploads/" + filename;
};

export default upload;

const express = require("express");
const router = express.Router();
const Student = require("../models/Student");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname),
});
const upload = multer({ storage });

router.post("/upload", upload.single("photo"), async (req, res) => {
  const { rollNo, name, class: className, semester } = req.body;
  const student = new Student({
    rollNo,
    name,
    class: className,
    semester,
    photoUrl: req.file.path,
  });
  await student.save();
  res.send(student);
});

router.get("/:class", async (req, res) => {
  const students = await Student.find({ class: req.params.class });
  res.send(students);
});

module.exports = router;
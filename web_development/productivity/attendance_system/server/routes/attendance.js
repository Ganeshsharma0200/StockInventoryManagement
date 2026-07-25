const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");

router.post("/mark", async (req, res) => {
  const { date, class: className, subject, teacherId, records } = req.body;
  const newRecord = new Attendance({ date, class: className, subject, teacherId, records });
  await newRecord.save();
  res.send({ success: true });
});

router.get("/:date/:class", async (req, res) => {
  const { date, class: className } = req.params;
  const record = await Attendance.findOne({ date, class: className });
  res.send(record);
});

module.exports = router;
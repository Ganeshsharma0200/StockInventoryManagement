const mongoose = require("mongoose");
const AttendanceSchema = new mongoose.Schema({
  date: String,
  class: String,
  subject: String,
  teacherId: String,
  records: [
    {
      rollNo: String,
      status: String,
    },
  ],
});
module.exports = mongoose.model("Attendance", AttendanceSchema);
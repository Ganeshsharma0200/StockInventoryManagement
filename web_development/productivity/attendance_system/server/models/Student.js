const mongoose = require("mongoose");
const StudentSchema = new mongoose.Schema({
  rollNo: String,
  name: String,
  class: String,
  semester: Number,
  photoUrl: String,
});
module.exports = mongoose.model("Student", StudentSchema);
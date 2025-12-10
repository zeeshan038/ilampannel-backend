const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "admin",
        required: true,
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    empId: {
        type: String,
        required: true
    },
    day: {
        type: String
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["Present", "Absent", "Leave"],
        required: true
    },
}, { timestamps: true });

module.exports = mongoose.model("Attendance", attendanceSchema);

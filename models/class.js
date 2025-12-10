//NPM Packages
const mongoose = require("mongoose");


const classSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "admin",
        required: true,
    },
    studentsId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "employee",
        required: true,
    },
    className: {
        type: String,
        required: true,
    },
    section: {
        type: String,
    }
},
    {
        timestamps: true,
    })

module.exports = mongoose.model("Class", classSchema);
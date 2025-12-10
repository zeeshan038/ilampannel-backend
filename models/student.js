// NPM packages
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "admin",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    admissionNumber: {
        type: String,
        required: true,
    },
    serialNumber: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    fatherName: {
        type: String,
        required: true,
    },
    gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
        required: true,
    },
    dateOfBirth: {
        type: Date,
        required: true,
    },
    fatherCNIC: {
        type: String,
        required: true,
    },
    fatherPhoneNo: {
        type: Number,
        required: true,
    },
    emergencyContact: {
        type: Number,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    feeAmount: {
        type: Number,
        required: true,
    },
    rollNumber: {
        type: String,
        required: true,
    },
    profileImage: {
        type: String,
        default: "",
    },
    class: {
        type: String,
        required: true,
    },
    section: {
        type: String,
    },
    addmissionDate: {
        type: Date,
        required: true
    },
    sessionYear: {
        type: String,
        required: true
    },
    previousSchool: {
        type: String,
    },
    addmissionFee: {
        type: Number
    },
    transportFee: {
        type: Number
    },
    scholarship: {
        type: String,
        enum: ["Merit", "Half", "Full",],
    },
    role: {
        type: String,
        default: "student"
    }
}, {
    timestamps: true
})

module.exports = mongoose.model("Student", studentSchema);
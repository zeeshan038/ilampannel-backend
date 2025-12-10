const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "admin",
        required: true,
    },
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    empId: {
        type: String,
        required: true,
    },
    month: {
        type: Number,
        required: true,
    },
    year: {
        type: Number,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    bonus: {
        type: Number,
        default: 0,
    },
    deductionAmount: {
        type: Number,
        default: 0,
    },
    salaryPaidAmount: {
        type: Number,
        default: 0,
    },
    salaryPaidAt: {
        type: Date,
    },
    paymentMode: {
        type: String,
        enum: ["cash", "cheque", "online", "other"],
        default: "cash",
    },
    status: {
        type: String,
        enum: ["paid", "pending", "delayed"],
        default: "pending",
    },
    role: {
        type: String,
        default: "teacher",
    },
}, { timestamps: true });


module.exports = mongoose.model("Salary", salarySchema);
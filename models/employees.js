//NPM packages
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "admin",
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    empId: {
        type: String,
        required: true,
    },
    profileImage: {
        type: String,
        default: "",
    },
    password: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    phoneNo: {
        type: String,
        required: true,
    },
    profileImage: {
        type: String,
        default: "",
    },
    CNIC: {
        type: String,
        required: true,
    },
    salary: {
        amount: { type: Number, required: true },
    },
    salaryStatus: {
        type: String,
        enum: ["paid", "unpaid"],
        default: "unpaid",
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
    subjects: {
        type: [String]
    },
    class: {
        type: [String]
    },
    role: {
        type: String,
        enum: ["accountant", "librarian", "sweaper", "principal", "security", "teacher", "officeboy"],
        default: "teacher",
    },
}, {
    timestamps: true
});

module.exports = mongoose.model("Employee", employeeSchema);

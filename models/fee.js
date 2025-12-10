const mongoose = require("mongoose");


const feeSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        required: true,
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
    },
    serialNumber: {
        type: String,
    },
    name: {
        type: String,
    },
    class: {
        type: String,
    },
    section: {
        type: String,
    },
    month: {
        type: Number,
    },
    year: {
        type: Number,

    },
    amount: {
        type: Number,
        required: true,
    },
    transportFee: {
        type: Number,
        default: 0,
    },
    paidAmount: {
        type: Number,
        default: 0,
    },
    dueDate: {
        type: Date,
    },
    feeType: {
        type: String,
        enum: ["Admission Fee", "Monthly Fee", "Transport Fee", "Exam Fee", "Other"],
    },
    paymentStatus: {
        type: String,
        enum: ["paid", "unpaid", "partial"],
        default: "unpaid",
    }
},
    {
        timestamps: true,
    })

module.exports = mongoose.model("Fee", feeSchema);

//Schema
const Fee = require("../models/fee");
const Student = require("../models/student");

//Model
const { feeSchema } = require("../schema/Fee");

/**
 * @Description Generate monthly fee vouchers for ALL students
 * @Route POST /api/fee/generate-monthly-all
 * @Access private
 */
module.exports.generateMonthlyVouchersForAll = async (req, res) => {
    const { id } = req.user;
    let { month, year, feeType = 'Monthly Fee', class: studentClass } = req.query;

    // Convert to numbers
    month = parseInt(month);
    year = parseInt(year);

    // Validate required fields
    if (!month || !year) {
        return res.status(400).json({
            status: false,
            msg: "Month and year are required",
        });
    }

    // Validate month range
    if (month < 1 || month > 12) {
        return res.status(400).json({
            status: false,
            msg: "Month must be between 1 and 12",
        });
    }

    try {
        // Build query object
        const query = { adminId: id };
        if (studentClass) {
            query.class = studentClass;
        }

        const students = await Student.find(query);

        if (students.length === 0) {
            return res.status(404).json({
                status: false,
                msg: "No students found",
            });
        }

        const existingVouchers = await Fee.find({
            adminId: id,
            month: month,
            year: year,
            feeType: feeType,
        }).select('studentId');

        const existingStudentIds = new Set(
            existingVouchers.map(v => v.studentId.toString())
        );

        const dueDate = new Date(year, month - 1, 7);

        const vouchersToCreate = students
            .filter(student => !existingStudentIds.has(student._id.toString()))
            .map(student => ({
                adminId: id,
                studentId: student._id,
                serialNumber: student.serialNumber,
                name: student.name,
                class: student.class,
                section: student.section,
                month: month,
                year: year,
                amount: student.feeAmount,
                transportFee: student.transportFee || 0,
                paidAmount: 0,
                dueDate: dueDate,
                feeType: feeType,
                paymentStatus: "unpaid",
            }));

        if (vouchersToCreate.length === 0) {
            return res.status(200).json({
                status: true,
                msg: `All students already have vouchers for ${month}/${year}`,
                created: 0,
                skipped: students.length,
                vouchers: [],
            });
        }

        // Bulk insert vouchers
        const createdVouchers = await Fee.insertMany(vouchersToCreate);

        return res.status(201).json({
            status: true,
            msg: `Generated ${createdVouchers.length} voucher(s) for ${studentClass ? 'Class ' + studentClass : 'all students'} for ${month}/${year}`,
            created: createdVouchers.length,
            skipped: existingVouchers,
            totalStudents: students.length,
            vouchers: createdVouchers,
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description Generate monthly fee voucher for a single student
 * @Route POST /api/fee/generate-monthly/:studentId
 * @Access private
 */
module.exports.generateMonthlyVoucher = async (req, res) => {
    const { id } = req.user;
    const { studentId } = req.params;
    let { month, year, feeType = 'Monthly Fee' } = req.query;

    // Convert to numbers
    month = parseInt(month);
    year = parseInt(year);

    // Validate required fields
    if (!month || !year || !feeType) {
        return res.status(400).json({
            status: false,
            msg: "Month, year and feeType are required",
        });
    }

    // Validate month range
    if (month < 1 || month > 12) {
        return res.status(400).json({
            status: false,
            msg: "Month must be between 1 and 12",
        });
    }

    try {
        // Check if student exists
        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        // Check if voucher already exists for this month/year
        const existingVoucher = await Fee.findOne({
            studentId: studentId,
            month: month,
            year: year,
            feeType: feeType,
        });

        if (existingVoucher) {
            return res.status(400).json({
                status: false,
                msg: `Fee voucher for ${month}/${year} already exists`,
                existingVoucher,
            });
        }

        // Create new fee voucher
        const dueDate = new Date(year, month - 1, 7);

        const feeVoucher = await Fee.create({
            adminId: id,
            studentId: studentId,
            serialNumber: student.serialNumber,
            name: student.name,
            month: month,
            year: year,
            amount: student.feeAmount,
            transportFee: student.transportFee || 0,
            paidAmount: 0,
            dueDate: dueDate,
            feeType: feeType,
            paymentStatus: "unpaid",
        });

        return res.status(201).json({
            status: true,
            msg: `Monthly fee voucher for ${month}/${year} generated successfully`,
            voucher: feeVoucher,
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description Generate bulk fee vouchers for all students and retrieve partial payments
 * @Route GET /api/fee/bulk-voucher-all?feeType=Transport Fee
 * @Access private
 */
module.exports.genrateBulkVoucherForAll = async (req, res) => {
    const { id } = req.user;
    let { feeType = 'Monthly Fee', class: studentClass, month, year } = req.query;

    try {
        // Parse month and year if provided
        if (month) month = parseInt(month);
        if (year) year = parseInt(year);

        // Build query object
        const query = { adminId: id };
        if (studentClass) {
            query.class = studentClass;
        }

        const students = await Student.find(query);

        if (students.length === 0) {
            return res.status(404).json({
                status: false,
                msg: "No students found",
            });
        }

        // Build existing vouchers query
        const voucherQuery = {
            adminId: id,
            feeType: feeType,
        };
        if (month) voucherQuery.month = month;
        if (year) voucherQuery.year = year;

        // Get all existing vouchers for this fee type (and month/year if provided)
        const existingVouchers = await Fee.find(voucherQuery);

        // Separate paid and unpaid/partial vouchers
        const paidVouchers = existingVouchers.filter(v => v.paymentStatus === 'paid');
        const partialVouchers = existingVouchers.filter(v => v.paymentStatus === 'partial');

        // Get student IDs who already have vouchers (paid or unpaid/partial)
        const existingStudentIds = new Set(
            existingVouchers.map(v => v.studentId.toString())
        );

        // Calculate due date (7th of the selected month/year) if month/year provided
        const dueDate = (month && year) ? new Date(year, month - 1, 7) : undefined;

        // Create vouchers for students who don't have any voucher yet
        const vouchersToCreate = students
            .filter(student => !existingStudentIds.has(student._id.toString()))
            .map(student => ({
                adminId: id,
                studentId: student._id,
                serialNumber: student.serialNumber,
                name: student.name,
                class: student.class,
                section: student.section,
                month: month,
                year: year,
                amount: feeType === 'Transport Fee' ? (student.transportFee || 0) : student.feeAmount,
                transportFee: feeType === 'Transport Fee' ? 0 : (student.transportFee || 0),
                paidAmount: 0,
                dueDate: dueDate,
                feeType: feeType,
                paymentStatus: "unpaid",
            }));

        let createdVouchers = [];
        if (vouchersToCreate.length > 0) {
            createdVouchers = await Fee.insertMany(vouchersToCreate);
        }

        // Format partial vouchers with remaining balance
        const partialVouchersWithBalance = partialVouchers.map(voucher => {
            const totalAmount = voucher.amount + (voucher.transportFee || 0);
            const paidAmount = voucher.paidAmount || 0;
            const remainingAmount = totalAmount - paidAmount;

            return {
                _id: voucher._id,
                serialNumber: voucher.serialNumber,
                name: voucher.name,
                studentId: voucher.studentId,
                amount: voucher.amount,
                transportFee: voucher.transportFee || 0,
                totalAmount: totalAmount,
                paidAmount: paidAmount,
                remainingAmount: remainingAmount,
                feeType: voucher.feeType,
                paymentStatus: voucher.paymentStatus,
                paymentDate: voucher.paymentDate,
            };
        });

        return res.status(201).json({
            status: true,
            msg: `Generated ${createdVouchers.length} new voucher(s), found ${partialVouchers.length} partial payment(s)`,
            created: createdVouchers.length,
            newVouchers: createdVouchers,
            partialPayments: partialVouchersWithBalance,
            totalPartialPayments: partialVouchers.length,
            alreadyPaid: paidVouchers.length,
            totalStudents: students.length,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
}

/**
 * @Description Get all unpaid and partially paid vouchers for a student
 * @Route GET /api/fee/unpaid-vouchers/:studentId
 * @Access private
 */
module.exports.getUnpaidVouchers = async (req, res) => {
    const { studentId } = req.params;

    try {
        const vouchers = await Fee.find({
            studentId: studentId,
            paymentStatus: { $in: ["unpaid", "partial"] }
        }).sort({ year: 1, month: 1 });

        if (vouchers.length === 0) {
            return res.status(200).json({
                status: true,
                msg: "No unpaid vouchers found",
                vouchers: [],
                totalDue: 0,
            });
        }

        const vouchersWithBalance = vouchers.map(voucher => {
            const totalAmount = voucher.amount + (voucher.transportFee || 0);
            const paidAmount = voucher.paidAmount || 0;
            const remainingAmount = totalAmount - paidAmount;

            return {
                _id: voucher._id,
                serialNumber: voucher.serialNumber,
                name: voucher.name,
                month: voucher.month,
                year: voucher.year,
                feeType: voucher.feeType,
                amount: voucher.amount,
                transportFee: voucher.transportFee || 0,
                totalAmount: totalAmount,
                paidAmount: paidAmount,
                remainingAmount: remainingAmount,
                paymentStatus: voucher.paymentStatus,
                paymentDate: voucher.paymentDate,
            };
        });

        const totalDue = vouchersWithBalance.reduce((sum, v) => sum + v.remainingAmount, 0);

        return res.status(200).json({
            status: true,
            msg: `Found ${vouchers.length} unpaid/partial voucher(s)`,
            vouchers: vouchersWithBalance,
            totalDue: totalDue,
            count: vouchers.length,
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};


/**
 * @Description Pay the generated voucher fees
 * @Route POST /api/fee/pay-voucher/:voucherId
 * @Access private
 */
module.exports.payVoucher = async (req, res) => {
    const { voucherId } = req.params;
    const { paidAmount } = req.body;

    if (!paidAmount) {
        return res.status(400).json({
            status: false,
            msg: "Paid amount is required",
        });
    }

    try {
        const voucher = await Fee.findById(voucherId);

        if (!voucher) {
            return res.status(404).json({
                status: false,
                msg: "Voucher not found",
            });
        }

        const totalAmount = voucher.amount + (voucher.transportFee || 0);

        // Calculate new paid amount
        const currentPaid = voucher.paidAmount || 0;
        const newPaidAmount = currentPaid + parseFloat(paidAmount);

        // Validate payment amount
        if (newPaidAmount > totalAmount) {
            return res.status(400).json({
                status: false,
                msg: `Payment amount exceeds total fee. Total: ${totalAmount}, Already paid: ${currentPaid}, Attempting to pay: ${paidAmount}`,
            });
        }

        // Determine payment status
        let paymentStatus;
        if (newPaidAmount >= totalAmount) {
            paymentStatus = "paid";
        } else {
            paymentStatus = "partial";
        }

        // Update the voucher
        voucher.paidAmount = newPaidAmount;
        voucher.paymentStatus = paymentStatus;
        voucher.paymentDate = paymentDate;

        await voucher.save();

        return res.status(200).json({
            status: true,
            msg: paymentStatus === "paid"
                ? "Fee paid in full successfully"
                : `Partial payment of ${paidAmount} recorded successfully`,
            voucher: {
                _id: voucher._id,
                serialNumber: voucher.serialNumber,
                name: voucher.name,
                month: voucher.month,
                year: voucher.year,
                feeType: voucher.feeType,
                totalAmount: totalAmount,
                paidAmount: newPaidAmount,
                remainingAmount: totalAmount - newPaidAmount,
                paymentStatus: paymentStatus,
                paymentDate: voucher.paymentDate,
            },
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description pay fee
 * @Route POST /api/fee/create
 * @Access private
 */
module.exports.createFeeVoucher = async (req, res) => {
    const { id } = req.user;
    const { studentId } = req.params;
    const payload = req.body;

    const result = feeSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        })
    }

    try {
        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json({
                status: false,
                msg: "Student not found",
            });
        }

        const dueDate = new Date(payload.year, payload.month - 1, 7);
        const fees = await Fee.create({
            adminId: id,
            studentId: studentId,
            name: student.name,
            paymentDate: dueDate,
            ...payload,
        });

        return res.status(200).json({
            status: true,
            msg: `Voucher created successfully`,
            fees,
        })

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}

/**
 * @Description get all fees
 * @Route GET /api/fee/all
 * @Access private
 */
module.exports.getAllFees = async (req, res) => {
    const { search, feeType, feeStatus, page, limit } = req.query;
    const skip = (page - 1) * limit;

    try {
        let query = {};
        if (search) {
            query = {
                $or: [
                    { serialNumber: { $regex: search, $options: "i" } },
                    { name: { $regex: search, $options: "i" } },
                ],
            };
        }
        if (feeType) {
            query.feeType = feeType;
        }
        if (feeStatus) {
            query.feeStatus = feeStatus;
        }
        const fees = await Fee.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
        const total = await Fee.countDocuments(query);
        return res.status(200).json({
            success: true,
            message: "Fees fetched successfully",
            fees,
            total,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

/**
 * @Description get specific fee
 * @Route GET /api/fee/fees/:id
 * @Access private
 */
module.exports.getFee = async (req, res) => {
    const { id } = req.params;
    try {
        const fee = await Fee.findById(id);
        return res.status(200).json({
            status: true,
            msg: "Fee fetched successfully",
            fee,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}

/**
 * @Description update fee
 * @Route PUT /api/fee/update/:id
 * @Access private
 */
module.exports.updateFee = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;

    const result = feeSchema(payload);
    if (result.error) {
        return res.status(400).json({
            success: false,
            message: result.error.details[0].message,
        })
    }
    try {
        const fee = await Fee.findByIdAndUpdate(id, payload, { new: true });
        return res.status(200).json({
            success: true,
            message: "Fee updated successfully",
            fee,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}

/**
 * @Description delete fee
 * @Route DELETE /api/fee/delete/:id
 * @Access private
 */
module.exports.deleteFee = async (req, res) => {
    const { id } = req.params;
    try {
        const fee = await Fee.findByIdAndDelete(id);
        return res.status(200).json({
            success: true,
            message: "Fee deleted successfully",
            fee,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}


/**
 * @Description get fee analytics
 * @Route GET /api/fee/analytics
 * @Access private
 */
module.exports.getFeeAnalytics = async (req, res) => {
    try {
        // Get current date for calculations
        const currentDate = new Date();

        // 1. Total Fees (sum of all fee amounts)
        const totalFees = await Fee.aggregate([
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: "$amount" },
                    totalPaid: { $sum: "$paidAmount" }
                }
            }
        ]).catch(err => {
            console.error("Aggregation error:", err);
            throw new Error("Error calculating fee totals");
        });

        // 2. Calculate balance (total amount - total paid)
        const result = totalFees[0] || { totalAmount: 0, totalPaid: 0 };
        const totalAmount = result.totalAmount;
        const totalPaid = result.totalPaid;
        const balance = totalAmount - totalPaid;

        // 3. Count overdue fees (unpaid fees with due date in the past)
        const overdueCount = await Fee.countDocuments({
            paymentStatus: "unpaid",
            dueDate: { $lt: currentDate }
        }).catch(err => {
            console.error("Count documents error:", err);
            throw new Error("Error counting overdue fees");
        });


        return res.status(200).json({
            status: true,
            msg: "Fee analytics retrieved successfully",
            analytics: {
                totalFees: totalAmount,
                totalPaid: totalPaid,
                balance: balance,
                overdue: overdueCount
            }
        });

    } catch (error) {
        console.error("Error in getFeeAnalytics:", error);
        return res.status(500).json({
            status: false,
            msg: error.message || "Internal server error"
        });
    }
};


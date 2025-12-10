const Student = require("../models/student");
const Fee = require("../models/fee");
const Expense = require("../models/expense");
const Salary = require("../models/salary");
const Employee = require("../models/employees");
const mongoose = require("mongoose");


/** 
 * @Description get student trend
 * @Route GET /api/dashboard/student-trend
 * @access private
*/
module.exports.getStudentTrend = async (req, res) => {
    const { id } = req.user;

    try {
        const currentYear = new Date().getFullYear();

        const studentTrend = await Student.aggregate([
            {
                $project: {
                    adminId: 1,
                    month: { $month: "$addmissionDate" },
                    year: { $year: "$addmissionDate" }
                }
            },
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    year: currentYear
                }
            },
            {
                $group: {
                    _id: "$month",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        const monthlyData = Array(12).fill(0);

        studentTrend.forEach(item => {
            monthlyData[item._id - 1] = item.count;
        });

        return res.status(200).json({
            status: true,
            msg: "Student trend fetched successfully",
            studentTrend: monthlyData,
            year: currentYear
        });

    } catch (error) {
        console.error("Error fetching student trend:", error);
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/** 
 * @Description get student ratio
 * @Route GET /api/dashboard/students-ratio
 * @access private
*/
module.exports.getStudentRatio = async (req, res) => {
    const { id } = req.user;
    try {
        const students = await Student.find({ adminId: id });
        const ratio = {
            male: students.filter(student => student.gender === "Male").length,
            malePercentage: students.filter(student => student.gender === "Male").length / students.length * 100,
            female: students.filter(student => student.gender === "Female").length,
            femalePercentage: students.filter(student => student.gender === "Female").length / students.length * 100,
            total: students.length
        };

        return res.status(200).json({
            status: true,
            msg: "Student ratio fetched successfully",
            studentRatio: ratio,
        });

    } catch (error) {
        console.error("Error fetching student ratio:", error);
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description get fee collection report for per month
 * @Route GET api/dashboard/fee-collection
 * @Access Private
 */
module.exports.getFeeCollectionReport = async (req, res) => {
    const { id } = req.user;

    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

        const [report] = await Fee.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    totalFeeAmount: { $sum: "$amount" },
                    totalCollected: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "paid"] },
                                "$amount",
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $addFields: {
                    totalRemaining: {
                        $subtract: ["$totalFeeAmount", "$totalCollected"],
                    },
                },
            },
        ]);

        const result = report || {
            totalFeeAmount: 0,
            totalCollected: 0,
            totalRemaining: 0,
        };

        return res.status(200).json({
            status: true,
            msg: "Fee collection report fetched successfully for current month",
            report: result,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch fee collection report",
            error: error.message,
        });
    }
};

/**
 * @Description get total students, total staff, current month paid fee and current month profit
 * @Route GET api/dashboard/overall-analytics
 * @Access Private
 */
module.exports.getOverallAnalytics = async (req, res) => {
    const { id } = req.user;

    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        // Total students and staff
        const totalStudents = await Student.countDocuments({ adminId: id });
        const totalStaff = await Employee.countDocuments({ adminId: id });

        // Current month fee collection
        const [feeData] = await Fee.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    createdAt: { $gte: startOfMonth, $lt: endOfMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    totalCollected: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "paid"] },
                                "$amount",
                                0,
                            ],
                        },
                    },
                },
            },
        ]);

        const totalFeeCollected = feeData?.totalCollected || 0;

        // Current month expenses
        const [expenseData] = await Expense.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    date: { $gte: startOfMonth, $lt: endOfMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    totalExpenses: { $sum: "$amount" },
                },
            },
        ]);

        const totalExpenses = expenseData?.totalExpenses || 0;

        // Current month salaries paid
        const [salaryData] = await Salary.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    month: currentMonth,
                    year: currentYear,
                    status: "paid"
                },
            },
            {
                $group: {
                    _id: null,
                    totalSalaries: { $sum: "$salaryPaidAmount" },
                },
            },
        ]);

        const totalSalaries = salaryData?.totalSalaries || 0;
        const totalProfit = totalFeeCollected - (totalExpenses + totalSalaries);

        return res.status(200).json({
            status: true,
            msg: "Overall analytics fetched successfully",
            analytics: {
                totalStudents,
                totalStaff,
                currentMonthFeeCollected: totalFeeCollected,
                currentMonthExpenses: totalExpenses,
                currentMonthSalaries: totalSalaries,
                currentMonthProfit: totalProfit,
            },
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch overall analytics",
            error: error.message,
        });
    }
};

/**
 * @Description get fee collection and expense report for per year (month by month)
 * @Route GET api/dashboard/fee-collection-expense
 * @Access Private
 */
module.exports.getFeeCollectionExpenseReport = async (req, res) => {
    const { id } = req.user;
    const { year } = req.query;

    try {
        const targetYear = year ? parseInt(year) : new Date().getFullYear();
        const startOfYear = new Date(targetYear, 0, 1);
        const endOfYear = new Date(targetYear + 1, 0, 1);

        // Get fee collection data by month
        const feeByMonth = await Fee.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    createdAt: { $gte: startOfYear, $lt: endOfYear },
                },
            },
            {
                $project: {
                    month: { $month: "$createdAt" },
                    amount: 1,
                    status: 1
                }
            },
            {
                $group: {
                    _id: "$month",
                    totalFeeAmount: { $sum: "$amount" },
                    totalCollected: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "paid"] },
                                "$amount",
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Get expense data by month
        const expenseByMonth = await Expense.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    date: { $gte: startOfYear, $lt: endOfYear },
                },
            },
            {
                $project: {
                    month: { $month: "$date" },
                    amount: 1
                }
            },
            {
                $group: {
                    _id: "$month",
                    totalExpenses: { $sum: "$amount" },
                },
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Get salary data by month
        const salaryByMonth = await Salary.aggregate([
            {
                $match: {
                    adminId: new mongoose.Types.ObjectId(id),
                    year: targetYear,
                    status: "paid"
                },
            },
            {
                $group: {
                    _id: "$month",
                    totalSalaries: { $sum: "$salaryPaidAmount" },
                },
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Create month names array
        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        // Initialize monthly data array
        const monthlyData = Array(12).fill(null).map((_, index) => ({
            month: index + 1,
            monthName: monthNames[index],
            totalFeeAmount: 0,
            totalCollected: 0,
            totalRemaining: 0,
            totalExpenses: 0,
            totalSalaries: 0,
            netProfit: 0
        }));

        // Fill in fee data
        feeByMonth.forEach(item => {
            const monthIndex = item._id - 1;
            monthlyData[monthIndex].totalFeeAmount = item.totalFeeAmount || 0;
            monthlyData[monthIndex].totalCollected = item.totalCollected || 0;
            monthlyData[monthIndex].totalRemaining = (item.totalFeeAmount || 0) - (item.totalCollected || 0);
        });

        // Fill in expense data
        expenseByMonth.forEach(item => {
            const monthIndex = item._id - 1;
            monthlyData[monthIndex].totalExpenses = item.totalExpenses || 0;
        });

        // Fill in salary data
        salaryByMonth.forEach(item => {
            const monthIndex = item._id - 1;
            monthlyData[monthIndex].totalSalaries = item.totalSalaries || 0;
        });

        // Calculate net profit for each month
        monthlyData.forEach(month => {
            month.netProfit = month.totalCollected - (month.totalExpenses + month.totalSalaries);
        });

        // Calculate yearly totals
        const yearlyTotals = monthlyData.reduce((acc, month) => ({
            totalFeeAmount: acc.totalFeeAmount + month.totalFeeAmount,
            totalCollected: acc.totalCollected + month.totalCollected,
            totalRemaining: acc.totalRemaining + month.totalRemaining,
            totalExpenses: acc.totalExpenses + month.totalExpenses,
            totalSalaries: acc.totalSalaries + month.totalSalaries,
            netProfit: acc.netProfit + month.netProfit
        }), {
            totalFeeAmount: 0,
            totalCollected: 0,
            totalRemaining: 0,
            totalExpenses: 0,
            totalSalaries: 0,
            netProfit: 0
        });

        return res.status(200).json({
            status: true,
            msg: "Fee collection and expense report fetched successfully for year " + targetYear,
            year: targetYear,
            monthlyData: monthlyData,
            yearlyTotals: yearlyTotals
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch fee collection and expense report",
            error: error.message,
        });
    }
};
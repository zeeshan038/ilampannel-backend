const Salary = require("../models/salary");
const Employee = require("../models/employees");
const { salarySchema } = require("../schema/Salary");
const mongoose = require("mongoose");

/**
 * @Description Create salary
 * @Route POST api/salary/create/:employeeId
 * @Access Private
 */
module.exports.createSalary = async (req, res) => {
    const { id } = req.user;
    const { employeeId } = req.params;
    const payload = req.body;

    const result = salarySchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }

    try {
        const employee = await Employee.findById(employeeId);
        if (!employee) {
            return res.status(404).json({
                status: false,
                msg: "Employee not found",
            });
        }

        // Check if salary already exists for this month/year
        const checkSalary = await Salary.findOne({
            employeeId: employeeId,
            month: payload.month,
            year: payload.year
        });

        if (checkSalary) {
            return res.status(400).json({
                status: false,
                msg: "Salary for this month and year has already been created!",
            });
        }

        const salary = await Salary.create({
            adminId: id,
            employeeId: employeeId,
            ...payload,
        });

        return res.status(201).json({
            status: true,
            msg: "Salary created successfully!",
            salary
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
};

/**
 * @Description Generate monthly salary for all employees
 * @Route POST api/salary/monthly
 * @Access Private
 */
module.exports.generateMonthlySalary = async (req, res) => {
    const { id } = req.user;
    let { month, year } = req.body;

    if (!month || !year) {
        return res.status(400).json({
            status: false,
            msg: "Month and year are required",
        });
    }

    month = parseInt(month);
    year = parseInt(year);

    try {
        const employees = await Employee.find({ adminId: id });

        if (employees.length === 0) {
            return res.status(404).json({
                status: false,
                msg: "No employees found",
            });
        }

        const existingSalaries = await Salary.find({
            adminId: id,
            month: month,
            year: year
        }).select('employeeId');

        const existingEmployeeIds = new Set(existingSalaries.map(s => s.employeeId.toString()));

        const salariesToCreate = employees
            .filter(emp => !existingEmployeeIds.has(emp._id.toString()))
            .map(emp => ({
                adminId: id,
                employeeId: emp._id,
                name: emp.name,
                empId: emp.empId,
                month: month,
                year: year,
                amount: emp.salary.amount,
                bonus: 0,
                deductionAmount: 0,
                salaryPaidAmount: 0,
                salaryPaidAt: null, // Set to null as it is pending
                paymentMode: "cash",
                role: emp.role,
                status: "pending"
            }));

        if (salariesToCreate.length === 0) {
            return res.status(200).json({
                status: true,
                msg: `Salaries for ${month}/${year} already generated for all employees`,
                created: 0
            });
        }

        const createdSalaries = await Salary.insertMany(salariesToCreate);

        return res.status(201).json({
            status: true,
            msg: `Generated ${createdSalaries.length} salary records for ${month}/${year}`,
            created: createdSalaries.length,
            salaries: createdSalaries
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
};

/**
 * @Description Get all salaries
 * @Route GET api/salary/all
 * @Access Private
 */
module.exports.getAllSalaries = async (req, res) => {
    const { id } = req.user;
    const { search, month, year, paymentMode, status, role, page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    try {
        let query = { adminId: id };
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { empId: { $regex: search, $options: "i" } },
            ];
        }

        if (month) {
            query.month = month;
        }
        if (year) {
            query.year = year;
        }

        if (paymentMode) {
            query.paymentMode = paymentMode;
        }
        if (status) {
            query.status = status;
        }
        if (role) {
            query.role = role;
        }
        const salaries = await Salary.find(query).skip(skip).sort({ createdAt: -1 }).limit(limit).populate('employeeId').lean();
        const totalSalaries = await Salary.countDocuments(query);
        return res.status(200).json({
            status: true,
            msg: "Salaries fetched successfully!",
            salaries,
            totalSalaries
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
};

/**
 * @Description pay salary
 * @Route POST api/salary/pay/:salaryId
 * @Access Private
 */
module.exports.paySalary = async (req, res) => {
    const { id: adminId } = req.user;
    const { salaryId } = req.params;
    const payload = req.body;

    // Validate input using Joi
    const result = salarySchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }

    try {
        // Fetch salary first
        const salary = await Salary.findOne({ _id: salaryId, adminId });

        if (!salary) {
            return res.status(404).json({
                status: false,
                msg: "Salary not found",
            });
        }

        if (salary.status === "paid") {
            return res.status(400).json({
                status: false,
                msg: "Salary is already marked as paid",
            });
        }

        // Apply deductions / bonus / calculate final pay
        const bonus = payload.bonus || 0;
        const deduction = payload.deductionAmount || 0;
        const baseAmount = salary.amount;

        const salaryPaidAmount = baseAmount + bonus - deduction;

        // Prepare update object
        const updateData = {
            ...payload,
            salaryPaidAmount,
            salaryPaidAt: new Date(),
            status: "paid",
        };

        const updatedSalary = await Salary.findByIdAndUpdate(
            salaryId,
            { $set: updateData },
            { new: true }
        );

        return res.status(200).json({
            status: true,
            msg: "Salary paid successfully!",
            salary: updatedSalary,
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message,
        });
    }
};

/**
 * @Description update salary
 * @Route PUT api/salary/update/:salaryId
 * @Access Private
 */
module.exports.updateSalary = async (req, res) => {
    const { id } = req.user;
    const { salaryId } = req.params;
    const payload = req.body;
    const result = salarySchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }
    try {
        const salary = await Salary.findByIdAndUpdate(salaryId, payload, { new: true });

        if (!salary) {
            return res.status(404).json({
                status: false,
                msg: "Salary not found",
            });
        }

        return res.status(200).json({
            status: true,
            msg: "Salary updated successfully!",
            salary
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
}

/**
 * @Description Get salaray
 * @Route GET api/salary/salary:salaryId
 * @Access Private
 */
module.exports.getSalary = async (req, res) => {
    const { id } = req.user;
    const { salaryId } = req.params;
    try {
        const salary = await Salary.findOne({ _id: salaryId, adminId: id }).populate('employeeId').lean();
        if (!salary) {
            return res.status(404).json({
                status: false,
                msg: "Salary not found",
            });
        }
        return res.status(200).json({
            status: true,
            msg: "Salary fetched successfully!",
            salary,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
};

/**
 * @Description delete salary
 * @Route DELETE api/salary/delete/:salaryId
 * @Access Private
 */
module.exports.deleteSalary = async (req, res) => {
    const { id } = req.user;
    const { salaryId } = req.params;
    try {
        const salary = await Salary.findByIdAndDelete(salaryId);

        if (!salary) {
            return res.status(404).json({
                status: false,
                msg: "Salary not found",
            });
        }

        return res.status(200).json({
            status: true,
            msg: "Salary deleted successfully!",
            salary
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
}

/**
 * @Description  get all analytics
 * @Route GET api/salary/analytics
 * @Access Private
 */
module.exports.getAnalytics = async (req, res) => {
    const { id } = req.user;
    try {
        const analytics = await Salary.aggregate([
            { $match: { adminId: new mongoose.Types.ObjectId(id) } },
            {
                $group: {
                    _id: null,
                    totalGross: { $sum: "$amount" },
                    totalNet: { $sum: "$salaryPaidAmount" },
                    totalDeductions: { $sum: "$deductionAmount" },
                    totalBonuses: { $sum: "$bonus" }
                }
            }
        ]);

        const result = analytics[0] || {
            totalGross: 0,
            totalNet: 0,
            totalDeductions: 0,
            totalBonuses: 0
        };

        return res.status(200).json({
            status: true,
            msg: "Analytics fetched successfully!",
            analytics: result
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Internal server error",
            error: error.message
        });
    }
}


//Schema
const { employeeSchema, updateEmployeeSchema } = require("../schema/Employee");

//Models
const employee = require("../models/employees");

/**
 * @Description create Employee
 * @Route POST /api/employee/create
 * @Access Private 
 */
module.exports.createEmployee = async (req, res) => {
    const { id } = req.user;
    const payload = req.body;

    const result = employeeSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        })
    }
    try {
        const Emp = await employee.create({
            adminId: id,
            ...payload,
        });
        return res.status(201).json({
            status: true,
            msg: "Employee created successfully",
            employee: Emp,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}


/**
 * @Description get all employees
 * @Route GET /api/employee/all
 * @Access Private 
 */
module.exports.getAllEmployees = async (req, res) => {
    const { search = "", page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    try {
        let query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { empId: { $regex: search, $options: "i" } },
                { phoneNo: { $regex: search, $options: "i" } },
                { CNIC: { $regex: search, $options: "i" } },
            ]
        }
        const Employees = await employee.find(query).skip(skip).limit(limit).lean();
        const total = await employee.countDocuments(query);
        return res.status(200).json({
            status: true,
            msg: "Employees fetched successfully",
            employees: Employees,
            total,
            page,
            limit,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}

/**
 * @Description get specific employee
 * @Route GET /api/employee/employee/:id
 * @Access Private 
 */
module.exports.getEmployee = async (req, res) => {
    const { id } = req.params;
    try {
        const Employee = await employee.findById(id).lean();
        return res.status(200).json({
            status: true,
            msg: "Employee fetched successfully",
            employee: Employee,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}

/**
 * @Description update employee 
 * @Route PUT /api/employee/update/:id
 * @Access Private 
 */
module.exports.updateEmployee = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;
    const result = updateEmployeeSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        })
    }
    try {
        const Employee = await employee.findByIdAndUpdate(id, payload, { new: true });
        return res.status(200).json({
            status: true,
            msg: "Employee updated successfully",
            employee: Employee,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}

/**
 * @Description delete employee
 * @Route PUT /api/employee/delete/:id
 * @Access Private 
 */
module.exports.deleteEmployee = async (req, res) => {
    const { id } = req.params;
    try {
        const Employee = await employee.findByIdAndDelete(id);
        return res.status(200).json({
            status: true,
            msg: "Employee deleted successfully",
            employee: Employee,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        })
    }
}

//Models
const Student = require("../models/student");
const Fee = require("../models/fee");

//Schema
const { studentSchema, studentLoginSchema, studentUpdateSchema } = require("../schema/Students");

//Utils
const genrateToken = require("../utils/GenrateToken");

/**
 * @Description check student serial no
 * @Route POST /api/student/check-std
 * @access private
 */
module.exports.checkStudentSerial = async (req, res) => {
    const { id } = req.user;
    console.log(id);
    const { serialNumber } = req.query;
    console.log(serialNumber);

    try {
        const existingStd = await Student.findOne({ adminId: id, serialNumber });

        if (existingStd) {
            return res.status(409).json({
                status: false,
                msg: "Student with this serialNo already exist",
                student: existingStd,
            });
        }

        return res.status(200).json({
            status: true,
            msg: "SerialNo is valid",
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description create student
 * @Route POST /api/student/create
 * @access private
 */
module.exports.createStudent = async (req, res) => {
    const { id } = req.user;
    const payload = req.body;

    //error handling
    const result = studentSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }
    try {
        // Check for duplicate serial number
        const existingSerialNumber = await Student.findOne({
            adminId: id,
            serialNumber: payload.serialNumber
        });
        if (existingSerialNumber) {
            return res.status(400).json({
                status: false,
                msg: `Serial number ${payload.serialNumber} already exists`,
            });
        }

        // Check for duplicate admission number
        const existingAdmissionNumber = await Student.findOne({
            adminId: id,
            admissionNumber: payload.admissionNumber
        });
        if (existingAdmissionNumber) {
            return res.status(400).json({
                status: false,
                msg: `Admission number ${payload.admissionNumber} already exists`,
            });
        }
        const existingStudent = await Student.findOne({ email: payload.email });
        if (existingStudent) {
            return res.status(400).json({
                status: false,
                msg: "Student already exists",
            });
        }

        const student = await Student.create({
            adminId: id,
            ...payload,
        });
        return res.status(201).json({
            status: true,
            msg: "Student created successfully",
            student,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description login student
 * @Route POST /api/student/login
 * @access private
 */
module.exports.loginStudent = async (req, res) => {
    const payload = req.body;

    //error handling
    const result = studentLoginSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }
    try {
        const student = await Student.findOne({ email: payload.email });
        if (!student) {
            return res.status(400).json({
                status: false,
                msg: "Student not found",
            });
        }
        const isPasswordMatched = await bcrypt.compare(payload.password, student.password);
        if (!isPasswordMatched) {
            return res.status(400).json({
                status: false,
                msg: "Invalid password",
            });
        }
        const token = genrateToken(student._id);
        return res.status(200).json({
            status: true,
            msg: "Student logged in successfully",
            student,
            token,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};

/**
 * @Description get all students (with fee status)
 * @Route GET /api/student/all
 * @access private
 */
module.exports.getAllStudents = async (req, res) => {
    const {
        search,
        feeStatus,
        gender,
        class: className,
        section,
        sessionYear,
        scholarship,
        page = 1,
        limit = 10,
    } = req.query;

    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    try {
        // Build base student query
        const query = {};

        // Text search on multiple fields
        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), "i");
            query.$or = [
                { name: regex },
                { email: regex },
                { fatherName: regex },
                { class: regex },
            ];
        }

        // Simple field filters
        if (gender) {
            query.gender = gender;
        }
        if (className) {
            query.class = className;
        }
        if (section) {
            query.section = section;
        }
        if (sessionYear) {
            query.sessionYear = sessionYear;
        }
        if (scholarship) {
            query.scholarship = scholarship;
        }

        // Build aggregation pipeline
        const pipeline = [
            { $match: query },
            {
                $lookup: {
                    from: "fees",
                    let: { studentId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$studentId", "$$studentId"] },
                            },
                        },
                        ...(feeStatus
                            ? [
                                {
                                    $match: {
                                        paymentStatus: feeStatus,
                                    },
                                },
                            ]
                            : []),
                    ],
                    as: "fees",
                },
            },
        ];

        // If feeStatus is provided, only keep students that have at least one matching fee
        if (feeStatus) {
            pipeline.push({
                $match: {
                    fees: { $ne: [] },
                },
            });
        }

        // Sort + pagination using facet (data + totalCount)
        pipeline.push(
            { $sort: { createdAt: -1 } },
            {
                $facet: {
                    data: [
                        { $skip: skip },
                        { $limit: limitNumber },
                    ],
                    totalCount: [
                        { $count: "count" },
                    ],
                },
            }
        );

        const result = await Student.aggregate(pipeline);
        const students = result[0]?.data || [];
        const total = result[0]?.totalCount[0]?.count || 0;
        const totalPages = Math.ceil(total / limitNumber) || 1;

        return res.status(200).json({
            status: true,
            msg: "Students fetched successfully",
            students,
            pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages,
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
 * @Description get student
 * @Route GET /api/student/student/:id
 * @access private
 */
module.exports.getStudent = async (req, res) => {
    const { id } = req.params;
    try {
        const student = await Student.findById(id);
        return res.status(200).json({
            status: true,
            msg: "Student fetched successfully",
            student,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};

/**
 * @Description update student
 * @Route PUT /api/student/update/:id
 * @access private
 */
module.exports.updateStudent = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;

    //error handling
    const result = studentUpdateSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }
    try {
        const student = await Student.findByIdAndUpdate(id, payload, { new: true });
        return res.status(200).json({
            status: true,
            msg: "Student updated successfully",
            student,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};

/**
 * @Description delete student
 * @Route DELETE /api/student/delete/:id
 * @access private
 */
module.exports.deleteStudent = async (req, res) => {
    const { id } = req.params;
    try {
        const student = await Student.findByIdAndDelete(id);
        return res.status(200).json({
            status: true,
            msg: "Student deleted successfully",
            student,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};

/**
 * @Description find student by serial no
 * @Route POST /api/fee/find
 * @Access private
 */
module.exports.findStudentBySerialNo = async (req, res) => {
    const { serialNumber } = req.query;
    try {
        const student = await Student.findOne({ serialNumber });
        if (!student) {
            return res.status(400).json({
                status: false,
                msg: "Student not found",
            })
        }

        return res.status(200).json({
            status: true,
            msg: "Student fetched successfully",
            student,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};
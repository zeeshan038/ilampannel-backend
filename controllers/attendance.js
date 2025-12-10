const Attendance = require("../models/attendance");
const Employee = require("../models/employees");


/**
 * @Description Create attendance
 * @Route POST api/attendance/create/:teacherId
 * @Access Private
 */
module.exports.createAttendance = async (req, res) => {
    const { id } = req.user;
    const { teacherId } = req.params;
    const { date, status } = req.body;

    try {
        const teacher = await Employee.findById(teacherId);
        if (!teacher) {
            return res.status(404).json({
                status: false,
                msg: "Teacher not found",
            });
        }



        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayIndex = new Date(date).getDay();
        const dayName = days[dayIndex];

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const attendance = await Attendance.findOneAndUpdate(
            {
                adminId: id,
                teacherId,
                date: { $gte: startOfDay, $lte: endOfDay }
            },
            {
                adminId: id,
                teacherId,
                name: teacher.name,
                empId: teacher.empId,
                day: dayName,
                date,
                status,
            },
            { new: true, upsert: true }
        );

        return res.status(200).json({
            status: true,
            msg: "Attendance marked successfully",
            attendance,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to mark attendance",
            error: error.message,
        });
    }
};

/**
 * @Description get Attendance report
 * @Route GET api/attendance/report
 * @Access Private
 */
module.exports.getAttendanceReport = async (req, res) => {
    const { id } = req.user;
    const { date } = req.query;

    try {
        const query = { adminId: id };

        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            query.date = { $gte: startOfDay, $lte: endOfDay };
        }

        const attendance = await Attendance.find(query);

        return res.status(200).json({
            status: true,
            msg: "Attendance report fetched successfully",
            attendance,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch attendance report",
            error: error.message,
        });
    }
};

/**
 * @Description get todays attendance summary
 * @Route GET api/attendance/summary
 * @Access Private
 */
module.exports.getAttendanceSummary = async (req, res) => {
    const { id } = req.user;
    const { search, page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;
    try {
        const query = { adminId: id };

        if (search) {
            query.name = { $regex: search, $options: "i" };
        }

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        query.date = { $gte: startOfDay, $lte: endOfDay };

        const attendance = await Attendance.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();

        const summary = {
            totalPresent: attendance.filter((attendance) => attendance.status === "Present").length,
            totalAbsent: attendance.filter((attendance) => attendance.status === "Absent").length,
            totalLeave: attendance.filter((attendance) => attendance.status === "Leave").length,
        };

        return res.status(200).json({
            status: true,
            msg: "Attendance summary fetched successfully",
            summary,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch attendance summary",
            error: error.message,
        });
    }
};



const router = require("express").Router();
const { createAttendance, getAttendanceReport, getAttendanceSummary } = require("../controllers/attendance");
const { verifyUser } = require("../middlewares/verifyUser");

router.use(verifyUser);

router.post("/create/:teacherId", createAttendance);
router.get("/report", getAttendanceReport);
router.get("/summary", getAttendanceSummary);

module.exports = router;

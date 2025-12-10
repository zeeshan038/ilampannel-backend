const router = require("express").Router();

const {
    getStudentTrend,
    getFeeCollectionReport,
    getStudentRatio,
    getOverallAnalytics,
    getFeeCollectionExpenseReport
} = require("../controllers/dashboard");

const { verifyUser } = require("../middlewares/verifyUser");

router.use(verifyUser);
router.get("/student-trend", getStudentTrend);
router.get("/student-ratio", getStudentRatio);
router.get("/fee-collection", getFeeCollectionReport);
router.get('/fee-collection-report', getFeeCollectionExpenseReport);
router.get("/analytics", getOverallAnalytics);

module.exports = router;

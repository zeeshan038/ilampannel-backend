const router = require("express").Router();
const { createSalary, generateMonthlySalary, getAllSalaries, paySalary, updateSalary, getSalary, deleteSalary, getAnalytics } = require("../controllers/salary");
const { verifyUser } = require("../middlewares/verifyUser");

router.use(verifyUser);

router.post("/create/:employeeId", createSalary);
router.post("/monthly", generateMonthlySalary);
router.get("/all", getAllSalaries);
router.post("/pay/:salaryId", paySalary);
router.put("/update/:salaryId", updateSalary);
router.get("/salary/:salaryId", getSalary);
router.delete("/delete/:salaryId", deleteSalary);
router.get("/analytics", getAnalytics);

module.exports = router;
const router = require("express").Router();

const {
    createExpense,
    getAllExpenses,
    getExpense,
    updateExpense,
    deleteExpense,
    getExpenseSummary
} = require("../controllers/expense");

const { verifyUser } = require("../middlewares/verifyUser");

router.use(verifyUser);

router.post("/create", createExpense);
router.get("/all", getAllExpenses);
router.get("/expense/:id", getExpense);
router.put("/update/:id", updateExpense);
router.delete("/delete/:id", deleteExpense);
router.get("/summary", getExpenseSummary);


module.exports = router;

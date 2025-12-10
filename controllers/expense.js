const Expense = require("../models/expense");
const { expenseSchema } = require("../schema/Expense");

/**
 * @Description Create expense
 * @Route POST api/expense/create
 * @Access Private
 */
module.exports.createExpense = async (req, res) => {
    const { id } = req.user;
    const payload = req.body;

    const result = expenseSchema(payload);
    if (result.error) {
        return res.status(400).json({
            success: false,
            message: result.error.details[0].message,
        });
    }

    try {
        const expense = await Expense.create({
            adminId: id,
            ...payload
        });
        return res.status(201).json({
            status: true,
            msg: "Expense created successfully",
            expense,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to create expense",
            error: error.message,
        });
    }
};

/**
 * @Description get all expenses
 * @Route GET api/expense/all
 * @Access Private
 */
module.exports.getAllExpenses = async (req, res) => {
    let {
        search = "",
        page = 1,
        limit = 10,
        date,
        oldest,
    } = req.query;

    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;
    const skip = (page - 1) * limit;
    try {
        const query = {};

        if (search) {
            query.$or = [
                { description: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } },
            ];
        }

        // Filter by date (single day range)
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            // Assuming you want to filter by createdAt
            query.createdAt = { $gte: startOfDay, $lte: endOfDay };
        }

        // default: newest first
        let sortOption = { createdAt: -1 };

        // if ?oldest=true → oldest first
        if (String(oldest).toLowerCase() === "true") {
            sortOption = { createdAt: 1 };
        }

        const expenses = await Expense.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(limit)
            .lean();

        const total = await Expense.countDocuments(query);

        return res.status(200).json({
            status: true,
            msg: "Expenses fetched successfully",
            expenses,
            total,
            page,
            limit,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch expenses",
            error: error.message,
        });
    }
};


/**
 * @Description get specific expense   
 * @Route GET api/expense/expense/:id
 * @Access Private
 */
module.exports.getExpense = async (req, res) => {
    const { id } = req.params;

    try {
        const expense = await Expense.findById(id).lean();
        return res.status(200).json({
            status: true,
            msg: "Expense fetched successfully",
            expense,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch expense",
            error: error.message,
        });
    }
};


/**
 * @Description update expense  
 * @Route PUT api/expense/update/:id
 * @Access Private
 */
module.exports.updateExpense = async (req, res) => {
    const { id } = req.params;
    const payload = req.body;

    const result = expenseSchema(payload);
    if (result.error) {
        return res.status(400).json({
            status: false,
            msg: result.error.details[0].message,
        });
    }

    try {
        const expense = await Expense.findByIdAndUpdate(id, payload, { new: true }).lean();
        return res.status(200).json({
            status: true,
            msg: "Expense updated successfully",
            expense,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to update expense",
            error: error.message,
        });
    }
};

/**
 * @Description delete expense   
 * @Route DELETE api/expense/delete/:id
 * @Access Private
 */
module.exports.deleteExpense = async (req, res) => {
    const { id } = req.user;
    const { id: expenseId } = req.params;

    try {
        // Find by expense ID AND admin ID to ensure ownership
        const expense = await Expense.findOneAndDelete({ _id: expenseId, adminId: id }).lean();

        if (!expense) {
            return res.status(404).json({
                status: false,
                msg: "Expense not found or you are not authorized to delete it",
            });
        }

        return res.status(200).json({
            status: true,
            msg: "Expense deleted successfully",
            expense,
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to delete expense",
            error: error.message,
        });
    }
};

/**
 * @Description get total no of expeses and the total amount of expenses
 * @Route GET api/expense/summary
 * @Access Private
 */
module.exports.getExpenseSummary = async (req, res) => {
    try {
        const summary = await Expense.aggregate([
            {
                $group: {
                    _id: null,
                    totalExpenses: { $sum: "$amount" },
                    totalExpensesCount: { $sum: 1 },
                },
            },
        ]);

        return res.status(200).json({
            status: true,
            msg: "Expense summary fetched successfully",
            summary: summary[0] || { totalExpenses: 0, totalExpensesCount: 0 },
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: "Failed to fetch expense summary",
            error: error.message,
        });
    }
};
const router = require("express").Router();

const {
    getAllFees,
    getFee,
    updateFee,
    deleteFee,
    getFeeAnalytics,
    generateMonthlyVoucher,
    genrateBulkVoucherForAll,
    generateMonthlyVouchersForAll,
    payVoucher,
    getUnpaidVouchers,
    createFeeVoucher
} = require("../controllers/fee");

const { verifyUser } = require("../middlewares/verifyUser");

router.use(verifyUser);

// Voucher generation routes
router.get("/monthly-voucher-all", generateMonthlyVouchersForAll);
router.get("/monthly-voucher/:studentId", generateMonthlyVoucher);
router.get("/bulk-voucher-all", genrateBulkVoucherForAll);
router.get("/unpaid-vouchers/:studentId", getUnpaidVouchers);

// Payment routes
router.post("/pay-voucher/:voucherId", payVoucher);
router.post(["/create-fee-voucher/:studentId", "/create-fee-voucher:studentId"], createFeeVoucher);
router.get("/analytics", getFeeAnalytics);
router.get("/all", getAllFees);
router.get("/fees/:id", getFee);
router.put("/update/:id", updateFee);
router.delete("/delete/:id", deleteFee);

module.exports = router;
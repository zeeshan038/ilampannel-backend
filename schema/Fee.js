const Joi = require("joi");


module.exports.feeSchema = (payload) => {
    const schema = Joi.object({
        serialNumber: Joi.string().required().messages({
            "string.empty": "Serial number is required.",
            "any.required": "Serial number is a mandatory field.",
        }),
        month: Joi.number().required().messages({
            "number.base": "Month must be a number.",
            "any.required": "Month is a mandatory field.",
        }),
        year: Joi.number().required().messages({
            "number.base": "Year must be a number.",
            "any.required": "Year is a mandatory field.",
        }),
        amount: Joi.number().required().messages({
            "number.base": "Amount must be a number.",
            "any.required": "Amount is a mandatory field.",
        }),
        class: Joi.string().required().messages({
            "string.empty": "Class is required.",
            "any.required": "Class is a mandatory field.",
        }),
        section: Joi.string().required().messages({
            "string.empty": "Section is required.",
            "any.required": "Section is a mandatory field.",
        }),
        paidAmount: Joi.number().required().messages({
            "number.base": "Paid amount must be a number.",
            "any.required": "Paid amount is a mandatory field.",
        }),
        feeType: Joi.string().required().messages({
            "string.empty": "Fee type is required.",
            "any.required": "Fee type is a mandatory field.",
        }),
        paymentStatus: Joi.string().required().messages({
            "string.empty": "Payment status is required.",
            "any.required": "Payment status is a mandatory field.",
        }),
    })
    const result = schema.validate(payload);
    return result;
}

// Voucher generation schema
module.exports.voucherGenerationSchema = (payload) => {
    const schema = Joi.object({
        month: Joi.number().min(1).max(12).optional().messages({
            "number.base": "Month must be a number.",
            "number.min": "Month must be between 1 and 12.",
            "number.max": "Month must be between 1 and 12.",
        }),
        year: Joi.number().min(2000).max(2100).optional().messages({
            "number.base": "Year must be a number.",
            "number.min": "Year must be between 2000 and 2100.",
            "number.max": "Year must be between 2000 and 2100.",
        }),
        feeType: Joi.string().valid("Admission Fee", "Monthly Fee", "Transport Fee", "Exam Fee", "Other").optional().messages({
            "any.only": "Fee type must be one of: Admission Fee, Monthly Fee, Transport Fee, Exam Fee, Other.",
        }),
        startMonth: Joi.number().min(1).max(12).optional(),
        startYear: Joi.number().min(2000).max(2100).optional(),
        endMonth: Joi.number().min(1).max(12).optional(),
        endYear: Joi.number().min(2000).max(2100).optional(),
    }).unknown(false);

    const result = schema.validate(payload);
    return result;
}
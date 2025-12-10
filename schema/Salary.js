const joi = require("joi");

module.exports.salarySchema = (payload) => {
    const schema = joi.object({
        name: joi.string().required().messages({
            "string.empty": "Name is required.",
            "any.required": "Name is a mandatory field.",
        }),
        empId: joi.string().required().messages({
            "string.empty": "Employee ID is required.",
            "any.required": "Employee ID is a mandatory field.",
        }),
        month: joi.number().required().messages({
            "number.base": "Month must be a number.",
            "any.required": "Month is a mandatory field.",
        }),
        year: joi.number().required().messages({
            "number.base": "Year must be a number.",
            "any.required": "Year is a mandatory field.",
        }),
        amount: joi.number().required().messages({
            "number.base": "Amount must be a number.",
            "any.required": "Amount is a mandatory field.",
        }),
        bonus: joi.number().default(0).messages({
            "number.base": "Bonus must be a number.",
            "any.default": "Bonus is a mandatory field.",
        }),
        deductionAmount: joi.number().default(0).messages({
            "number.base": "Deduction amount must be a number.",
            "any.default": "Deduction amount is a mandatory field.",
        }),
        salaryPaidAmount: joi.number().default(0).messages({
            "number.base": "Salary paid amount must be a number.",
            "any.default": "Salary paid amount is a mandatory field.",
        }),
        salaryPaidAt: joi.date().allow(null).messages({
            "date.base": "Salary paid at must be a date.",
        }),
        status: joi.string().default("pending").messages({
            "string.base": "Status must be a string.",
            "any.default": "Status is a mandatory field.",
        }),
        paymentMode: joi.string().default("cash").messages({
            "string.base": "Payment mode must be a string.",
            "any.default": "Payment mode is a mandatory field.",
        }),
        role: joi.string().default("teacher").messages({
            "string.base": "Role must be a string.",
            "any.default": "Role is a mandatory field.",
        }),
    }).unknown(true);

    const result = schema.validate(payload);
    return result;
};
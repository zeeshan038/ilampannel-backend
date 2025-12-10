const joi = require('joi');

//Employee Managment Schema
module.exports.expenseSchema = (payload) => {
    const schema = joi.object({
        amount: joi.number().required().messages({
            'number.base': 'Amount must be a number',
            'any.required': 'Amount is required'
        }),
        category: joi.string().optional().messages({
            'string.empty': 'Category is required',
            'any.required': 'Category is required'
        }),
        description: joi.string().optional().messages({
            'string.empty': 'Description is required',
            'any.required': 'Description is required'
        }),
        date: joi.date().optional().messages({
            'date.base': 'Date is required',
            'any.required': 'Date is required'
        })
    }).unknown(false);

    const result = schema.validate(payload);
    return result;
};
const joi = require('joi');

//Employee Managment Schema
module.exports.employeeSchema = (payload) => {
  const schema = joi.object({
    email: joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required'
    }),
    password: joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters long',
      'string.empty': 'Password is required',
      'any.required': 'Password is required'
    }),
    empId: joi.string().required().messages({
      'string.empty': 'Employee ID is required',
      'any.required': 'Employee ID is required'
    }),
    name: joi.string().required().messages({
      'string.empty': 'Name is required',
      'any.required': 'Name is required'
    }),
    phoneNo: joi.string().required().messages({
      'string.empty': 'Phone number is required',
      'any.required': 'Phone number is required'
    }),
    profileImage: joi.string().optional().messages({
      'string.empty': 'Profile image is required',
      'any.required': 'Profile image is required'
    }),
    CNIC: joi.string().required().messages({
      'string.empty': 'CNIC is required',
      'any.required': 'CNIC is required'
    }),
    salary: joi.object({
      amount: joi.number().required().messages({
        'number.base': 'Salary amount must be a number',
        'any.required': 'Salary amount is required'
      })
    }).required().messages({
      'object.base': 'Salary details are required',
      'any.required': 'Salary details are required'
    }),
    salaryStatus: joi.string().valid('paid', 'unpaid').optional().messages({
      'string.empty': 'Salary status is required',
      'any.only': 'Salary status must be either paid or unpaid'
    }),
    deductionAmount: joi.number().optional().messages({
      'number.base': 'Deduction amount must be a number'
    }),
    salaryPaidAmount: joi.number().optional().messages({
      'number.base': 'Salary paid amount must be a number'
    }),
    salaryPaidAt: joi.date().optional().messages({
      'date.base': 'Salary paid date must be a valid date'
    }),
    subject: joi.array().optional().messages({
      'array.base': 'Subject must be an array'
    }),
    class: joi.array().optional().messages({
      'array.base': 'Class must be an array'
    }),
    role: joi.string()
      .valid('accountant', 'librarian', 'sweaper', 'principal', 'security', 'teacher', 'officeboy')
      .required()
      .messages({
        'string.empty': 'Role is required',
        'any.required': 'Role is required',
        'any.only': 'Role must be one of the allowed values'
      })
  }).unknown(false);

  const result = schema.validate(payload);
  return result;
};

// update employee schema
module.exports.updateEmployeeSchema = (payload) => {
  const schema = joi.object({
    email: joi.string().email().optional().messages({
      'string.email': 'Please provide a valid email address',
      'string.empty': 'Email is required',
      'any.required': 'Email is required'
    }),
    password: joi.string().min(6).optional().messages({
      'string.min': 'Password must be at least 6 characters long',
      'string.empty': 'Password is required',
      'any.required': 'Password is required'
    }),
    empId: joi.string().optional().messages({
      'string.empty': 'Employee ID is required',
      'any.required': 'Employee ID is required'
    }),
    name: joi.string().optional().messages({
      'string.empty': 'Name is required',
      'any.required': 'Name is required'
    }),
    phoneNo: joi.string().optional().messages({
      'string.empty': 'Phone number is required',
      'any.required': 'Phone number is required'
    }),
    profileImage: joi.string().optional().messages({
      'string.empty': 'Profile image is required',
      'any.required': 'Profile image is required'
    }),
    CNIC: joi.string().optional().messages({
      'string.empty': 'CNIC is required',
      'any.required': 'CNIC is required'
    }),
    salary: joi.object({
      amount: joi.number().optional().messages({
        'number.base': 'Salary amount must be a number',
        'any.required': 'Salary amount is required'
      })
    }).optional().messages({
      'object.base': 'Salary details are required',
      'any.required': 'Salary details are required'
    }),
    salaryStatus: joi.string().valid('paid', 'unpaid').optional().messages({
      'string.empty': 'Salary status is required',
      'any.only': 'Salary status must be either paid or unpaid'
    }),
    deductionAmount: joi.number().optional().messages({
      'number.base': 'Deduction amount must be a number'
    }),
    salaryPaidAmount: joi.number().optional().messages({
      'number.base': 'Salary paid amount must be a number'
    }),
    salaryPaidAt: joi.date().optional().messages({
      'date.base': 'Salary paid date must be a valid date'
    }),
    subjects: joi.array().optional().messages({
      'array.base': 'Subjects must be an array'
    }),
    class: joi.array().optional().messages({
      'array.base': 'Class must be an array'
    }),
    role: joi.string()
      .valid('accountant', 'librarian', 'sweaper', 'principal', 'security', 'teacher', 'officeboy')
      .optional()
      .messages({
        'string.empty': 'Role is required',
        'any.required': 'Role is required',
        'any.only': 'Role must be one of the allowed values'
      })
  }).unknown(false);

  const result = schema.validate(payload);
  return result;
};



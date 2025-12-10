const Joi = require("joi");

// Create student schema
module.exports.studentSchema = (payload) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please provide a valid email address.",
      "string.empty": "Email is required.",
      "any.required": "Email is a mandatory field.",
    }),
    admissionNumber: Joi.string().required().messages({
      "string.empty": "Admission number is required.",
      "any.required": "Admission number is a mandatory field.",
    }),
    password: Joi.string().min(6).max(200).required().messages({
      "string.min": "Password must be at least 6 characters long.",
      "string.max": "Password cannot exceed 200 characters.",
      "string.empty": "Password is required.",
      "any.required": "Password is a mandatory field.",
    }),

    name: Joi.string().required().messages({
      "string.empty": "Name is required.",
      "any.required": "Name is a mandatory field.",
    }),

    fatherName: Joi.string().required().messages({
      "string.empty": "Father name is required.",
      "any.required": "Father name is a mandatory field.",
    }),

    gender: Joi.string()
      .valid("Male", "Female", "Other")
      .required()
      .messages({
        "any.only": "Gender must be Male, Female, or Other.",
        "any.required": "Gender is a mandatory field.",
      }),

    dateOfBirth: Joi.date().required().messages({
      "date.base": "Date of birth must be a valid date.",
      "any.required": "Date of birth is a mandatory field.",
    }),

    fatherCNIC: Joi.string().required().messages({
      "string.empty": "Father CNIC is required.",
      "any.required": "Father CNIC is a mandatory field.",
    }),

    fatherPhoneNo: Joi.number().required().messages({
      "number.base": "Father phone number must be a number.",
      "any.required": "Father phone number is a mandatory field.",
    }),

    emergencyContact: Joi.number().required().messages({
      "number.base": "Emergency contact must be a number.",
      "any.required": "Emergency contact is a mandatory field.",
    }),

    address: Joi.string().required().messages({
      "string.empty": "Address is required.",
      "any.required": "Address is a mandatory field.",
    }),

    feeAmount: Joi.number().required().messages({
      "number.base": "Fee amount must be a number.",
      "any.required": "Fee amount is a mandatory field.",
    }),

    rollNumber: Joi.string().required().messages({
      "string.empty": "Roll number is required.",
      "any.required": "Roll number is a mandatory field.",
    }),

    profileImage: Joi.string().uri().optional().messages({
      "string.uri": "Profile image must be a valid URL.",
    }),

    class: Joi.string().required().messages({
      "string.empty": "Class is required.",
      "any.required": "Class is a mandatory field.",
    }),

    section: Joi.string().optional(),

    addmissionDate: Joi.date().required().messages({
      "date.base": "Admission date must be a valid date.",
      "any.required": "Admission date is a mandatory field.",
    }),

    sessionYear: Joi.string().required().messages({
      "string.empty": "Session year is required.",
      "any.required": "Session year is a mandatory field.",
    }),

    previousSchool: Joi.string().optional(),

    addmissionFee: Joi.number().optional().messages({
      "number.base": "Admission fee must be a number.",
    }),

    transportFee: Joi.number().optional().messages({
      "number.base": "Transport fee must be a number.",
    }),

    scholarship: Joi.string()
      .valid("Merit", "Half", "Full")
      .optional()
      .messages({
        "any.only": "Scholarship must be Merit, Half, or Full.",
      }),
    serialNumber: Joi.string().required().messages({
      "string.empty": "Serial number is required.",
      "any.required": "Serial number is a mandatory field.",
    }),
    role: Joi.string().default("student"),
  }).unknown(false); // prevent extra fields

  return schema.validate(payload);
};

// Student login schema
module.exports.studentLoginSchema = (payload) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please provide a valid email address.",
      "string.empty": "Email is required.",
      "any.required": "Email is a mandatory field.",
    }),
    password: Joi.string().min(6).max(200).required().messages({
      "string.min": "Password must be at least 6 characters long.",
      "string.max": "Password cannot exceed 200 characters.",
      "string.empty": "Password is required.",
      "any.required": "Password is a mandatory field.",
    }),
  }).unknown(false);

  const result = schema.validate(payload);
  return result;
};

// Update student schema
module.exports.studentUpdateSchema = (payload) => {
  const schema = Joi.object({
    serialNumber: Joi.string().required().messages({
      "string.empty": "Serial number is required.",
      "any.required": "Serial number is a mandatory field.",
    }),
    admissionNumber: Joi.string().required().messages({
      "string.empty": "Admission number is required.",
      "any.required": "Admission number is a mandatory field.",
    }),
    rollNumber: Joi.string().required().messages({
      "string.empty": "Roll number is required.",
      "any.required": "Roll number is a mandatory field.",
    }),
    email: Joi.string().email().messages({
      "string.email": "Please provide a valid email address.",
    }),

    password: Joi.string().min(6).max(200).messages({
      "string.min": "Password must be at least 6 characters long.",
      "string.max": "Password cannot exceed 200 characters.",
    }),

    name: Joi.string().messages({
      "string.empty": "Name cannot be empty.",
    }),

    fatherName: Joi.string().messages({
      "string.empty": "Father name cannot be empty.",
    }),

    gender: Joi.string().valid("Male", "Female", "Other").messages({
      "any.only": "Gender must be Male, Female, or Other.",
    }),

    dateOfBirth: Joi.date().messages({
      "date.base": "Date of birth must be a valid date.",
    }),

    fatherCNIC: Joi.string().messages({
      "string.empty": "Father CNIC cannot be empty.",
    }),

    fatherPhoneNo: Joi.number().messages({
      "number.base": "Father phone number must be a number.",
    }),

    emergencyContact: Joi.number().messages({
      "number.base": "Emergency contact must be a number.",
    }),

    address: Joi.string().messages({
      "string.empty": "Address cannot be empty.",
    }),

    feeAmount: Joi.number().messages({
      "number.base": "Fee amount must be a number.",
    }),

    rollNumber: Joi.string().messages({
      "string.empty": "Roll number cannot be empty.",
    }),

    profileImage: Joi.string().uri().messages({
      "string.uri": "Profile image must be a valid URL.",
    }),

    class: Joi.string().messages({
      "string.empty": "Class cannot be empty.",
    }),

    section: Joi.string().messages({
      "string.empty": "Section cannot be empty.",
    }),

    addmissionDate: Joi.date().messages({
      "date.base": "Admission date must be a valid date.",
    }),

    sessionYear: Joi.string().messages({
      "string.empty": "Session year cannot be empty.",
    }),

    previousSchool: Joi.string(),

    addmissionFee: Joi.number().messages({
      "number.base": "Admission fee must be a number.",
    }),

    transportFee: Joi.number().messages({
      "number.base": "Transport fee must be a number.",
    }),

    scholarship: Joi.string()
      .valid("Merit", "Half", "Full")
      .messages({
        "any.only": "Scholarship must be Merit, Half, or Full.",
      }),

    role: Joi.string().valid("student").messages({
      "any.only": "Role must only be 'student'.",
    }),
  }).unknown(false);

  return schema.validate(payload);
};
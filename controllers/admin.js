//NPM Package
const bcrypt = require("bcrypt");

//Utils
const genrateToken = require("../utils/GenrateToken");

//Models
const User = require("../models/admin");

//Schema
const { signupSchema, loginSchema , userSchema , passwordSchema} = require("../schema/User");

/**
 * @Description register user
 * @Route POST /api/user/register
 * @access public
 */
module.exports.registerUser = async (req, res) => {
    const payload = req.body;
   console.log(payload);
    //error handling
    const result = signupSchema(payload);
    if (result.error) {
        return res.status(400).json({
            success: false,
            message: result.error.details[0].message,
        });
    }
    try {
        const existingUser = await User.findOne({ email: payload.email });
        if (existingUser) {
            return res.status(400).json({
                status: false,
                msg: "User already exists",
            });
        }
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(payload.password, salt);
    
        const user = await User.create({
            name: payload.name,
            email: payload.email,
            password: hashedPassword,
            instituteName: payload.instituteName,
            instituePicture: payload.institutePicture,
            role: payload.role || "admin",
        });
        
        const token = genrateToken(user._id);

        return res.status(201).json({
            status: true,
            msg: "User registered successfully",
            id : user._id,
            name : user.name,
            email : user.email,
            instituteName : user.instituteName,
            instituePicture : user.institutePicture,
            role : user.role,
            token,
        })
       
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description login user
 * @Route POST /api/user/login
 * @access public
 */
module.exports.loginUser = async (req, res) => {
    const payload = req.body;

    //error handling
    const result = loginSchema(payload);
    if (result.error) {
        return res.status(400).json({
            success: false,
            message: result.error.details[0].message,
        });
    }
    try {
        const user = await User.findOne({ email: payload.email }).select("+password");
        if (!user) {
            return res.status(400).json({
                status: false,
                msg: "User not found",
            });
        }
        const isPasswordMatched = await bcrypt.compare(payload.password, user.password);
        if (!isPasswordMatched) {
            return res.status(400).json({
                status: false,
                msg: "Invalid password",
            });
        }
        const token = genrateToken(user._id);
        console.log('user' , user);
        return res.status(200).json({
            status: true,
            msg: "User logged in successfully",
            id : user._id,
            name : user.name,
            email : user.email,
            instituteName : user.instituteName,
            instituePicture : user.instituePicture,
            role : user.role,
            token,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};

/**
 * @Description update user
 * @Route PUT /api/user/update
 * @access private
 */
 module.exports.updateUser = async (req, res) => {
    const payload = req.body;

    //error handling
    const result = userSchema(payload);
    if (result.error) {
        return res.status(400).json({
            success: false,
            message: result.error.details[0].message,
        });
    }
    try {
        const user = await User.findByIdAndUpdate(req.user.id, payload, { new: true });
        return res.status(200).json({
            status: true,
            msg: "User updated successfully",
            user,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message,
        });
    }
};
  
/**
 * @Description change password
 * @Route PUT /api/user/change-password
 * @access private
 */
module.exports.changePassword = async (req, res) => {
    const {id} = req.user;
    const payload = req.body;

    //error handling
    const result = passwordSchema(payload);
    if (result.error) {
        return res.status(400).json({
            success: false,
            message: result.error.details[0].message,
        });
    }
    try {
        const user = await User.findByIdAndUpdate(id, { password: payload.newPassword }, { new: true });
        return res.status(200).json({
            status: true,
            msg: "Password changed successfully",
            user,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};

/**
 * @Description get user
 * @Route GET /api/user/whoami
 * @access private
 */
module.exports.getUser = async (req, res) => {
    const { id } = req.user;
    try {
        const user = await User.findById(id);
        return res.status(200).json({
            status: true,
            msg: "User fetched successfully",
            user,
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            msg: error.message
        });
    }
};



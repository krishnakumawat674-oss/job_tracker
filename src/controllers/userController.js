const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken')


const registeruser = async (req, res, next) => {
  try {
    // 1. Check request body
    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return res.status(400).json({
        message: "Please provide valid request data.",
        success: false,
      });
    }

    // 2. Check required fields
    const { name, email: rawEmail, password } = data;

    if (
      typeof name !== "string" ||
      typeof rawEmail !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !rawEmail.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        message: "Name, email and password are required.",
        success: false,
      });
    }

    // 3. Normalize and validate name
    const cleanName = name.trim();

    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({
        message: "Name must be between 2 and 50 characters.",
        success: false,
      });
    }

    // 4. Normalize and validate email
    const email = rawEmail.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length > 254 || !emailRegex.test(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
        success: false,
      });
    }

    // 5. Validate password
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long.",
        success: false,
      });
    }

    // 6. Check duplicate email
    const alreadyUser = await userModel.findOne({ email });

    if (alreadyUser) {
      return res.status(409).json({
        message: "This email is already registered.",
        success: false,
      });
    }

    // 7. Hash password
    const hashPassword = await bcrypt.hash(password, 10);

    // 8. Create user
    const user = await userModel.create({
      name: cleanName,
      email,
      password: hashPassword,
    });

    // 9. Send safe response
    return res.status(201).json({
      message: "Registration successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      success: true,
    });
  } catch (error) {
    // Handle duplicate-key race condition, if a unique index exists
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email is already registered.",
        success: false,
      });
    }

    // Pass unexpected errors to central error middleware
    return next(error);
  }
};


const loginUser = async (req, res, next) => {
  try {
    // 1. Validate request body
    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return res.status(400).json({
        message: "Please provide valid request data.",
        success: false,
      });
    }

    // 2. Validate required fields
    const { email: rawEmail, password } = data;

    if (
      typeof rawEmail !== "string" ||
      typeof password !== "string" ||
      !rawEmail.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        message: "Email and password are required.",
        success: false,
      });
    }

    // 3. Normalize email
    const email = rawEmail.trim().toLowerCase();

    // 4. Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length > 254 || !emailRegex.test(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
        success: false,
      });
    }

    // 5. Find user and explicitly select password hash
    const user = await userModel
      .findOne({ email })
      .select("+password");

    // Use the same response for unknown email and wrong password
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
        success: false,
      });
    }

    // 6. Verify password
    const checkPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!checkPassword) {
      return res.status(401).json({
        message: "Invalid email or password.",
        success: false,
      });
    }

    // 7. Create access token
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRATION }
    );

    // 8. Send cookie and safe response
    return res
      .cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/",
      })
      .status(200)
      .json({
        message: "Login successful.",
        success: true,
      });
  } catch (error) {
    // Pass unexpected errors to central error middleware
    return next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.userId;
  
    const user = await userModel.findById(userId)
  
    if(!user) {
      return res.status(404).json({
        message : "user does not exists",
        success : false
      })
    }
  
    return res.status(200).json({
      id : user._id,
       name : user.name,
      email : user.email,
    success : true
    })
  
  } catch (error) {
    next(error)
  }
}

const logoutUser = async (req, res, next) => {
   try {
    res
    .clearCookie("accessToken", {
      httpOnly : true,
      secure : true,
      sameSite : "none",
      path : "/"
    })
    .status(200)
    .json({
      "message" : "User logout successfully",
      success : true
    })
   } catch (error) {
    next(error)
   }
}


module.exports = { registeruser, loginUser, getCurrentUser, logoutUser };

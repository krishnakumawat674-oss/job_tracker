const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken')

const registeruser = async (req, res) => {
  const data = req.body;

  const alreadyUser = await userModel.findOne({ email: data.email });

  if (alreadyUser) {
    return res.status(409).json({
      message: "this email is already registered",
      success: false,
    });
  }

  const hashPassword = await bcrypt.hash(data.password, 10);

  const user = await userModel.create({
    name: data.name,
    email: data.email,
    password: hashPassword,
  });

  return res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    success: true,
  });
};

const loginUser = async (req, res) => {
    const data  = req.body

    const user = await userModel.findOne({email : data.email})

    if(!user) {
        return res.status(401).json({
            message : "Unauthorized",
            success : false
        })
    }
    
    const checkPassword = await bcrypt.compare(data.password, user.password)

    if(!checkPassword) {
        return res.status(401).json({
            message : "Unauthorized",
            success : false
        })
    }

    const accessToken = jwt.sign(
        {userId : user._id},
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn : process.env.ACCESS_TOKEN_EXPIRATION} 
    )

    return res
    .cookie("accessToken", accessToken,
        {
            httpOnly : true,
            secure : false,
            sameSite : "strict"

        }
    )
    .status(200)
    .json({
        message : "login successfull",
        success : true
    })
}

module.exports = { registeruser, loginUser };

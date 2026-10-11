
const errMiddleware = async (err, req, res, next) => {
console.error(err)

  // Authentication error
  if (err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError") {
    return res.status(401).json({
      message: "Invalid or expired token.",
      success: false,
    });
  }

//Mongoose validation error
if(err.name === "ValidationError") {
    return res.status(400).json({
        message : "please check your application details.",
        errors : Object.values(err.errors).map(
            (item) => item.message
        ),
        success : false
    })
}

if(err.name === "CastError") {
    return res.status(400).json({
        message : "Invalid application ID.",
        success : false
    })
}

return res.status(500).json({
    message : "Something went wrong. Please try again later.",
    success : false
})
}

module.exports = errMiddleware
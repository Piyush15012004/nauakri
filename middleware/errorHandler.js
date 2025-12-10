// middleware/errorHandler.js
module.exports = (err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(500).json({ message: "Server error", error: err.message || err });
};
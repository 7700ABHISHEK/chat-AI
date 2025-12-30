export function notFound(req, res) {
  return res.status(404).json({ success: false, message: "NOT_FOUND" });
}

export function errorHandler(err, req, res, next) {
  console.error("❌ Error:", err);

  const status = err.statusCode || 500;
  const message = err.message || "SERVER_ERROR";

  return res.status(status).json({
    success: false,
    message
  });
}

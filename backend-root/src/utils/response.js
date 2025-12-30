export function ok(res, data = {}, message = "OK") {
  return res.status(200).json({ success: true, message, data });
}

export function created(res, data = {}, message = "CREATED") {
  return res.status(201).json({ success: true, message, data });
}

export function fail(res, status = 400, message = "BAD_REQUEST", data = {}) {
  return res.status(status).json({ success: false, message, data });
}

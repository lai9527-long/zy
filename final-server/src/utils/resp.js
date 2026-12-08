// Unified API response helpers: { code, msg, data }
// code = 0 means success; non-zero maps to business/HTTP errors.
function ok(res, data = null, msg = 'ok') {
  res.json({ code: 0, msg, data });
}

function fail(res, httpStatus, msg, code) {
  res.status(httpStatus).json({ code: code ?? httpStatus, msg, data: null });
}

module.exports = { ok, fail };

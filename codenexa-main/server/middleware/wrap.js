// Express 4 does not catch errors from async handlers. This sends them to the error handler instead of crashing the server.
export default (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

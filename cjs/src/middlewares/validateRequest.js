const { sendFail } = require('../utils/responseHandler');

const validateRequest = (schema) => (req, res, next) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (err) {
    const issues = err && (err.issues || err.errors);
    if (Array.isArray(issues)) {
      const formattedErrors = issues.reduce((acc, error) => {
        const path = error.path.join('.');
        acc[path] = error.message;
        return acc;
      }, {});
      return sendFail(res, 400, formattedErrors);
    }
    return sendFail(res, 400, { error: 'Validation failed' });
  }
};

module.exports = validateRequest;

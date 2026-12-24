import config from '../config/index.js';
import { sendError } from '../utils/responseHandler.js';
// eslint-disable-next-line no-unused-vars
const globalErrorhandler = (err, req, res, _next) => {
  const statusCode = err && err.statusCode ? err.statusCode : 500;
  let message = (err && err.message) || 'Internal Server Error';

  if (config.env !== 'production' && err && err.stack) {
    message = message + ' | Trace: ' + err.stack;
  }

  sendError(res, statusCode, message);
};

export default globalErrorhandler;

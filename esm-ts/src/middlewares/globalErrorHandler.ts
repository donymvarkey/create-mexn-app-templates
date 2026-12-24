import { Request, Response, NextFunction } from 'express';
import config from '../config/index.js';
import { EApplicationEnvironment } from '../constants/application.js';
import { sendError } from '../utils/responseHandler.js';
import { THttpError } from '../types/index.js';

export default (
  err: THttpError | Error,
  _: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  __: NextFunction
) => {
  const statusCode = (err as THttpError).statusCode || 500;
  let message = err?.message || 'Internal Server Error';

  const stack = (err as Error)?.stack;
  if (config.env !== EApplicationEnvironment.PRODUCTION && stack) {
    message = message + ' | Trace: ' + stack;
  }

  sendError(res, statusCode, message);
};

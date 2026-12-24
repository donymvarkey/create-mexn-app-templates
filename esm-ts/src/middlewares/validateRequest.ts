import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodType } from 'zod';
import { sendFail } from '../utils/responseHandler.js';

const validateRequest =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const formattedErrors = err.issues.reduce<Record<string, string>>((acc, error) => {
          const path = error.path.join('.');
          acc[path] = error.message;
          return acc;
        }, {});
        sendFail(res, 400, formattedErrors);
        return;
      }
      sendFail(res, 400, { error: 'Validation failed' });
    }
  };

export default validateRequest;

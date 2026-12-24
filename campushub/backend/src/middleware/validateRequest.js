import { validationResult } from "express-validator";
import { AppError } from "./errorHandler.js";

/**
 * Collects express-validator failures and forwards a clean 400 response.
 */
export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));

  return next(new AppError(formattedErrors[0].message, 400, formattedErrors));
}

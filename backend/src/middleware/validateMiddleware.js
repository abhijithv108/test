/**
 * Zod request validation middleware factory.
 * Parses and replaces req[target] with sanitized, typed output on success.
 */

const { AppError } = require('./errorMiddleware');

/**
 * Validates `req.body`, `req.query`, or `req.params` against a Zod schema.
 * @param {import('zod').ZodTypeAny} schema - Zod schema to validate against
 * @param {'body'|'query'|'params'} [target='body'] - Request property to validate
 */
function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, formattedErrors));
    }

    req[target] = result.data;
    return next();
  };
}

module.exports = validate;

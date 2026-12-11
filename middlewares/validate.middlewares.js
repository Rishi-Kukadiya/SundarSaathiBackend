export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });
  if (error) {
    return res.status(400).json({
      success: false,
      errors: error.details.map((d) => d.message)[0],
    });
  }
  req.body = value;
  next();
};

export const validateParams = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.params);
  if (error)
    return res
      .status(400)
      .json({ success: false, errors: error.details.map((d) => d.message) });
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    return res
      .status(400)
      .json({ success: false, errors: error.details.map((d) => d.message) });
  }
  res.locals.query = value;
  next();
};

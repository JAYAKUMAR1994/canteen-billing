function validate(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details.map((item) => item.message).join(", ") });
    }
    req.body = error ? req.body : schema.validate(req.body, { stripUnknown: true }).value;
    next();
  };
}

module.exports = validate;

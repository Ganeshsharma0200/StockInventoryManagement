const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }

  if (value && typeof value === "object") {
    return Object.entries(value).reduce((safe, [key, item]) => {
      if (key.startsWith("$") || key.includes(".")) {
        return safe;
      }

      safe[key] = sanitizeObject(item);
      return safe;
    }, {});
  }

  if (typeof value === "string") {
    return value.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  }

  return value;
};

const applySanitizedObject = (target, source) => {
  Object.keys(target || {}).forEach((key) => {
    delete target[key];
  });
  Object.assign(target, source);
};

const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeObject(req.body);
  }

  if (req.params && typeof req.params === "object") {
    applySanitizedObject(req.params, sanitizeObject(req.params));
  }

  if (req.query && typeof req.query === "object") {
    applySanitizedObject(req.query, sanitizeObject(req.query));
  }

  next();
};

module.exports = {
  sanitizeRequest,
};

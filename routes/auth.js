const router = require("express").Router();
const Joi = require("joi");
const validate = require("../middleware/validate");
const { login, me } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, me);

module.exports = router;

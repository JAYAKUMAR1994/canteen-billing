const router = require("express").Router();
const Joi = require("joi");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/authMiddleware");
const { listTokens, updateTokenStatus } = require("../controllers/tokenController");

const statusSchema = Joi.object({
  status: Joi.string().valid("Pending", "Completed").required(),
});

router.get("/", authenticate, listTokens);
router.patch("/:id", authenticate, validate(statusSchema), updateTokenStatus);

module.exports = router;

const router = require("express").Router();
const Joi = require("joi");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { getSettings, updateSettings } = require("../controllers/settingsController");

const settingsSchema = Joi.object({
  gst_percentage: Joi.number().min(0).max(100).required(),
  canteen_name: Joi.string().trim().required(),
  address: Joi.string().allow("").required(),
  phone: Joi.string().trim().required(),
  upi_id: Joi.string().trim().required(),
});

router.get("/", authenticate, getSettings);
router.put("/", authenticate, authorize(["Admin"]), validate(settingsSchema), updateSettings);

module.exports = router;

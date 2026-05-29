const router = require("express").Router();
const Joi = require("joi");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const {
  listMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../controllers/menuController");

const menuSchema = Joi.object({
  item_name: Joi.string().trim().required(),
  category: Joi.string().trim().required(),
  price: Joi.number().precision(2).min(0).required(),
  available: Joi.boolean().optional(),
});

router.get("/", authenticate, listMenu);
router.get("/:id", authenticate, getMenuItem);
router.post("/", authenticate, authorize(["Admin", "Staff"]), validate(menuSchema), createMenuItem);
router.put("/:id", authenticate, authorize(["Admin", "Staff"]), validate(menuSchema), updateMenuItem);
router.delete("/:id", authenticate, authorize(["Admin"]), deleteMenuItem);

module.exports = router;

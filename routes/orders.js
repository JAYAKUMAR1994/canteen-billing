const router = require("express").Router();
const Joi = require("joi");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { createOrder, fetchOrders, updateOrderStatus } = require("../controllers/orderController");

const orderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        id: Joi.number().required(),
        price: Joi.number().precision(2).required(),
        quantity: Joi.number().integer().min(1).required(),
      }),
    )
    .min(1)
    .required(),
  payment_mode: Joi.string().valid("Cash", "UPI", "Card").required(),
  customer_id: Joi.number().optional(),
  note: Joi.string().allow("", null).optional(),
  gstPercent: Joi.number().min(0).max(100).optional(),
});

const statusSchema = Joi.object({
  status: Joi.string().valid("Pending", "Completed").required(),
});

router.get("/", authenticate, fetchOrders);
router.post("/", authenticate, authorize(["Admin", "Staff"]), validate(orderSchema), createOrder);
router.patch("/:id", authenticate, authorize(["Admin", "Staff"]), validate(statusSchema), updateOrderStatus);

module.exports = router;

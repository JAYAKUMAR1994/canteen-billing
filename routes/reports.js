const router = require("express").Router();
const { authenticate } = require("../middleware/authMiddleware");
const { getReports } = require("../controllers/reportController");

router.get("/", authenticate, getReports);

module.exports = router;

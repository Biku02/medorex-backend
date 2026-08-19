const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getMedicines, getMedicineById, getRelatedMedicines, addMedicineReview,
} = require("../controllers/medicineController");

const router = express.Router();

router.get("/", getMedicines);
router.get("/:id", getMedicineById);
router.get("/:id/related", getRelatedMedicines);
router.post("/:id/reviews", protect, addMedicineReview);

module.exports = router;

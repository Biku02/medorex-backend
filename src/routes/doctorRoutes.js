const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getDoctors, getDoctorById, getSpecializations, addDoctorReview,
} = require("../controllers/doctorController");

const router = express.Router();

router.get("/", getDoctors);
router.get("/meta/specializations", getSpecializations);
router.get("/:id", getDoctorById);
router.post("/:id/reviews", protect, addDoctorReview);

module.exports = router;

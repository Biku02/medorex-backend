const express = require("express");
const { protect } = require("../middleware/auth");
const {
  bookAppointment, getMyAppointments, getAppointmentById, cancelAppointment,
} = require("../controllers/appointmentController");

const router = express.Router();
router.use(protect);

router.post("/", bookAppointment);
router.get("/", getMyAppointments);
router.get("/:id", getAppointmentById);
router.put("/:id/cancel", cancelAppointment);

module.exports = router;

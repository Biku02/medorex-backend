const express = require("express");

const authRoutes = require("./authRoutes");
const medicineRoutes = require("./medicineRoutes");
const doctorRoutes = require("./doctorRoutes");
const categoryRoutes = require("./categoryRoutes");
const healthPackageRoutes = require("./healthPackageRoutes");
const faqRoutes = require("./faqRoutes");
const testimonialRoutes = require("./testimonialRoutes");
const offerRoutes = require("./offerRoutes");
const userRoutes = require("./userRoutes");
const orderRoutes = require("./orderRoutes");
const appointmentRoutes = require("./appointmentRoutes");
const prescriptionRoutes = require("./prescriptionRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/medicines", medicineRoutes);
router.use("/doctors", doctorRoutes);
router.use("/categories", categoryRoutes);
router.use("/health-packages", healthPackageRoutes);
router.use("/faqs", faqRoutes);
router.use("/testimonials", testimonialRoutes);
router.use("/offers", offerRoutes);
router.use("/users", userRoutes);
router.use("/orders", orderRoutes);
router.use("/appointments", appointmentRoutes);
router.use("/prescriptions", prescriptionRoutes);

module.exports = router;

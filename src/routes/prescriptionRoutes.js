const express = require("express");
const { protect } = require("../middleware/auth");
const upload = require("../config/multer");
const { uploadPrescription } = require("../controllers/prescriptionController");

const router = express.Router();
router.post("/upload", protect, upload.array("files", 5), uploadPrescription);

module.exports = router;

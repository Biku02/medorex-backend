const express = require("express");
const { getHealthPackages, getHealthPackageById } = require("../controllers/healthPackageController");
const router = express.Router();
router.get("/", getHealthPackages);
router.get("/:id", getHealthPackageById);
module.exports = router;

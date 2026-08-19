const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

/**
 * POST /api/v1/prescriptions/upload (protected)
 * multipart/form-data, field name: "files" (accepts multiple)
 * Files are saved to /uploads/prescriptions and served statically —
 * swap this for S3/Cloudinary storage later without changing the route contract.
 */
const uploadPrescription = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, "Please attach at least one prescription file");
  }

  const files = req.files.map((f) => ({
    filename: f.filename,
    url: `/uploads/prescriptions/${f.filename}`,
    sizeKB: Math.round(f.size / 1024),
    mimetype: f.mimetype,
  }));

  res.status(201).json({
    success: true,
    message: "Prescription received. Our pharmacist team will review it shortly.",
    files,
  });
});

module.exports = { uploadPrescription };

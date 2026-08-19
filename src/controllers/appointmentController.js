const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const generateAppointmentNumber = () => `APT-${Math.floor(5000 + Math.random() * 999)}`;

/**
 * POST /api/v1/appointments (protected)
 * Body: { doctorId, date, time, mode, patientName, reason }
 */
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, time, mode, patientName, reason } = req.body;

  if (!doctorId || !date || !time || !mode || !patientName) {
    throw new ApiError(400, "doctorId, date, time, mode and patientName are required");
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new ApiError(404, "Doctor not found");

  const appointment = await Appointment.create({
    appointmentNumber: generateAppointmentNumber(),
    user: req.user._id,
    doctor: doctor._id,
    doctorName: doctor.name,
    specialization: doctor.specialization,
    date,
    time,
    mode,
    patientName,
    reason,
    fees: doctor.fees,
    status: "Upcoming",
  });

  res.status(201).json({ success: true, data: appointment });
});

/** GET /api/v1/appointments (protected) */
const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: appointments });
});

/** GET /api/v1/appointments/:id (protected) */
const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOne({ _id: req.params.id, user: req.user._id });
  if (!appointment) throw new ApiError(404, "Appointment not found");
  res.json({ success: true, data: appointment });
});

/** PUT /api/v1/appointments/:id/cancel (protected) */
const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOne({ _id: req.params.id, user: req.user._id });
  if (!appointment) throw new ApiError(404, "Appointment not found");

  appointment.status = "Cancelled";
  await appointment.save();

  res.json({ success: true, data: appointment });
});

module.exports = { bookAppointment, getMyAppointments, getAppointmentById, cancelAppointment };

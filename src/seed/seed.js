require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const Medicine = require("../models/Medicine");
const Doctor = require("../models/Doctor");
const Category = require("../models/Category");
const HealthPackage = require("../models/HealthPackage");
const Faq = require("../models/Faq");
const Testimonial = require("../models/Testimonial");
const Offer = require("../models/Offer");

const medicines = require("./data/medicines.json");
const doctors = require("./data/doctors.json");
const categories = require("./data/categories.json");
const healthPackages = require("./data/healthPackages.json");
const faqs = require("./data/faqs.json");
const testimonials = require("./data/testimonials.json");
const offers = require("./data/offers.json");

const isDestroy = process.argv.includes("--destroy");

async function run() {
  await connectDB();

  const models = { Medicine, Doctor, Category, HealthPackage, Faq, Testimonial, Offer };

  if (isDestroy) {
    for (const [name, Model] of Object.entries(models)) {
      await Model.deleteMany();
      console.log(`Cleared ${name}`);
    }
    console.log("All catalog collections cleared.");
    return process.exit(0);
  }

  // Clear catalog collections only (never touches Users/Orders/Appointments — real customer data is untouched).
  await Promise.all(Object.values(models).map((Model) => Model.deleteMany()));

  // Use .create() one-by-one (not insertMany) so each document's pre('save') hooks
  // run — that's what computes `discount`, `rating`, etc. on the fly.
  for (const m of medicines) await Medicine.create(m);
  for (const d of doctors) await Doctor.create(d);
  for (const c of categories) await Category.create(c);
  for (const h of healthPackages) await HealthPackage.create(h);
  await Faq.insertMany(faqs);
  await Testimonial.insertMany(testimonials);
  await Offer.insertMany(offers);

  console.log("Seed complete:");
  console.log(`  Medicines: ${medicines.length}`);
  console.log(`  Doctors: ${doctors.length}`);
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Health Packages: ${healthPackages.length}`);
  console.log(`  FAQs: ${faqs.length}`);
  console.log(`  Testimonials: ${testimonials.length}`);
  console.log(`  Offers: ${offers.length}`);

  await mongoose.connection.close();
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

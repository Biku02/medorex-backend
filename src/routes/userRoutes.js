const express = require("express");
const { protect } = require("../middleware/auth");
const {
  getProfile, updateProfile, addAddress, updateAddress, deleteAddress, getWishlist, toggleWishlist,
} = require("../controllers/userController");

const router = express.Router();
router.use(protect); // every route below requires a logged-in user

router.get("/me", getProfile);
router.put("/me", updateProfile);
router.post("/me/addresses", addAddress);
router.put("/me/addresses/:addressId", updateAddress);
router.delete("/me/addresses/:addressId", deleteAddress);
router.get("/me/wishlist", getWishlist);
router.post("/me/wishlist/:medicineId", toggleWishlist);

module.exports = router;

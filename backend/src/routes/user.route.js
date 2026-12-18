import { Router } from "express";
import { addAddress, addToWishlist, deleteAddress, getAddress, getWishlist, removeFromWishlist, updateAddress } from "../controllers/user.controller.js";
import { adminOnly, protectRoute } from "../middleware/auth.middleware.js";

const router = Router()

router.post("/addresses", protectRoute, addAddress)
router.get("/addresses", protectRoute, getAddress)
router.put("/addresses/:addressId", protectRoute, updateAddress)
router.delete("/addresses/:addressId", protectRoute, deleteAddress)

// whislist routes

router.post("/whislist", addToWishlist)
router.delete("/whislist/:productId", removeFromWishlist)
router.get("/whislist", getWishlist)


export default router
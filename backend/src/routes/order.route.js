import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware";
import { createOrder, getUsersOrder } from "../controllers/order.controller";

const router = Router()

router.post("/", protectRoute, createOrder)
router.get("/", protectRoute, getUsersOrder)

export default router;
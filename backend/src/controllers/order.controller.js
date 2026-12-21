import { Product } from "../models/product.model.js"
import { Order } from "../models/order.model.js"
import { Review } from "../models/review.model.js"


export async function createOrder(req, res) {
    try {
        const user = req.user
        const { orderItems, shippingAddress, paymentResult, totalPrice } = req.body

        if (!Array.isArray(orderItems) || orderItems.length === 0) {
            return res.status(400).json({
                message: "Order items cannot be empty"
            })
        }

        // validate product and stock
        for (const item of orderItems) {
            const product = await Product.findById(item.product._id)

            if (!product) {
                return res.status(404).json({
                    error: `Product ${item.name} not found`
                })
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    error: `Insufficient stock for ${product.name}`
                })
            }
        }

        const order = await Order.create({
            user: user._id,
            clerkId: user.clerkId,
            orderItems,
            shippingAddress,
            paymentResult,
            totalPrice
        })

        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product._id, {
                $inc: { stock: -item.quantity }
            })
        }

        return res.status(201).json({
            message: "Order created successfully",
            order
        })

    } catch (error) {
        console.error("Error in createOrder:", error)
        return res.status(500).json({
            error: "Internal server error"
        })
    }
}


export async function getUsersOrder(req, res) {
    try {
        const orders = await Order.find({ clerkId: req.user.clerkId })
            .populate("orderItems.product")
            .sort({ createdAt: -1 })

        const ordersWithReviewStatus = await Promise.all(
            orders.map(async (order) => {
                const review = await Review.findOne({ orderId: order._id })
                return {
                    ...order.toObject(),
                    hasReviewed: !!review,
                }
            })
        )

        res.status(200).json({ orders: ordersWithReviewStatus })
    } catch (error) {
        console.error("Error in getUsersOrders", error)
        res.status(500).json({ error: "Internal server error" })
    }
}
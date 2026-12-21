
import mongoose from "mongoose"
import { Order } from "../models/order.model.js"
import { Review } from "../models/review.model.js"
import { Product } from "../models/product.model.js"

// Recalculate product rating
async function updateProductRating(productId, session) {
    const result = await Review.aggregate([
        {
            $match: {
                productId: new mongoose.Types.ObjectId(productId),
            },
        },
        {
            $group: {
                _id: null,
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 },
            },
        },
    ]).session(session)

    const product = await Product.findById(productId).session(session)

    if (!product) {
        throw new Error("Product not found")
    }

    product.averageRating = result[0]?.averageRating || 0
    product.totalReviews = result[0]?.totalReviews || 0

    await product.save({ session })
}

export async function createReview(req, res) {
    const session = await mongoose.startSession()

    try {
        const { productId, orderId, rating } = req.body
        const user = req.user
        const parsedRating = Number(rating)

        if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
            return res.status(400).json({
                error: "Rating must be between 1 and 5",
            })
        }

        if (!mongoose.isValidObjectId(productId) || !mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                error: "Invalid product or order ID",
            })
        }

        const order = await Order.findById(orderId)

        if (!order) {
            return res.status(404).json({ error: "Order not found" })
        }

        if (order.clerkId !== user.clerkId) {
            return res.status(403).json({
                error: "Not authorized to review this order",
            })
        }

        if (order.status !== "delivered") {
            return res.status(400).json({
                error: "Can only review delivered orders",
            })
        }

        const productInOrder = order.orderItems.find(
            (item) => item.product.toString() === productId
        )

        if (!productInOrder) {
            return res.status(400).json({
                error: "Product not found in this order",
            })
        }

        let review

        await session.withTransaction(async () => {
            const existingReview = await Review.findOne({
                productId,
                userId: user._id,
            }).session(session)

            if (existingReview) {
                const error = new Error("You have already reviewed this product")
                error.statusCode = 409
                throw error
            }

            const createdReviews = await Review.create(
                [{
                    productId,
                    userId: user._id,
                    orderId,
                    rating: parsedRating,
                }],
                { session }
            )

            review = createdReviews[0]

            await updateProductRating(productId, session)
        })

        return res.status(201).json({
            message: "Review submitted successfully",
            review,
        })

    } catch (error) {
        console.error("Error in createReview controller:", error)

        if (error.code === 11000) {
            return res.status(409).json({
                error: "You have already reviewed this product",
            })
        }

        return res.status(error.statusCode || 500).json({
            error: error.statusCode ? error.message : "Internal server error",
        })
    } finally {
        await session.endSession()
    }
}

export async function deleteReview(req, res) {
    const session = await mongoose.startSession()

    try {
        const { reviewId } = req.params
        const user = req.user

        if (!mongoose.isValidObjectId(reviewId)) {
            return res.status(400).json({
                message: "Invalid review ID",
            })
        }

        await session.withTransaction(async () => {
            const review = await Review.findById(reviewId).session(session)

            if (!review) {
                const error = new Error("Review not found")
                error.statusCode = 404
                throw error
            }

            if (review.userId.toString() !== user._id.toString()) {
                const error = new Error("Not authorized to delete this review")
                error.statusCode = 403
                throw error
            }

            const productId = review.productId

            await Review.deleteOne({ _id: reviewId }, { session })

            await updateProductRating(productId, session)
        })

        return res.status(200).json({
            message: "Review deleted successfully",
        })

    } catch (error) {
        console.error("Error in deleteReview controller:", error)

        return res.status(error.statusCode || 500).json({
            message: error.statusCode ? error.message : "Internal server error",
        })
    } finally {
        await session.endSession()
    }
}

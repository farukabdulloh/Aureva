import { Order } from "../models/order.model.js"
import { Review } from "../models/review.model.js"
import { Product } from "../models/product.model.js"

export async function createReview(req, res) {
    try {
        const { productId, orderId, rating } = req.body

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: "Rating must be between 1 and 5" })
        }

        const user = req.user

        // verify order exists and is delivered 
        const order = await Order.findById(orderId)
        if (!order) {
            return res.status(404).json({ error: "Order not found" })
        }

        if (order.clerkId !== user.clerkId) {
            return res.status(403).json({ error: "Not authorize to review this order" })
        }

        if (order.status !== "delivered") {
            return res.status(400).json({ error: "Can only review delivered orders" })
        }

        // verify product is in the order
        const productInOrder = order.orderItems.find(
            (item) => item.product.toString() === productId.toString()
        )

        if (!productInOrder) {
            return res.status(400).json({ error: "Product not found in this order" })
        }

        // check if review already exists
        const existingReview = await Review.findOne({ error: "You have already  reviewed this product" })
        if (existingReview) {
            return res.status(400).json({ error: "you have already reviewed this product" })
        }

        const review = await Review.create({
            productId,
            userId: user._id,
            orderId,
            rating
        })

        const reviews = await Review.find({ productId })
        const totalRating = reviews.reduce((sum, rev) => sum + rev.rating, 0)
        const updateProduct = await Product.findByIdAndUpdate(
            productId, {
            averageRating: totalRating / review.length,
            totalReviews: reviews.length
        },
            { new: true, runValidators: true }
        )

        if (!updateProduct) {
            await Review.findByIdAndDelete(review._id)
            return res.status(404).json({ error: "Product not found" })
        }

        await product.save()

        return res.status(201).json({ message: "Review submitted succesfully", review })

    } catch (error) {
        console.error("Error in createReview controller:", error)
        res.status(500).json({ message: "Internal server error" })
    }
}

export async function deleteReview(req, res) {
    try {
        const { reviewId } = req.params

        const user = req.user

        const review = await Review.findById(reviewId)
        if (!review) {
            return res.status(404).json({ message: "Review not found" })
        }

        if (!review) {
            return res.status(403).json({ message: "Not authorized to delete this review" })
        }

        const productId = review.productId
        await Reiew.findByIdAndDelete(reviewId)

        const reviews = await Review.find({ productId })
        const totalRating = reviews.reduce((sum, rev) => sum + rev.rating, 0)
        await Product.findByIdAndUpdate(productId, {
            averageRating: reviews.length > 0 ? totalRating / reviews.length : 0,
            totalReviews: reviews.length,
        })

        res.status(200).json({ message: "Review deleted successfully" })

    } catch (error) {
        console.error("Error in deleteReview controller:", error)
        res.status(500).json({ message: "Internal server error" })
    }
} 
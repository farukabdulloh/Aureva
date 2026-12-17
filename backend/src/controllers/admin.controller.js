import cloudinary from "../config/cloudinary.js"
import { Product } from "../models/product.model.js"
import { Order } from "../models/order.model.js"
import { User } from "../models/user.model.js"

export async function createProducts(req, res) {
    try {
        const { name, description, price, stock, category } = req.body

        if (!name || !description || !price || !stock || !category) {
            return res.status(400).json({ message: "All fields are required" })
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: "At least one image is required" })
        }

        if (req.files.length > 3) {
            return res.status(400).json({ message: "Maximum 3 images allowed" })
        }

        const uploadPromises = req.files.map((file) => {
            return cloudinary.uploader.upload(file.path, {
                folder: "products",
            })
        })

        const uploadResult = await Promise.all(uploadPromises)

        const imagesUrl = uploadResult.map((result) => result.secure_url)

        const product = await Product.create({
            name,
            description,
            price: parseFloat(price),
            stock: parseInt(stock),
            category,
            images: imagesUrl
        });

        res.status(201).json(product)
    } catch (error) {
        console.error("Error creating product", error)
        res.status(500).json({ message: "Internal server error" })
    }
}

export async function getAllProducts(_, res) {
    try {
        const products = await Product.find().sort({ createdAt: -1 })
        res.status(200).json(products)
    } catch (error) {
        console.error("Error fetching products:")
        res.status(500).json({ message: "Internal server error" })
    }
}

export async function updateProducts(req, res) {
    try {
        const { id } = req.params
        const { name, description, price, stock, category } = req.body

        const product = await Product.findById(id)
        if (!product) {
            return res.status(404).json({ message: "Product not found!" })
        }
        if (name) product.name = name
        if (description) product.description = description

        if (price !== undefined && price !== null && price !== "") {
            const parsedPrice = Number(price)

            if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
                return res.status(400).json({
                    message: "Invalid price",
                })
            }

            product.price = parsedPrice
        }

        if (stock !== undefined && stock !== null && stock !== "") {
            const parsedStock = Number(stock)

            if (!Number.isInteger(parsedStock) || parsedStock < 0) {
                return res.status(400).json({
                    message: "Invalid stock",
                })
            }

            product.stock = parsedStock
        }

        if (category) product.category = category

        // handle image update

        if (req.files && req.files.length > 0) {
            if (req.files.length > 3) {
                return res.status(400).json({ message: "Maximum 3 images allowed" })
            };

            const uploadPromises = req.files.map((file) => {
                return cloudinary.uploader.upload(file.path, {
                    folder: "product"
                });
            });

            const uploadResult = await Promise.all(uploadPromises);
            product.images = uploadResult.map((result) => result.secure_url)
        };

        await product.save()
        res.status(200).json(product)

    } catch (error) {
        console.error("Error fetching products:")
        res.status(500).json({ message: "Internal server error" })
    }
}

export async function getAllOrders(_, res) {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("orderItems.product")
            .sort({ createdAt: -1 })

        res.status(200).json({ orders })
    } catch (error) {
        console.error("Error ingetAllOrders controller:", error)
        res.status(500).json({ message: "Internal server error" })
    }
}

export async function updateOrderStatus(req, res) {
    try {
        const { orderId } = req.params
        const { status } = req.body

        if (!["pending", "shipped", "delivered"].includes(status)) {
            return res.status(400).json(({ error: "Invalid Status" }))
        }

        const order = await Order.findById(orderId)
        if (!order) {
            return res.status(404).json(({ error: "Order not Found" }))
        }

        order.status = status

        if (status === "shipped" && !order.shippedAt) {
            order.shippedAt = new Date()
        }

        if (status === "delivered" && !order.deliveredAt) {
            order.deliveredAt = new Date()
        }

        await order.save()

        return res.status(200).json(({ message: "Order status update succesfully", order }))
    } catch (error) {
        console.error("Error in updateOrderStatus controller:", error)
        return res.status(500).json(({ error: "Internal server not Found" }))
    }
}

export async function getAllCustomers(_, res) {
    try {
        const customers = await User.find().sort({ createdAt: -1 })
        res.status(200).json({ customers })
    } catch (error) {
        console.error("Error fetcing customers:", error)
        return res.status(500).json(({ error: "Internal server error" }))
    }
}

export async function getDashboardStats(_, res) {
    try {
        const totalOrders = await Order.countDocuments()
        const revenueResult = await Order.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: "$totalPrice" },
                },
            },
        ])

        const totalRevenue = revenueResult[0]?.total || 0
        const totalCustomers = await User.countDocuments()
        const totalProduct = await Product.countDocuments()

        res.status(200).json({
            totalRevenue,
            totalOrders,
            totalCustomers,
            totalProduct,
        })
    } catch (error) {
        console.error("Error fetcing dashborad:", error)
        return res.status(500).json(({ error: "Internal server error" }))
    }
}

// PUT
// PATCH


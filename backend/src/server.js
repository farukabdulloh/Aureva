import express from "express"
import { ENV } from "./config/env.js"
import { connectDB } from "./config/db.js"
import { clerkMiddleware } from "@clerk/express"
import cors from "cors"

import { serve } from "inngest/express"
import { functions, inngest } from "./config/inngest.js"
import adminRouter from "./routes/admin.route.js"
import usersRouter from "./routes/user.route.js"
import orderRouter from "./routes/order.route.js"
import reviewRouter from "./routes/review.route.js"
import productsRouter from "./routes/products.route.js"
import cartRouter from "./routes/cart.route.js"
import paymentRouter from "./routes/payment.route.js"

const app = express()

app.use(express.json())
app.use(clerkMiddleware())
app.use(cors({ origini: ENV.CLIENT_URL, credentials: true }))

app.use("/api/inngest", serve({ client: inngest, functions }))

app.use("/api/admin", adminRouter)
app.use("/api/users", usersRouter)
app.use("/api/order", orderRouter)
app.use("/api/review", reviewRouter)
app.use("/api/products", productsRouter)
app.use("/api/cart", cartRouter)
app.use("/api/payment", paymentRouter)



app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "success!",
    })
})


// Local development
if (ENV.NODE_ENV !== "production") {
    const PORT = ENV.PORT || 3000

    connectDB()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server is running on port ${PORT}`)
            })
        })
        .catch((error) => {
            console.error("Failed to start server:", error)
            process.exit(1)
        })
}

export default app

import express from "express"
import { ENV } from "./config/env.js"
import { connectDB } from "./config/db.js"
import { clerkMiddleware } from "@clerk/express"

const app = express()

app.use(express.json())
app.use(clerkMiddleware())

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

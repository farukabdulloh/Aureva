
import express from "express"
import { ENV } from "./config/env.js"

const app = express()

app.use(express.json())

app.get("/api/health", (req, res) => {
    res.status(200).json({
        message: "success!",
    })
})

// Local development
if (ENV.NODE_ENV !== "production") {
    const PORT = ENV.PORT || 3000

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`)
    })
}

export default app

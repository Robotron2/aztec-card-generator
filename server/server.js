import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import cardRoutes from "./routes/cardRoutes.js"

dotenv.config()

const app = express()

app.use( cors() )
app.use( express.json() )
app.use( express.urlencoded( {extended: true} ) )

// Routes
app.use( "/api/card", cardRoutes )

const PORT = process.env.PORT || 5000
app.listen( PORT, () => console.log( `🚀 Server running on port ${ PORT }` ) )

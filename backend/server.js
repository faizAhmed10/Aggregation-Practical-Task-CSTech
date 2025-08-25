const express = require("express")
const dotenv = require("dotenv")
const cors = require("cors")
const path = require('path')
const connectDB = require('./config/db')
const dashboardRoutes = require('./routes/route')

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '.env') })

// Connect to MongoDB
connectDB()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/dashboard', dashboardRoutes)

// Basic health check route
app.get('/', (req, res) => {
  res.json({ message: 'Dashboard API Server is running!' })
})

const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
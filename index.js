const express =  require("express")
const cors =  require("cors")
const { login, refreshToken } = require("./auth")
require("dotenv").config()

const app = express()
app.use(cors())
app.use(express.json())

app.post("/auth/login", login)
app.post("/auth/refresh", refreshToken)

app.listen(3000, () => console.log("API are up"))
import express from "express"
import { googleAuth, logout } from "../controllers/authController.js"
import isAuth from "../middleware/isAuth.js"

const authRouter = express.Router()

authRouter.post("/google",googleAuth)
authRouter.get("/logout", isAuth, logout)

export default authRouter

import express from "express";
import isAuth from "../middleware/isAuth.js";
import { createCreditsOrder, confirmCheckoutSession } from "../controllers/creditsController.js";

const creditRouter = express.Router()

creditRouter.post("/order", isAuth, createCreditsOrder)
creditRouter.get("/confirm", isAuth, confirmCheckoutSession)

export default creditRouter;

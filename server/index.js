import express from "express";
import dotenv from "dotenv";
import connectDB from "./utils/connectDB.js";
import authRouter from "./routes/authRouter.js";
import cookieParser from "cookie-parser";
import notesRouter from "./routes/generateRouter.js"
import pdfRouter from "./routes/pdfRouter.js";
import cors from "cors";
import userRouter from "./routes/userRoute.js";
import creditRouter from "./routes/creditsRoute.js";
import { stripeWebhook } from "./controllers/creditsController.js";
import { clientUrl } from "./config.js";
dotenv.config();

const app = express();

app.post(
  "/api/credits/webhook",
  express.raw({type:"application/json"}),
  stripeWebhook
);
const allowedOrigins = clientUrl.split(",").map((url) => url.trim());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 8000;

app.get("/", (req, res) => {
  res.json({ message: "exam notes backend running " }) 
});

app.use("/api/auth", authRouter)
app.use("/api/user",userRouter)
app.use("/api/notes",notesRouter)
app.use("/api/pdf",pdfRouter)
app.use("/api/credit",creditRouter)

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
  connectDB();
});

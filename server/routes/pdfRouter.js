import express from "express";
import isAuth from "../middleware/isAuth.js";

import { pdfDownload } from "../controllers/pdfController.js";

const router = express.Router();

router.post("/generate-pdf",isAuth, pdfDownload);

export default router;

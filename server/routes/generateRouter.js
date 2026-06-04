import express from "express";
import isAuth from "../middleware/isAuth.js";
import { generateNotes } from "../controllers/generate.controller.js";
import { getMyNotes, getSingleNotes } from "../controllers/notesController.js";

const notesRouter = express.Router();

notesRouter.post(
  "/generate-notes",
  isAuth,
  generateNotes
);
notesRouter.post(
  "/getnotes",
  isAuth,
  getMyNotes
);
notesRouter.post(
  "/:id",
  isAuth,
  getSingleNotes
);

export default notesRouter;

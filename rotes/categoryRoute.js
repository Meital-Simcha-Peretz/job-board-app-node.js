import express from "express";
import { addCategory, getAllCategories } from "../controllers/categoryController.js";
import { verifyAdvertiser } from "../middlewares/AdvertiserMidell.js";

const categoriesRouter = express.Router();

categoriesRouter.get("/", getAllCategories);
categoriesRouter.post("/:advertiserId", verifyAdvertiser, addCategory);

export default categoriesRouter;

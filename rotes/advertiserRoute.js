import express from "express";
import {
    findAdvertiserByEmailAndPassword,
    getAllAdvertisers,
    login,
    register,
} from "../controllers/AdvertiserController.js";
import { checkUniqueEmail } from "../middlewares/AdvertiserMidell.js";

const advertiserRouter = express.Router();
advertiserRouter.get("/", getAllAdvertisers);
advertiserRouter.post("/register", checkUniqueEmail, register);
advertiserRouter.post("/login", login);
advertiserRouter.post("/search", findAdvertiserByEmailAndPassword);

export default advertiserRouter;

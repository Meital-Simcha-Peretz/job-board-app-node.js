import express from "express";
import {
    addJob,
    deleteJob,
    getAllJobs,
    getJobById,
    getJobsByAdvertiser,
    getJobsByCategory,
    getJobsByExperience,
    updateJob
} from "../controllers/jobController.js";
import { verifyAdvertiser } from "../middlewares/AdvertiserMidell.js";

const jobRouter = express.Router();

jobRouter.get("/", getAllJobs);
jobRouter.get("/category/:categoryId", getJobsByCategory);
jobRouter.get("/experience/:years", getJobsByExperience);
jobRouter.get("/advertiser/:advertiserId", getJobsByAdvertiser);
jobRouter.get("/:jobId", getJobById);

jobRouter.post("/:advertiserId", verifyAdvertiser, addJob);
jobRouter.put("/:advertiserId/:jobId", verifyAdvertiser, updateJob);
jobRouter.delete("/:advertiserId/:jobId", verifyAdvertiser, deleteJob);

export default jobRouter;

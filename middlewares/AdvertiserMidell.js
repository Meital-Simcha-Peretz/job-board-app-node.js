import Advertiser from "../model/Advertiser.js";
import Job from "../model/Jobs.js";

export const checkUniqueEmail = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const existingAdvertiser = await Advertiser.findOne({ email });

        if (existingAdvertiser) {
            return res.status(400).json({ message: "Email already exists in the system" });
        }

        next();
    } catch (error) {
        res.status(500).json({ message: "Server error while checking email", error: error.message });
    }
};

export const verifyAdvertiser = async (req, res, next) => {
    try {
        const advertiserId = req.params.advertiserId || req.body.advertiserCode;
        const jobId = req.params.jobId || req.params.id;

        if (!advertiserId) {
            return res.status(400).json({ message: "Advertiser id is required" });
        }

        const advertiser = await Advertiser.findById(advertiserId);

        if (!advertiser) {
            return res.status(404).json({ message: "Advertiser was not found" });
        }

        req.advertiser = advertiser;

        if (jobId && (req.method === "PUT" || req.method === "DELETE")) {
            const job = await Job.findById(jobId);

            if (!job) {
                return res.status(404).json({ message: "Job was not found" });
            }

            if (job.advertiserCode.toString() !== advertiserId.toString()) {
                return res.status(403).json({ message: "This job does not belong to this advertiser" });
            }

            req.job = job;
        }

        next();
    } catch (error) {
        res.status(500).json({ message: "Server error while verifying advertiser", error: error.message });
    }
};

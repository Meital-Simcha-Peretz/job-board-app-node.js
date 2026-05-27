import Job from "../model/Jobs.js";

const populateJob = [
    { path: "categoryCode", select: "name" },
    { path: "advertiserCode", select: "email phone additionalPhone" }
];

export const addJob = async (req, res) => {
    try {
        const job = await Job.create({
            ...req.body,
            advertiserCode: req.params.advertiserId || req.body.advertiserCode
        });
        const populatedJob = await Job.findById(job._id).populate(populateJob);

        res.status(201).json({
            message: "Job added successfully",
            job: populatedJob
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to add job", error: error.message });
    }
};

export const updateJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { advertiserCode, ...jobUpdates } = req.body;
        const updatedJob = await Job.findByIdAndUpdate(jobId, jobUpdates, {
            new: true,
            runValidators: true
        }).populate(populateJob);

        if (!updatedJob) {
            return res.status(404).json({ message: "Job was not found" });
        }

        res.status(200).json({
            message: "Job updated successfully",
            job: updatedJob
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to update job", error: error.message });
    }
};

export const deleteJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const deletedJob = await Job.findByIdAndDelete(jobId);

        if (!deletedJob) {
            return res.status(404).json({ message: "Job was not found" });
        }

        res.status(200).json({ message: "Job deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete job", error: error.message });
    }
};

export const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find().populate(populateJob);

        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({ message: "Failed to get jobs", error: error.message });
    }
};

export const getJobById = async (req, res) => {
    try {
        const { jobId } = req.params;
        const job = await Job.findById(jobId).populate(populateJob);

        if (!job) {
            return res.status(404).json({ message: "Job was not found" });
        }

        res.status(200).json(job);
    } catch (error) {
        res.status(500).json({ message: "Failed to get job", error: error.message });
    }
};

export const getJobsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const jobs = await Job.find({ categoryCode: categoryId }).populate(populateJob);

        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({ message: "Failed to get jobs by category", error: error.message });
    }
};

export const getJobsByExperience = async (req, res) => {
    try {
        const { years } = req.params;
        const jobs = await Job.find({ experienceYears: Number(years) }).populate(populateJob);

        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({ message: "Failed to get jobs by experience", error: error.message });
    }
};

export const getJobsByAdvertiser = async (req, res) => {
    try {
        const { advertiserId } = req.params;
        const jobs = await Job.find({ advertiserCode: advertiserId }).populate(populateJob);

        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({ message: "Failed to get jobs by advertiser", error: error.message });
    }
};

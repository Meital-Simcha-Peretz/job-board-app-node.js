import Advertiser from "../model/Advertiser.js";

export const register = async (req, res) => {
    try {
        const { email, password, phone, additionalPhone } = req.body;

        const advertiser = await Advertiser.create({
            email,
            password,
            phone,
            additionalPhone
        });

        res.status(201).json({
            message: "Advertiser registered successfully",
            advertiser
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to register advertiser", error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const advertiser = await Advertiser.findOne({ email, password });

        if (!advertiser) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.status(200).json({
            message: "Login completed successfully",
            advertiser
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to login", error: error.message });
    }
};

export const findAdvertiserByEmailAndPassword = async (req, res) => {
    try {
        const { email, password } = req.body;
        const advertiser = await Advertiser.findOne({ email, password });

        if (!advertiser) {
            return res.status(404).json({ message: "Advertiser was not found" });
        }

        res.status(200).json(advertiser);
    } catch (error) {
        res.status(500).json({ message: "Failed to search advertiser", error: error.message });
    }
};
    export const getAllAdvertisers = async (req, res) => {
        try {
            const advertisers = await Advertiser.find();
            res.json(advertisers);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    };
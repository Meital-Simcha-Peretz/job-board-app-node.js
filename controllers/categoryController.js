import Category from "../model/category.js";

export const addCategory = async (req, res) => {
    try {
        const { name } = req.body;

        const existingCategory = await Category.findOne({ name });

        if (existingCategory) {
            return res.status(400).json({ message: "Category already exists" });
        }

        const category = await Category.create({ name });

        res.status(201).json({
            message: "Category added successfully",
            category
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to add category", error: error.message });
    }
};

export const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();

        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: "Failed to get categories", error: error.message });
    }
};

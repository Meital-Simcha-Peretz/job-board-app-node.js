import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import advertiserRouter from "./rotes/advertiserRoute.js";
import categoriesRouter from "./rotes/categoryRoute.js";
import jobRouter from "./rotes/jobRoute.js";

dotenv.config();

const app = express();
const port = process.env.URL || 3001;

app.use(express.json());
app.use(express.static("public"));

app.use("/advertisers", advertiserRouter);
app.use("/categories", categoriesRouter);
app.use("/jobs", jobRouter);

mongoose
    .connect("mongodb://0.0.0.0:27017/Jobs")
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((error) => {
        console.log(error.message);
    });

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

import { model, Schema } from "mongoose";

const jobSchema = new Schema(
    {
        companyName: {
            type: String,
            required: true,
            trim: true
        },
        logo: {
            type: String
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        experienceYears: {
            type: Number,
            required: true,
            min: 0
        },
        advertiserCode: {
            type: Schema.Types.ObjectId,
            ref: "Advertiser",
            required: true
        },
        categoryCode: {
            type: Schema.Types.ObjectId,
            ref: "Category",
            required: true
        }
    },
    { timestamps: true }
);

export default model("Job", jobSchema);

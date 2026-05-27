import { model, Schema } from "mongoose";

const advertiserSchema = new Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },
        password: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        },
        additionalPhone: {
            type: String
        }
    },
    { timestamps: true }
);

export default model("Advertiser", advertiserSchema);

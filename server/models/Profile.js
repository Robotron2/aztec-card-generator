// models/Profile.js
import mongoose from "mongoose"

const profileSchema = new mongoose.Schema( {
    username: {type: String, required: true},
    gender: {type: String, enum: ["male", "female"], required: true},
    roles: [
        {
            name: String,
            group: String,
            color: String,
            description: String
        }
    ],
    imageUrl: String,   // Cloudinary URL
    createdAt: {type: Date, default: Date.now}
} )

export default mongoose.model( "Profile", profileSchema )

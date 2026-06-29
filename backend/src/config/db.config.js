import mongoose from "mongoose";
const { connect } = mongoose;

const connectDB = async () => {
    try {
        const conn = await connect(process.env.MONGODB_URI);

        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
};

export const connection = mongoose.connection;
export default connectDB;
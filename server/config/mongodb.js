import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "IMAGE-GEN"
    });

    console.log("Database Connected Successfully");

  } catch (error) {
    console.log("MongoDB connection error:", error);
  }
};

export default connectDB;
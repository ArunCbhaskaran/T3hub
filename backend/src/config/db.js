import mongoose from "mongoose";
import env from "./env.js";

class Database {
  constructor() {
    this.connection = null;
  }

  async connect() {
    try {
      const conn = await mongoose.connect(env.MONGO_URI);
      this.connection = conn.connection;
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      console.error(`
        
        MongoDB connection error: ${error.message}`);
      process.exit(1);
    }
  }
}

export default new Database();

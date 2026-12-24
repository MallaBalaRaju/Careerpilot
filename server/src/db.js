import mongoose from "mongoose";

export function connectToDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI must be set");
  }

  return mongoose.connect(uri);
}

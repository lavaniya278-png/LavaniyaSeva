import mongoose from "mongoose";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGODB_URI);

// Example schema-less query
const collections = ["hotels", "rooms", "vehicles"];

let allUrls = [];

for (const name of collections) {
  const data = await mongoose.connection.db
    .collection(name)
    .find({})
    .toArray();

  data.forEach(doc => {
    if (doc.image) allUrls.push(doc.image);
    if (Array.isArray(doc.images)) {
      allUrls.push(...doc.images);
    }
  });
}

fs.writeFileSync("image-urls.json", JSON.stringify(allUrls, null, 2));

console.log("✅ Image URLs exported:", allUrls.length);
process.exit();

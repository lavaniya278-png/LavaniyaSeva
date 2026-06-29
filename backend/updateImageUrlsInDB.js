import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import fs from "fs";

await mongoose.connect(process.env.MONGODB_URI);

const mappings = JSON.parse(
  fs.readFileSync("image-url-mapping.json", "utf-8")
);

const collections = [
  "hotels",
  "rooms",
  "vehicles",
  "temples",
  "restaurants"
];

let totalUpdates = 0;

for (const col of collections) {
  const collection = mongoose.connection.db.collection(col);

  for (const { oldUrl, newUrl } of mappings) {

    // 1️⃣ image: "url"
    const r1 = await collection.updateMany(
      { image: oldUrl },
      { $set: { image: newUrl } }
    );

    // 2️⃣ images: ["url"]
    const r2 = await collection.updateMany(
      { images: oldUrl },
      { $set: { "images.$": newUrl } }
    );

    // 3️⃣ images: [{ url: "url" }]
    const r3 = await collection.updateMany(
      { "images.url": oldUrl },
      { $set: { "images.$[elem].url": newUrl } },
      { arrayFilters: [{ "elem.url": oldUrl }] }
    );

    // 4️⃣ gallery: [{ image: "url" }]
    const r4 = await collection.updateMany(
      { "gallery.image": oldUrl },
      { $set: { "gallery.$[elem].image": newUrl } },
      { arrayFilters: [{ "elem.image": oldUrl }] }
    );

    totalUpdates +=
      r1.modifiedCount +
      r2.modifiedCount +
      r3.modifiedCount +
      r4.modifiedCount;
  }
}

console.log("✅ Total image URLs updated:", totalUpdates);
process.exit();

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

let fixed = 0;

for (const col of collections) {
  const collection = mongoose.connection.db.collection(col);

  const docs = await collection.find({
    $or: [
      { "image": /…/ },
      { "images.url": /…/ },
      { "gallery.image": /…/ }
    ]
  }).toArray();

  for (const doc of docs) {

    // 🔹 images[].url
    if (Array.isArray(doc.images)) {
      for (let i = 0; i < doc.images.length; i++) {
        const img = doc.images[i];
        if (img?.url?.includes("…")) {
          const match = mappings.find(m =>
            m.newUrl.startsWith(img.url.replace("…", ""))
          );
          if (match) {
            doc.images[i].url = match.newUrl;
            fixed++;
          }
        }
      }
    }

    // 🔹 image
    if (typeof doc.image === "string" && doc.image.includes("…")) {
      const match = mappings.find(m =>
        m.newUrl.startsWith(doc.image.replace("…", ""))
      );
      if (match) {
        doc.image = match.newUrl;
        fixed++;
      }
    }

    // 🔹 gallery[].image
    if (Array.isArray(doc.gallery)) {
      for (let i = 0; i < doc.gallery.length; i++) {
        const g = doc.gallery[i];
        if (g?.image?.includes("…")) {
          const match = mappings.find(m =>
            m.newUrl.startsWith(g.image.replace("…", ""))
          );
          if (match) {
            doc.gallery[i].image = match.newUrl;
            fixed++;
          }
        }
      }
    }

    await collection.replaceOne({ _id: doc._id }, doc);
  }
}

console.log("✅ Truncated image URLs repaired:", fixed);
process.exit();

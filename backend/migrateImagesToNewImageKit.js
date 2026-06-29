import ImageKit from "imagekit";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

// old urls file
const images = JSON.parse(fs.readFileSync("image-urls.json", "utf-8"));

(async () => {
  const results = [];

  for (const img of images) {
    try {
      const url = img.url;

      // folder detect (hotels / rooms)
      const folder = "/" + url.split("ik.imagekit.io/")[1].split("/")[1];

      const fileName = path.basename(url);

      const upload = await imagekit.upload({
        file: url,              // 👈 URL to URL upload
        fileName,
        folder
      });

      results.push({
        oldUrl: url,
        newUrl: upload.url
      });

      console.log("✅ Uploaded:", fileName);
    } catch (err) {
      console.error("❌ Failed:", img.url);
    }
  }

  fs.writeFileSync(
    "image-url-mapping.json",
    JSON.stringify(results, null, 2)
  );

  console.log("🎉 Migration complete");
})();

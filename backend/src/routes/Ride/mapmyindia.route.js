import express from "express";
import fetch from "node-fetch";

const router = express.Router();
const API_KEY = process.env.MAPMYINDIA_KEY;

router.get("/search", async (req, res) => {
  const { query } = req.query;

  if (!query) return res.json([]);

  try {
    const response = await fetch(
      `https://atlas.mappls.com/api/places/search/json?query=${query}&api_key=${API_KEY}`
    );

    const data = await response.json();

    const list =
      data?.suggestedLocations ||
      data?.copResults ||
      data?.response ||
      [];

    res.json({ success: true, suggestions: list });

  } catch (err) {
    console.error("MapMyIndia backend error:", err);
    res.status(500).json({ success: false, suggestions: [] });
  }
});

export default router;

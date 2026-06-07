import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parser with high limit for base64 images
app.use(express.json({ limit: "20mb" }));

// Initialize GoogleGenAI client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API endpoint to translate / optimize child-friendly drawing description, then invoke Imagen
app.post("/api/generate-drawing", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    // 1. Optimize description using gemini-3.5-flash
    const optimizeResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are optimizing a prompt for a kid's coloring book image generator. Translate or optimize this Khmer/English request: "${prompt}". Return ONLY a short, direct noun phrase in English describing the main subject. Do not include styling adjectives (like coloring book, outline, black and white) in your output, just the subjects. No introduction, no markdown, no punctuation.`,
    });

    const optimizedSubject = optimizeResponse.text?.trim() || "cute cartoony character";
    console.log(`Generated optimized subject: "${optimizedSubject}" from raw prompt: "${prompt}"`);

    // 2. Generate line art using imagen-4.0-generate-001
    const imagenResponse = await ai.models.generateImages({
      model: "imagen-4.0-generate-001",
      prompt: `Thick black outlines, child-friendly simple bold coloring page of ${optimizedSubject}, pure white background, no shading, no gradients, clean line art, professional coloring book illustration, high contrast.`,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        aspectRatio: "1:1",
      },
    });

    if (!imagenResponse.generatedImages?.[0]?.image?.imageBytes) {
      throw new Error("No image data returned from Imagen model");
    }

    const base64Bytes = imagenResponse.generatedImages[0].image.imageBytes;
    res.json({
      success: true,
      optimizedSubject,
      image: base64Bytes, // raw base64 jpeg
    });
  } catch (error: any) {
    console.error("Error generating drawing:", error);
    res.status(500).json({
      error: "Failed to generate AI drawing page. Please try again.",
      details: error.message || String(error),
    });
  }
});

// API endpoint to auto-colorize canvas images using gemini-2.5-flash-image
app.post("/api/colorize", async (req, res) => {
  const { image } = req.body; // base64 string
  if (!image || typeof image !== "string") {
    return res.status(400).json({ error: "Base64 image is required" });
  }

  try {
    const cleanBase64 = image.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: "image/png",
            },
          },
          {
            text: "Please colorize this child-friendly coloring page beautifully. Keep the bold black lines intact, and fill in the white spaces with gorgeous, vibrant, cheerful solid or soft colors. Do not add complex textures or alter the outlines. Return the colorized image.",
          },
        ],
      },
    });

    let coloredImageBase64 = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          coloredImageBase64 = part.inlineData.data;
          break;
        }
      }
    }

    if (!coloredImageBase64) {
      throw new Error("Model did not return a modified image.");
    }

    res.json({
      success: true,
      image: coloredImageBase64,
    });
  } catch (error: any) {
    console.error("Error auto colorizing:", error);
    res.status(500).json({
      error: "Failed to perform AI auto coloring. Please try again.",
      details: error.message || String(error),
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  // Vite dev middleware setup in non-production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();

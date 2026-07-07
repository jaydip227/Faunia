import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase limit to handle base64 images
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

const DATA_DIR = path.join(process.cwd(), "data");
const PETS_FILE = path.join(DATA_DIR, "pets.json");

// Ensure data directory and file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial default pet data to make the applet feel alive and testable immediately
const defaultPets = [
  {
    id: "pet-1",
    name: "Max",
    age: "2 years",
    vaccinationStatus: "Fully Vaccinated",
    favoriteFood: "Chicken Jerky & Salmon kibble",
    tricks: "Can sit, shake hands, roll over, and plays dead. Very friendly Golden Retriever. Has a small white patch on his chest.",
    contactName: "Sarah Connor",
    contactPhone: "+1 (555) 019-2834",
    contactEmail: "sarah.connor@example.com",
    imageUrl: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "pet-2",
    name: "Luna",
    age: "1 year",
    vaccinationStatus: "Up to Date",
    favoriteFood: "Tuna flakes & Catnip treats",
    tricks: "High-fives for treats, fetches small paper balls. Siamese cat with striking blue eyes and dark brown points on ears and paws.",
    contactName: "Alex Mercer",
    contactPhone: "+1 (555) 014-9922",
    contactEmail: "alex.mercer@example.com",
    imageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "pet-3",
    name: "Rocky",
    age: "3 years",
    vaccinationStatus: "Fully Vaccinated",
    favoriteFood: "Peanut Butter & Carrot sticks",
    tricks: "Extremely active French Bulldog. Knows 'stay', 'spin', and 'find it'. Loves chasing tennis balls. Dark brindle coat.",
    contactName: "Diana Prince",
    contactPhone: "+1 (555) 017-4829",
    contactEmail: "diana.prince@example.com",
    imageUrl: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400"
  }
];

if (!fs.existsSync(PETS_FILE)) {
  fs.writeFileSync(PETS_FILE, JSON.stringify(defaultPets, null, 2), "utf8");
}

// Helper to read pets
function readPets() {
  try {
    const data = fs.readFileSync(PETS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading pets file:", err);
    return defaultPets;
  }
}

// Helper to write pets
function writePets(pets: any[]) {
  try {
    fs.writeFileSync(PETS_FILE, JSON.stringify(pets, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing pets file:", err);
  }
}

// -----------------------------------------------------------------------------
// API Endpoints
// -----------------------------------------------------------------------------

// 1. Retrieve all registered pets
app.get("/api/pets", (req, res) => {
  const pets = readPets();
  // Return the pets list
  res.json({ success: true, pets });
});

// 2. Register a new pet
app.post("/api/pets", (req, res) => {
  const {
    name,
    age,
    vaccinationStatus,
    favoriteFood,
    tricks,
    contactName,
    contactPhone,
    contactEmail,
    imageUrl
  } = req.body;

  if (!name || !contactName || !contactPhone || !imageUrl) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields: Name, Contact Name, Phone, and Photo are required."
    });
  }

  const pets = readPets();
  const newPet = {
    id: "pet-" + Date.now(),
    name,
    age: age || "Unknown",
    vaccinationStatus: vaccinationStatus || "Not specified",
    favoriteFood: favoriteFood || "Not specified",
    tricks: tricks || "None",
    contactName,
    contactPhone,
    contactEmail: contactEmail || "",
    imageUrl
  };

  pets.push(newPet);
  writePets(pets);

  res.json({ success: true, pet: newPet });
});

// 3. Delete a pet (useful for community management)
app.delete("/api/pets/:id", (req, res) => {
  const { id } = req.params;
  let pets = readPets();
  const filtered = pets.filter((p: any) => p.id !== id);
  if (pets.length === filtered.length) {
    return res.status(404).json({ success: false, error: "Pet not found." });
  }
  writePets(filtered);
  res.json({ success: true, message: "Pet removed successfully." });
});

// 4. Identify a spotted/lost pet using Gemini API image analysis
app.post("/api/identify", async (req, res) => {
  const { image } = req.body; // base64 representation of the spotted animal

  if (!image) {
    return res.status(400).json({ success: false, error: "Please provide a photo of the spotted pet to search." });
  }

  // Check if API key is present
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(400).json({
      success: false,
      isApiKeyMissing: true,
      error: "Gemini API key is not configured yet. To enable visual animal matching, please add your Gemini API Key in 'Settings > Secrets' on Google AI Studio."
    });
  }

  try {
    const pets = readPets();
    if (pets.length === 0) {
      return res.json({
        success: true,
        match: null,
        confidence: 0,
        reasoning: "There are currently no registered pets in the database to compare against. Please register some pets first!"
      });
    }

    // Lazy initialization of Gemini client
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    // Build the parts list for multi-modal analysis.
    // We pass the "LOST_ANIMAL" image, and reference images of each registered pet.
    const parts: any[] = [
      { text: "You are a professional pet recognition and reunification AI assistant. Below is an image of an animal found/spotted by a community member, and several reference images of missing or registered local pets." },
      { text: "Here is the image of the LOST/SPOTTED animal:" },
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: image.replace(/^data:image\/\w+;base64,/, "")
        }
      }
    ];

    let promptInfo = "Here are the profiles of the registered pets in the database:\n";
    
    // Filter pets that have valid images. We'll support both base64 and standard URLs (like Unsplash).
    // Note: Gemini can process inline base64 images perfectly!
    const petsWithImages = pets.filter((p: any) => p.imageUrl);

    petsWithImages.forEach((pet: any, idx: number) => {
      promptInfo += `- [ID: ${pet.id}] Name: ${pet.name}, Age: ${pet.age}, Breed/Tricks: ${pet.tricks}\n`;
      
      // If the image is base64, we send it inline. If it's a remote URL, we can describe it or pass it.
      // Wait, we can pass base64 inline for both base64 and fetched images, but since Unsplash is public,
      // we can download it or describe it, or since our registered user photos will be base64, those will be passed directly.
      // Let's add all base64 images to the parts array.
      if (pet.imageUrl.startsWith("data:image/")) {
        parts.push({ text: `Reference image for Pet "${pet.name}" (ID: ${pet.id}):` });
        parts.push({
          inlineData: {
            mimeType: pet.imageUrl.substring(pet.imageUrl.indexOf(":") + 1, pet.imageUrl.indexOf(";")),
            data: pet.imageUrl.replace(/^data:image\/\w+;base64,/, "")
          }
        });
      } else {
        // For public URLs (like defaults), we can just note the URL or a visual description,
        // but wait! If we fetch it or convert it, that's better. For simplicity and robustness, we can just supply descriptions,
        // or since users will use their camera (which creates base64), it will be fully base64! Let's pass the URL if we want, or just describe it.
        // Wait, Gemini 3.5 Flash can also analyze the look of dogs/cats if we provide a descriptive text, but even better:
        // Let's support remote URLs by telling Gemini to retrieve/analyze them if possible, or describe Max, Luna, Rocky visually so that they match perfectly.
        promptInfo += `  (Note: This pet has a public URL photo: ${pet.imageUrl})\n`;
      }
    });

    parts.push({ text: promptInfo });

    const instruction = 
      "Compare the lost animal image with the registered pet reference images and profiles.\n" +
      "1. Breed, fur color patterns, eye color, ear posture, nose color, facial structure, and unique markings are key indicators.\n" +
      "2. Even if a reference pet only has a remote URL or description listed, make your best match based on visual patterns if the user has taken a photo.\n" +
      "3. If there is a high-probability visual match (confidence score >= 75%), return the 'matchId' with that pet's ID.\n" +
      "4. If no pet in the registry matches the lost animal, return 'none' for 'matchId'.\n" +
      "5. Always write a comprehensive, friendly explanation under 'reasoning' outlining what physical features you compared (e.g. fur markings, muzzle shape, tail, etc.) and how you reached your decision.";

    parts.push({ text: instruction });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: parts,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchId: {
              type: Type.STRING,
              description: "The ID of the matching registered pet (e.g. 'pet-1'), or 'none' if no confident match is found."
            },
            confidence: {
              type: Type.INTEGER,
              description: "The confidence percentage (0 to 100) of the match."
            },
            reasoning: {
              type: Type.STRING,
              description: "Detailed step-by-step physical comparison of features explaining the match or lack thereof."
            }
          },
          required: ["matchId", "confidence", "reasoning"]
        }
      }
    });

    const resultText = response.text;
    console.log("Gemini Matching Result:", resultText);
    
    let result = { matchId: "none", confidence: 0, reasoning: "Could not analyze response." };
    try {
      result = JSON.parse(resultText);
    } catch (e) {
      console.error("Failed to parse JSON response from Gemini", e);
    }

    if (result.matchId && result.matchId !== "none") {
      const matchedPet = pets.find((p: any) => p.id === result.matchId);
      if (matchedPet) {
        return res.json({
          success: true,
          match: matchedPet,
          confidence: result.confidence,
          reasoning: result.reasoning
        });
      }
    }

    res.json({
      success: true,
      match: null,
      confidence: result.confidence || 0,
      reasoning: result.reasoning || "No visual match found among the registered local pets."
    });

  } catch (err: any) {
    console.error("Error in pet identification:", err);
    res.status(500).json({
      success: false,
      error: "An error occurred while analyzing the pet image with Gemini: " + (err.message || err)
    });
  }
});

// -----------------------------------------------------------------------------
// Vite and Static File Serving
// -----------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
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
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();

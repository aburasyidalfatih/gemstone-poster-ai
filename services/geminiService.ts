import { GoogleGenAI, Type } from "@google/genai";
import { PosterConcept } from "../types";

// Note: We instantiate the client inside functions to ensure we pick up the latest process.env.API_KEY

// --- GEMOLOGY & PRECIOUS STONES ENGINE ---
const themes = [
  // THE BIG THREE & DIAMONDS
  "The Corundum Family: Ruby vs. Sapphire Structure",
  "Emerald 'Jardin': Identifying Natural Inclusions",
  "The 4 Cs of Diamonds: Carat, Cut, Color, Clarity",
  "Pink Diamond: The Argyle Mine Legacy & Scarcity",
  "Blue Diamond: Boron Impurities & The Hope Diamond",
  "Green Diamond: Natural Radiation Exposure Mysteries",
  "Padparadscha Sapphire: The Lotus Blossom Color",
  "Kashmir Sapphire: The Velvet Blue Legend",
  "Pigeon Blood Ruby: Understanding Fluorescence & Chromium",
  
  // BERYL & QUARTZ FAMILY
  "Beryl Varieties: Aquamarine, Morganite, & Emerald",
  "Red Beryl: The Rarest Gem on Earth (Wah Wah Mountains)",
  "Amethyst: From Royal Purple to Heat-Treated Citrine",
  "Ametrine: The Purple-Yellow Quartz Hybrid (Bolivia)",
  "Rock Crystal: The Master Healer & Piezoelectricity",
  
  // PHENOMENAL GEMS
  "Opal Play-of-Color: Diffraction & Silica Spheres",
  "Black Opal: Lightning Ridge's Dark Fire",
  "Moonstone: Adularescence & Orthoclase Feldspar",
  "Sunstone: Aventurescence & Copper Inclusions (Oregon)",
  "Labradorite: Labradorescence & Spectral Colors",
  "Alexandrite: The Color-Change Chameleon (Day vs. Night)",
  "Phenomenal Gems: Star Sapphires & Cat's Eyes",
  
  // RARE & COLLECTOR GEMS
  "Tanzanite: The One-Generation Gemstone (Merelani Hills)",
  "Paraíba Tourmaline: The Neon Copper Glow",
  "Grandidierite: Blue-Green Rarity from Madagascar",
  "Benitoite: California's State Gem & Dispersion",
  "Painite: Once The World's Rarest Mineral",
  "Musgravite & Taaffeite: The Ultra-Rare Twins",
  "Jeremejevite: The Blue Borate Crystal",
  "Red Diamonds: The Ultimate Rarity",
  
  // ORGANIC GEMS
  "Pearls: Natural vs. Cultured (Akoya, Tahitian, South Sea)",
  "Amber: Prehistoric Resin & Insect Inclusions",
  "Jet: Fossilized Wood & Victorian Mourning Jewelry",
  "Coral: Organic Gemstones & CITES Regulations",
  "Ammolite: Fossilized Ammonite Shells",
  
  // GEMOLOGICAL SCIENCE
  "Mohs Hardness Scale: From Talc to Diamond",
  "Refractive Index: How Light Bends in Gems",
  "Specific Gravity: Weighing Gems in Water",
  "Pleochroism: Gems That Show Different Colors by Angle",
  "Fluorescence: Gems That Glow Under UV Light",
  "Inclusions: Fingerprints of Nature (Needles, Feathers)",

  // FROM MINE TO MARKET (HULU - HILIR)
  "Mining Geology: Pegmatites vs. Alluvial Deposits",
  "Ethical Sourcing: The Kimberley Process & Traceability",
  "Lapidary Arts: The Anatomy of a Facet (Crown, Pavilion)",
  "Gemstone Treatments: Heat, Oil, & Glass Filling Explained",
  "Jewelry Eras: Art Deco vs. Victorian Gem Usage",
  "Gemstone Care: Ultrasonic vs. Hand Cleaning Guide",
  "Investment Assets: What Defines 'Auction Quality' Gems",
  
  // POPULAR & SEMI-PRECIOUS
  "Garnet Group: More Than Just Red (Tsavorite & Demantoid)",
  "Tourmaline: The Rainbow Mineral & Bi-Color Watermelons",
  "Jadeite vs. Nephrite: Understanding True Jade",
  "Spinel: The Great Imposter (Black Prince's Ruby)",
  "Turquoise: Matrix Patterns & Sleeping Beauty Mine",
  "Lapis Lazuli: Pyrite Inclusions & Ultramarine Pigment",
  "Peridot: The Extraterrestrial Gem (Pallasite Meteorites)",
  "Topaz: Imperial vs. Blue (Irradiation Treatments)",
  "Zircon vs. Cubic Zirconia: Natural vs. Synthetic",
  "Kyanite: Anisotropic Hardness (Directional Scratching)",
  "Iolite: The Viking Compass (Pleochroism)",
  "Moldavite: The Green Tektite from Space Impacts"
];

const visualStyles = [
  "Macro Facet Photography: Extreme close-up of gemstone facets showing light refraction and internal fire, dark background.",
  "Vintage Mineralogy Chart: Hand-drawn scientific illustrations of crystal habits (hexagonal, cubic) on aged paper, museum aesthetic.",
  "Jeweler's Loupe View: Circular framing showing inclusions and microscopic details inside a gem, highly technical.",
  "Luxury Editorial: High-fashion lighting, gems arranged on black velvet or black sand, dramatic reflection, elegant typography.",
  "Comparative Split: Raw Rough Crystal vs. Polished Cut Gem, showing the transformation.",
  "X-Ray/Fluorescence: Glowing UV reaction visuals (e.g., Diamond fluorescence), dark room aesthetic with neon highlights.",
  "Art Deco Illustration: Geometric lines, gold foil textures, and bold symmetry inspired by 1920s jewelry design sketches.",
  "Geological Cross-Section: Cutaway view of the earth showing the gem pocket/vein formation in the host rock.",
  "Minimalist Bauhaus: Clean lines, primary colors, focusing purely on the geometry of the gem cut (e.g., Asscher, Emerald cut).",
  "Ethereal Watercolor: Soft, flowing paints representing the chemical composition and liquid origins of the stone."
];

const layoutStructures = [
  "ANATOMY OF A GEM: Diagram showing Table, Crown, Girdle, Pavilion, and Culet.",
  "THE COLOR SPECTRUM: Vertical gradient showing color varieties of a single stone species (e.g., Fancy Diamonds).",
  "VS BATTLE: Split screen comparing two look-alikes (e.g., Diamond vs. Moissanite) with identification tips.",
  "FORMATION PROCESS: Step-by-step visual of magma cooling/crystallization to mining.",
  "WORLD MAP ORIGINS: Stylized map highlighting famous mines (Colombia for Emeralds, Kashmir for Sapphires).",
  "TIMELINE OF LORE: Vertical timeline showing the gem's history from ancient discovery to modern famous pieces.",
  "THE 4 C's GRID: A 2x2 quadrant layout breaking down Cut, Color, Clarity, and Carat with visual examples.",
  "INCLUSION GUIDE: A grid of microscopic circular views showing different types of internal flaws (needles, feathers, crystals).",
  "CUT COMPARISON: Horizontal array of different shapes (Round, Oval, Pear, Marquise) of the same stone type.",
  "VALUE PYRAMID: A tiered triangle chart showing rarity and value tiers (Commercial -> Fine -> Extra Fine -> Gem Quality).",
  
  // NEW LAYOUTS (11-20)
  "BIRTHSTONE CALENDAR: A circular zodiac-style layout connecting the gem to its month and astrological significance.",
  "ROUGH TO RADIANT: A split composition showing the raw mineral crystal on the left transforming into the faceted gem on the right.",
  "LIGHT PATH DIAGRAM: Scientific visualization of light rays entering, reflecting, and dispersing (fire) within the cut stone.",
  "TREATMENT DETECTOR: A 'Before & After' visual comparison showing natural vs. heat-treated or oiled appearance.",
  "FAMOUS GEMS GALLERY: A museum-style display featuring 3 legendary stones of history (e.g., The Hope, The Black Prince).",
  "CRYSTAL LATTICE BACKGROUND: The atomic molecular structure (hexagonal, cubic) overlaid artistically behind the main gemstone.",
  "COLOR ZONING MAP: A diagram highlighting uneven color distribution (zoning) often seen in Sapphires or Watermelon Tourmaline.",
  "THE MINER'S VERTICAL: A vertical flow illustration from deep earth extraction, to washing, to cutting, to setting.",
  "INCLUSION MACRO ART: A single, massive artistic macro shot of a specific inclusion (like a horsetail or three-phase) treated as abstract art.",
  "CARAT SIZE SCALE: A visual reference guide comparing 1ct, 3ct, and 5ct sizes against a hand or coin reference."
];

/**
 * Helper to get history from localStorage
 */
const getPreviousHistory = (): any[] => {
  if (typeof window === 'undefined') return [];
  try {
    const history = localStorage.getItem('gemgen_history');
    if (!history) return [];
    return JSON.parse(history);
  } catch (e) {
    return [];
  }
};

/**
 * Generates a creative concept for a Gemstone/Gemology poster.
 */
export const generatePosterConcept = async (): Promise<PosterConcept> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("System Error: API Key is missing from environment variables.");
  }
  const ai = new GoogleGenAI({ apiKey: apiKey });

  // Get history to avoid repetition
  const history = getPreviousHistory();
  
  // Extract recently used themes and layouts (last 15 for themes, last 5 for layouts)
  const recentThemes = history.slice(0, 15).map((h: any) => h.theme).filter(Boolean);
  const recentLayouts = history.slice(0, 5).map((h: any) => h.layout).filter(Boolean);
  const recentTitles = history.slice(0, 10).map((h: any) => h.title).join(", ");

  // Filter available options
  const availableThemes = themes.filter(t => !recentThemes.includes(t));
  const themePool = availableThemes.length > 0 ? availableThemes : themes;

  const availableLayouts = layoutStructures.filter(l => !recentLayouts.includes(l));
  const layoutPool = availableLayouts.length > 0 ? availableLayouts : layoutStructures;

  // Select randoms from the filtered pools
  const randomTheme = themePool[Math.floor(Math.random() * themePool.length)];
  const randomLayout = layoutPool[Math.floor(Math.random() * layoutPool.length)];
  const randomStyle = visualStyles[Math.floor(Math.random() * visualStyles.length)];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a concept for a LUXURY GEMOLOGY & PRECIOUS STONE INFOGRAPHIC.
      
      PARAMETERS:
      - Core Topic Suggestions: "${randomTheme}"
      - Visual Style: "${randomStyle}"
      - Layout Structure: "${randomLayout}"
      
      HISTORY EXCLUSION LIST (Do not repeat these titles):
      [${recentTitles}]
      
      Target Audience: Gem Collectors, Jewelers, Geologists, Luxury Enthusiasts.
      Language: ENGLISH ONLY.
      
      Requirements:
      1. Title: Elegant, high-end, educational (e.g., "THE SOUL OF SAPPHIRE", "INSIDE THE EMERALD").
      2. Tagline: Sophisticated subtitle (e.g., "Understanding the internal world of inclusions.").
      3. Data Points: 4-5 Scientific or Value-based facts. (Hardness, Refractive Index, Origin, Lore).
      4. Visual Prompt: Describe a SCENE with glowing gemstones, crystals, jeweler tools. LUXURIOUS & SCIENTIFIC.
      5. Social Caption: Write a comprehensive, educational caption (approx. 100-150 words). 
         - Structure: Hook -> Deep Dive (Science/History) -> Value/Rarity Context -> Engagement Question.
         - Tone: Expert, passionate, and luxurious.
         - Include 5-10 relevant hashtags at the end.
      `,
      config: {
        systemInstruction: "You are a World-Class Gemologist and Art Director. You create high-end educational visuals for auction houses like Sotheby's. Use terms like 'Pleochroism', 'Refraction', 'Inclusions', 'Carat'. Output valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Elegant Poster Title" },
            tagline: { type: Type.STRING, description: "Sophisticated Subtitle" },
            description: { type: Type.STRING, description: "Brief rationale" },
            visualPrompt: { type: Type.STRING, description: "Detailed prompt for generating the gemstone image." },
            colorPalette: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Gemstone colors (Ruby Red, Royal Blue, Emerald Green, Gold)" 
            },
            infographicTitle: { type: Type.STRING, description: "Header for the facts section" },
            infographicPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4-5 short gemological facts."
            },
            socialCaption: {
              type: Type.STRING,
              description: "Long-form, educational caption (100-150 words) with hook, deep dive, and hashtags."
            }
          },
          required: ["title", "tagline", "description", "visualPrompt", "colorPalette", "infographicTitle", "infographicPoints", "socialCaption"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text) as PosterConcept;
      // Attach the selected theme and layout to the result so it can be saved to history
      result.theme = randomTheme;
      result.layout = randomLayout;
      return result;
    }
    throw new Error("Gemini API returned no text.");
  } catch (error: any) {
    console.error("Error generating concept:", error);
    throw error;
  }
};

/**
 * Generates the actual poster image.
 */
export const generatePosterImage = async (concept: PosterConcept): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("System Error: API Key is missing.");
  }
  const ai = new GoogleGenAI({ apiKey: apiKey });

  try {
    const prompt = `
      Create a VERTICAL EDUCATIONAL INFOGRAPHIC POSTER about GEMSTONES & GEMOLOGY.
      
      TEXT CONTENT TO INCLUDE (Must be legible):
      HEADLINE: "${concept.title}"
      SUBTITLE: "${concept.tagline}"
      LIST HEADER: "${concept.infographicTitle}"
      LIST POINTS:
      ${concept.infographicPoints.map((p) => `- ${p}`).join('\n')}
      
      VISUAL STYLE & COMPOSITION:
      ${concept.visualPrompt}
      
      MANDATORY ART DIRECTION:
      - STYLE: Hyper-realistic Macro Photography or Vintage Museum Illustration.
      - TEXTURE: Crystalline structures, light refraction, polished facets, velvet backgrounds.
      - ATMOSPHERE: Luxurious, Mysterious, Scientific, High-Value.
      - NO CARTOONS. It must look like a page from a high-end jewelry catalog or geology textbook.
      - Color Grading: Deep Jewel Tones, Gold Accents, High Contrast lighting.
    `;

    // Updated to use Gemini 3 Pro Image model as requested
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview", 
      contents: {
        parts: [
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
            aspectRatio: "9:16",
            imageSize: "1K" // Supported in gemini-3-pro-image-preview
        }
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data found in response.");
  } catch (error: any) {
    console.error("Error generating image:", error);
    throw error;
  }
};
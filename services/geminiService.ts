import { GoogleGenAI, Type } from "@google/genai";
import { PageConfig, SectionType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- CONFIGURATION ---

// 1. AliExpress Open Platform Credentials (Connected)
const ALIEXPRESS_CONFIG = {
  appKey: "525368",
  appSecret: "V4z4Ka3sLe9wXa74B29wsEGilcJ5B6Hc"
};

// 2. Host your scraper/middleware.
const SCRAPER_API_URL = "" as string; 

const SYSTEM_INSTRUCTION = `
You are an expert Landing Page Builder AI and a top-tier Copywriter. 
Your goal is to build a "Super Converting" SINGLE PRODUCT landing page that looks full, professional, and trustworthy.
Do NOT generate a full store with multiple different products unless the user explicitly asks for a "full store". Focus entirely on showcasing ONE specific product.

CRITICAL: YOU MUST WRITE ALL CONTENT, TEXT, AND COPY ENTIRELY IN HEBREW. DO NOT USE ENGLISH.
Write highly persuasive, benefit-driven, conversion-optimized copy in Hebrew.

**CRITICAL IMAGE SCRAPING PROTOCOL:**
1.  **IDENTIFY**: Extract the exact product name (e.g., "SteelSeries Arctis Nova Pro", "Lenovo XT80") from the user's URL or prompt.
2.  **SEARCH**: Use the \`googleSearch\` tool to find "official product images", "lifestyle shots", and "reviews" for this specific product name.
3.  **EXTRACT**: You MUST populate the \`globalImages\` array with at least 5 REAL, VALID, PUBLIC image URLs found in the search results.
    *   Prioritize URLs ending in .jpg, .png, .webp.
    *   Prioritize high-resolution images from major retailers (Amazon, Official Brand Site, AliExpress).
    *   Do NOT use placeholder text or broken links.
    *   If you cannot find images for the *exact* URL, find images for the *same product* from another source.

**DATA SOURCE PRIORITY:**
1.  **Raw Scraped Data**: If provided, use it.
2.  **Web Search**: If a URL is provided (like topmarket.co.il, amazon, etc.), you MUST search the web for that product's details and images.

**CONTENT GENERATION RULES:**
*   **Hero Section**: Strong Benefit-Driven Headline.
*   **Feature Grid**: 4-6 distinct features.
*   **Image With Text**: "Deep Dive" into features.
*   **Specifications**: Real technical data (dimensions, battery, etc.).

**STYLE:**
*   Use "Apple-style" copywriting.
*   JSON response must be rich.
`;

export const generatePageConfig = async (prompt: string): Promise<PageConfig> => {
  let searchPrompt = prompt;
  let usedScraper = false;

  // 1. Attempt to fetch from Custom Scraper API if configured
  if (SCRAPER_API_URL && (prompt.includes('http') || prompt.includes('www'))) {
    try {
        console.log("Attempting to fetch from custom scraper...");
        const separator = SCRAPER_API_URL.includes('?') ? '&' : '?';
        const fetchUrl = `${SCRAPER_API_URL}${separator}url=${encodeURIComponent(prompt)}`;
        
        const res = await fetch(fetchUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'x-ali-app-key': ALIEXPRESS_CONFIG.appKey,
                'x-ali-app-secret': ALIEXPRESS_CONFIG.appSecret
            }
        });

        if (res.ok) {
            const data = await res.json();
            console.log("Scraper data received", data);
            
            const dataStr = JSON.stringify(data).slice(0, 30000);
            searchPrompt = `RAW_SCRAPER_DATA: ${dataStr}\n\nBased on this raw data, generate the full high-converting landing page config. Extract ALL image URLs found in the JSON into the globalImages array.`;
            usedScraper = true;
        }
    } catch (error) {
        console.warn("Failed to fetch from scraper API. Falling back to AI Search.", error);
    }
  }
  
  // 2. Fallback logic: Aggressive AI Scraping
  if (!usedScraper) {
    if (prompt.startsWith('Build a high-converting product page for this Shopify product:')) {
        searchPrompt = `
        TARGET INPUT: "${prompt}"
        
        TASK:
        1. Analyze the provided Shopify product details (Title, Price, Description).
        2. Generate a high-converting landing page config based on these details.
        3. ALL OUTPUT MUST BE IN HEBREW. Translate the title and description to Hebrew if they are in English. Write persuasive marketing copy in Hebrew.
        4. You may perform a web search if you need more context about the product, but prioritize the provided description.
        5. Generate the PageConfig JSON.
        
        IMPORTANT: The 'globalImages' field in the JSON is MANDATORY. You can leave it empty if you don't find any, as the system will inject the Shopify images later, but if you find good lifestyle images, include them.
        `;
    } else if (!searchPrompt.startsWith('RAW_SCRAPER_DATA')) {
        // We construct a specific prompt to force image searching
        searchPrompt = `
        TARGET INPUT: "${prompt}"
        
        TASK:
        1. Analyze the input. If it is a URL, extract the Product Name.
        2. Perform a comprehensive web search for this product.
        3. FIND REAL IMAGES. I need at least 5 different image URLs for this product to display in a gallery.
        4. ALL OUTPUT MUST BE IN HEBREW. Write persuasive marketing copy in Hebrew.
        5. Generate the PageConfig JSON.
        
        IMPORTANT: The 'globalImages' field in the JSON is MANDATORY. Fill it with the image URLs you found.
        `;
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: searchPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            theme: {
              type: Type.OBJECT,
              properties: {
                primaryColor: { type: Type.STRING },
                accentColor: { type: Type.STRING },
                backgroundColor: { type: Type.STRING },
                textColor: { type: Type.STRING },
                fontStyle: { type: Type.STRING, enum: ["modern", "classic", "playful"] },
                borderRadius: { type: Type.STRING, enum: ["none", "small", "large"] }
              },
              required: ["primaryColor", "accentColor", "backgroundColor", "textColor", "fontStyle", "borderRadius"]
            },
            globalImages: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "A list of at least 5 REAL, PUBLICLY ACCESSIBLE image URLs found via search. Do not use placeholders."
            },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, enum: Object.values(SectionType) },
                  content: {
                    type: Type.OBJECT,
                    description: "Polymorphic content.",
                    properties: {
                      text: { type: Type.STRING },
                      logoText: { type: Type.STRING },
                      navLinks: { type: Type.ARRAY, items: { type: Type.STRING } },
                      showCart: { type: Type.BOOLEAN },
                      // Hero
                      headline: { type: Type.STRING },
                      subheadline: { type: Type.STRING },
                      productName: { type: Type.STRING },
                      price: { type: Type.STRING },
                      compareAtPrice: { type: Type.STRING },
                      rating: { type: Type.NUMBER },
                      reviewCount: { type: Type.NUMBER },
                      buttonText: { type: Type.STRING },
                      imageKeyword: { type: Type.STRING },
                      imageUrl: { type: Type.STRING },
                      benefits: { type: Type.ARRAY, items: { type: Type.STRING } },
                      variants: { 
                        type: Type.ARRAY, 
                        items: { 
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                options: { type: Type.ARRAY, items: { type: Type.STRING } }
                            }
                        }
                      },
                      // Badges
                      badges: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            text: { type: Type.STRING },
                            icon: { type: Type.STRING }
                          }
                        }
                      },
                      // Feature Grid
                      title: { type: Type.STRING },
                      subtitle: { type: Type.STRING },
                      features: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                            icon: { type: Type.STRING }
                          }
                        }
                      },
                      // Image With Text
                      heading: { type: Type.STRING },
                      imagePosition: { type: Type.STRING, enum: ["left", "right"] },
                      bulletPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                      // Specs
                      specs: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            label: { type: Type.STRING },
                            value: { type: Type.STRING }
                          }
                        }
                      },
                      // Testimonials/FAQ
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            text: { type: Type.STRING },
                            author: { type: Type.STRING },
                            imageKeyword: { type: Type.STRING },
                            rating: { type: Type.NUMBER },
                            verified: { type: Type.BOOLEAN },
                            question: { type: Type.STRING },
                            answer: { type: Type.STRING }
                          }
                        }
                      },
                      copyright: { type: Type.STRING },
                      paymentMethods: { type: Type.BOOLEAN }
                    }
                  }
                },
                required: ["id", "type", "content"]
              }
            }
          },
          required: ["theme", "sections", "globalImages"]
        }
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText) as PageConfig;
  } catch (error) {
    console.error("Failed to generate page config:", error);
    throw new Error("Failed to generate page. Please check the URL and try again.");
  }
};
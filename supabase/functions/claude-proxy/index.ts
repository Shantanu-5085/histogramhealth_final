import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { productName, brand, ingredients } = await req.json()

    // Key must be stored securely in Supabase Secrets
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in Supabase edge function environment variables.")
    }

    const payload = {
      contents: [{
        parts: [{
          text: `You are an expert nutritionist. Estimate the per-serving nutrition facts for this product. Return ONLY valid JSON matching this exact schema, no markdown blocks, no extra text: { "calories": number, "protein": number, "carbs": number, "sugar": number, "fat": number, "fiber": number, "sodium": number, "saturatedFat": number }\n\nProduct: ${productName}\nBrand: ${brand}\nIngredients (if known): ${ingredients || 'Unknown'}`
        }]
      }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini error:", errText);
      throw new Error("Failed to fetch from Gemini API");
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Attempt to parse the response as JSON
    const nutrition = JSON.parse(resultText);

    return new Response(JSON.stringify(nutrition), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})

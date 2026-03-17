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
    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!anthropicKey) {
      throw new Error("ANTHROPIC_API_KEY is not set in Supabase edge function environment variables.")
    }

    const payload = {
      model: "claude-3-haiku-20240307",
      max_tokens: 300,
      system: "You are an expert nutritionist. Return ONLY valid JSON matching this schema, no markdown blocks or extra text: { \"calories\": number, \"protein\": number, \"carbs\": number, \"sugar\": number, \"fat\": number, \"fiber\": number, \"sodium\": number, \"saturatedFat\": number }",
      messages: [
        {
          role: "user",
          content: `Estimate the per-serving nutrition facts for this product.\nProduct: ${productName}\nBrand: ${brand}\nIngredients (if known): ${ingredients || 'Unknown'}\n\nReturn only the JSON object.`
        }
      ]
    };

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": anthropicKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic error:", errText);
      throw new Error("Failed to fetch from Anthropic API: " + response.statusText);
    }

    const data = await response.json();
    const resultText = data.content[0].text;
    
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

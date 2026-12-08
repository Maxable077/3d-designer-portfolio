import { NextResponse } from "next/server";

const PRO_MODEL = "bytedance-seed/seedream-4.5";
const DRAFT_MODEL = "black-forest-labs/flux.2-klein-4b";

const STUDIO_PROMPT_PREFIX =
  "3d product render, cinematic lighting, photorealistic, highly detailed, octane render, unreal engine 5, professional studio photography, ";

const UNAVAILABLE_MESSAGE = "Image generation is not available right now.";

export async function POST(req: Request) {
  // The Playground page is still "coming soon". Until it is live this route
  // stays closed, so nobody can spend OpenRouter credits through it. Set
  // PLAYGROUND_ENABLED=true to open it, and add a per-visitor rate limit first.
  if (process.env.PLAYGROUND_ENABLED !== "true") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const { prompt, draft } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error("OpenRouter API Error: OPENROUTER_API_KEY is not configured");
      return NextResponse.json({ error: UNAVAILABLE_MESSAGE }, { status: 503 });
    }

    const model = draft ? DRAFT_MODEL : PRO_MODEL;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://populique.com",
        "X-Title": "Populique",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: `${STUDIO_PROMPT_PREFIX}${prompt}`,
          },
        ],
        modalities: ["image"],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error(`OpenRouter error (${response.status}): ${detail}`);
      return NextResponse.json({ error: UNAVAILABLE_MESSAGE }, { status: 502 });
    }

    const data = await response.json();
    const images = data.choices?.[0]?.message?.images;

    if (!images?.[0]?.image_url?.url) {
      return NextResponse.json(
        { error: "No image returned from OpenRouter" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      imageUrl: images[0].image_url.url,
      model,
    });
  } catch (error: unknown) {
    console.error("OpenRouter API Error:", error);
    return NextResponse.json({ error: UNAVAILABLE_MESSAGE }, { status: 500 });
  }
}

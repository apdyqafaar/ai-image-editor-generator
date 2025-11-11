import { NextResponse, NextRequest } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export const POST = async (request: NextRequest) => {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const input = {
      prompt,
      output_format: "jpg",
    };

    const output = await replicate.run("google/gemini-2.5-flash-image", {
      input,
    });

    // get output url
    const outPutUrl = (output as any).url();
    return NextResponse.json(
      {
        prompt,
        success: true,
        url: outPutUrl,
        message: "Image generated successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to generate image" },
      { status: 500 }
    );
  }
};

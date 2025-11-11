import { NextResponse, NextRequest } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export const POST = async (request: NextRequest) => {
  try {
    const { prompt, image } = await request.json();

    if (!prompt || !image) {
      return NextResponse.json(
        { error: "Prompt or image is required" },
        { status: 400 }
      );
    }

    const input = {
      prompt,
      image_input:Array.isArray(image)?image :[image],
      output_format: "jpg",
    };

  const output = await replicate.run("google/nano-banana", { input });
    // get output url
    const outPutUrl = (output as any).url();
    // console.log("outPutUrl", outPutUrl)
    return NextResponse.json(
      {
        prompt,
        success: true,
        url: outPutUrl.href,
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

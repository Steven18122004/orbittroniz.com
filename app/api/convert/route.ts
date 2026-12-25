import Replicate from "replicate";
import { NextResponse } from "next/server";

export const maxDuration = 60;

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(req: Request) {
  try {
    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json({ error: "Replicate token Vercel me nahi dala hai" }, { status: 500 });
    }

    const formData = await req.formData();
    const videoFile = formData.get("video") as File;
    const prompt = (formData.get("prompt") as string) || "anime style";

    if (!videoFile) {
      return NextResponse.json({ error: "Pehle video upload karo" }, { status: 400 });
    }

    const bytes = await videoFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Video = `data:${videoFile.type};base64,${buffer.toString("base64")}`;

    const output: any = await replicate.run("fofr/video-to-anime", {
      input: {
        video: base64Video,
        prompt: prompt,
        strength: 0.75,
      },
    });

    const outputUrl = Array.isArray(output) ? output[0] : output;
    return NextResponse.json({ outputUrl });
  } catch (error: any) {
    console.log(error);
    return NextResponse.json(
      { error: error.message || "AI convert fail ho gaya, chota video try karo" },
      { status: 500 }
    );
  }
}

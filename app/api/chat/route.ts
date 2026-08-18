import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function GET() {
  return NextResponse.json({ status: "Chat API route is active" });
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY missing");
      return NextResponse.json(
        { error: "GEMINI_API_KEY environment variable is missing" },
        { status: 500 },
      );
    }

    const body = await req.json();
    console.log("📥 Incoming Chat Request:", body);

    const { documentId, prompt } = body;

    if (!documentId || !prompt) {
      return NextResponse.json(
        { error: "Document ID and prompt are required" },
        { status: 400 },
      );
    }

    // Lookup Document
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      select: { name: true, content: true },
    });

    if (!document) {
      console.error(`Document ${documentId} not found in DB`);
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    if (!document.content) {
      console.error(`Document ${documentId} has no parsed text content`);
      return NextResponse.json(
        { error: "Document content is empty. Process the document first." },
        { status: 400 },
      );
    }

    // Call Gemini API
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: "gemini-3.5-flash" });

    const fullPrompt = `You are DocuAI, an intelligent document assistant.

DOCUMENT NAME: ${document.name}
DOCUMENT CONTENT:
${document.content}

USER QUESTION: ${prompt}`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const answerText = response.text();

    console.log("Chat Response Generated Successfully");
    return NextResponse.json({ answer: answerText });
  } catch (error) {
    console.error("Chat API Handler Error:", error);
    return NextResponse.json(
      { error: "Failed to generate answer" },
      { status: 500 },
    );
  }
}

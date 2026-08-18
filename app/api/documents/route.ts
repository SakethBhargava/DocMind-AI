import { NextResponse } from "next/server";
import { uploadToBlob } from "@/lib/blob";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import pdfParse from "pdf-parse-fixed";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const name = formData.get("name") as string;
    const content = formData.get("content") as string;
    const clerkOrgId = formData.get("organizationId") as string;
    const file = formData.get("file") as File;

    if (!name || !clerkOrgId) {
      return NextResponse.json(
        { error: "Name and organization ID are required" },
        { status: 400 },
      );
    }

    const organization = await prisma.organization.findUnique({
      where: { clerkOrgId: clerkOrgId },
    });

    if (!organization) {
      return NextResponse.json(
        { error: `Organization not found for Clerk ID: ${clerkOrgId}` },
        { status: 404 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        memberships: {
          where: { organizationId: organization.id },
          include: { organization: true },
        },
      },
    });

    if (!user || user.memberships.length === 0) {
      return NextResponse.json(
        {
          error: "You do not have access to this organization",
          details: `User ${userId} is not a member of ${organization.name}`,
        },
        { status: 403 },
      );
    }

    let fileUrl = null;
    let fileSize = null;
    let fileType = null;
    let extractedContent = content || "";

    if (file && file.size > 0) {
      const blob = await uploadToBlob(file, clerkOrgId, userId);
      fileUrl = blob.url;
      fileSize = file.size;
      fileType = file.type;

      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        try {
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // Parse PDF text safely in Node.js
          const pdfData = await pdfParse(buffer);
          extractedContent = pdfData.text;
          console.log(
            `✅ Extracted ${extractedContent.length} characters from PDF`,
          );
        } catch (pdfError) {
          console.error("⚠️ Failed to parse PDF text:", pdfError);
        }
      } else if (file.type.includes("text")) {
        extractedContent = await file.text();
      }
    }

    const document = await prisma.document.create({
      data: {
        name,
        content: extractedContent || null,
        fileUrl,
        fileSize: fileSize || 0,
        fileType: fileType || "unknown",
        organizationId: organization.id,
        userId: user.id,
        aiKeywords: [],
      },
      include: {
        user: { select: { name: true, email: true } },
        organization: { select: { name: true, clerkOrgId: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Document uploaded successfully",
      document: {
        id: document.id,
        name: document.name,
        fileUrl: document.fileUrl,
        organization: document.organization.name,
        clerkOrgId: document.organization.clerkOrgId,
        uploadedBy: document.user.name,
      },
    });
  } catch (error: any) {
    console.error("Document upload error:", error);
    return NextResponse.json(
      {
        error: error.message || "Failed to upload document",
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const clerkOrgId = searchParams.get("organizationId");

    if (!clerkOrgId) {
      return NextResponse.json(
        { error: "Organization ID is required" },
        { status: 400 },
      );
    }

    const organization = await prisma.organization.findUnique({
      where: { clerkOrgId: clerkOrgId },
    });

    if (!organization) {
      return NextResponse.json(
        { error: "Organization not found" },
        { status: 404 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        memberships: {
          where: { organizationId: organization.id },
          include: { organization: true },
        },
      },
    });

    if (!user || user.memberships.length === 0) {
      return NextResponse.json(
        { error: "You do not have access to this organization" },
        { status: 403 },
      );
    }

    const documents = await prisma.document.findMany({
      where: { organizationId: organization.id },
      include: {
        user: { select: { name: true, email: true } },
        organization: { select: { name: true, clerkOrgId: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      documents,
      metadata: {
        organization: organization.name,
        clerkOrgId: organization.clerkOrgId,
        documentCount: documents.length,
      },
    });
  } catch (error: any) {
    console.error("Get documents error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to get documents" },
      { status: 500 },
    );
  }
}

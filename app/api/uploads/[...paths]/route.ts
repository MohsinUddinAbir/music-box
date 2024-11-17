import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import mime from "mime-types";

type FileTypes = ".jpg" | ".jpeg" | ".png" | ".gif";

type Content = {
  params: Promise<{
    paths: string[];
  }>;
};

export async function GET(request: NextRequest, context: Content) {
  try {
    const { paths } = await context.params;
    const filePath = path.resolve(`./public/uploads/${paths.join("/")}`);
    console.log(filePath);

    if (fs.existsSync(filePath)) {
      const contentType = mime.contentType(filePath) || "application/octet-stream";
      const fileBuffer = fs.readFileSync(filePath);

      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": contentType,
        },
      });
    } else {
      return NextResponse.json({ message: "Image not found" }, { status: 404 });
    }
  } catch (error) {
    console.error("Error reading image:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import mime from "mime";

type FileTypes = ".jpg" | ".jpeg" | ".png" | ".gif";

type Params = {
  path: string[];
};

export async function GET(request: NextRequest, context: { params: Params }) {
  const filePath = path.resolve(`./public/uploads/${context.params.path.join("/")}`);
  try {
    if (fs.existsSync(filePath)) {
      const contentType = mime.getType(filePath) || "application/octet-stream";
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

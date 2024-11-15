import { NextRequest, NextResponse } from "next/server";

type Context = {
  params: Promise<{
    signature: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { signature } = await params;

    return NextResponse.json({ signature });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

import { getAuthUser } from "@/app/libs/authVerify";
import prisma from "@/app/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { wallet: auth.id },
      include: {
        twitter: true,
        discord: true,
      },
    });

    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

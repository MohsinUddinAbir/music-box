import prisma from "@/app/libs/prisma";
import { PublicKey } from "@solana/web3.js";
import { NextRequest, NextResponse } from "next/server";

type Context = {
  params: Promise<{
    wa: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { wa: walletAddress } = await params;

    let user = await prisma.user.findFirst({
      where: { OR: [{ wallet: walletAddress }, { username: walletAddress }] },
      include: {
        twitter: true,
        discord: true,
      },
    });

    if (!user) {
      const key = new PublicKey(walletAddress);
      const isValid = PublicKey.isOnCurve(key.toBytes());
      if (isValid) {
        user = {
          id: walletAddress,
          name: walletAddress,
          wallet: walletAddress,
          username: null,
          merkleTree: null,
          bio: "",
          links: "",
          level: 0,
          points: 0,
          role: "USER",
          avatar: "",
          banner: "",
          twitter: null,
          discord: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }
    }
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

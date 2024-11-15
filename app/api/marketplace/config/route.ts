import { AUCTION_HOUSE_ID, MERKLE_TREE_ADDRESS } from "@/app/libs/config";
import prisma from "@/app/libs/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // const auctionHouse = await prisma.auctionHouse.findUniqueOrThrow({
    //   where: {
    //     id: AUCTION_HOUSE_ID,
    //   },
    // });

    return NextResponse.json({
      merkleTree: MERKLE_TREE_ADDRESS,
      vaultAddress: "",
    });
  } catch (err) {
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

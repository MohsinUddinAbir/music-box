import prisma from "@/app/libs/prisma";
import { AUCTION_HOUSE_ID } from "@/app/libs/config";
import { getAuthUser } from "@/app/libs/authVerify";
import { NextRequest, NextResponse } from "next/server";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;

    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const listing = await prisma.listing.findUnique({
      where: {
        id: id,
      },
    });

    if (!listing) {
      return NextResponse.json({ message: "Listing not found!" }, { status: 400 });
    }

    const today = new Date();
    const prevmin = new Date(today);
    prevmin.setTime(today.getTime() - 10 * 60 * 1000);

    if (listing.status !== "LISTED" && !(listing.status === "SELLING" && listing.sellingAt && listing.sellingAt < prevmin)) {
      return NextResponse.json({ message: "Item unavailable!" }, { status: 400 });
    }

    await prisma.listing.update({
      where: {
        id: listing.id,
      },
      data: {
        status: "SELLING",
        sellingAt: new Date(),
      },
    });

    const ah = await prisma.auctionHouse.findUniqueOrThrow({
      where: {
        id: AUCTION_HOUSE_ID,
      },
    });

    const feeAmount = (ah.sellerFeePercent / 100) * listing.price;

    return NextResponse.json({
      refId: listing.id,
      treasuryMint: ah.treasuryMint,
      itemPrice: listing.price,
      treasuryAddress: ah.treasuryAddress,
      feeAmount: feeAmount,
      feeDestinationAddress: ah.feeDestinationAddress,
    });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ message: "Error creating transaction!" }, { status: 500 });
  }
}

import prisma from "@/app/libs/prisma";
import { umiAh } from "@/app/libs/umiAh";
import { NextRequest, NextResponse } from "next/server";
import { prepareNftData } from "@/app/libs/nftHelper";
import { publicKey } from "@metaplex-foundation/umi";
import { AUCTION_HOUSE_ID } from "@/app/libs/config";
import { getAuthUser } from "@/app/libs/authVerify";

type ListingData = {
  mint: string;
  price: number;
};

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
    const umi = await umiAh();
    if (!umi) throw new Error("Server setup problem!");

    const { price } = (await request.json()) as ListingData;

    if (!price || price <= 0) {
      return NextResponse.json({ message: "Price must be a positive number!" }, { status: 422 });
    }

    const assetId = publicKey(id);
    const asset = await umi.rpc.getAsset(assetId);
    if (!asset) {
      return NextResponse.json({ message: "Problem getting nft details!" }, { status: 404 });
    }
    const nft = prepareNftData(asset);

    const ah = await prisma.auctionHouse.findUniqueOrThrow({
      where: {
        id: AUCTION_HOUSE_ID,
      },
    });

    let existListing = await prisma.listing.findFirst({
      where: {
        mint: id,
        status: { in: ["LISTED", "SELLING", "WITHDRADING"] },
      },
    });

    if (existListing) {
      return NextResponse.json({ message: "Already listed!" }, { status: 400 });
    }

    const newListing = await prisma.listing.create({
      data: {
        userId: auth.id,
        ahId: ah.id,
        price: price,
        mint: nft.mint,
        name: nft.name,
        image: nft.image,
        category: nft.category ? nft.category.type : "image",
      },
    });

    return NextResponse.json({ nft, treasuryAddress: ah.treasuryAddress, refId: newListing.id });
  } catch (error) {
    return NextResponse.json({ message: "Error creating transaction!" }, { status: 500 });
  }
}

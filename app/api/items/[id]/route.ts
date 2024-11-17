import { NextRequest, NextResponse } from "next/server";
import { umi } from "@/app/libs/umi";
import { publicKey } from "@metaplex-foundation/umi";
import { prepareCollectionData, prepareMusicNftData } from "@/app/libs/nftHelper";
import prisma from "@/app/libs/prisma";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;

    const assetId = publicKey(id);
    const asset = await umi.rpc.getAsset(assetId);
    const nft = prepareMusicNftData(asset);

    if (nft) {
      const listing = await prisma.listing.findFirst({
        where: {
          mint: nft.mint,
          status: { in: ["LISTED", "SELLING", "WITHDRADING"] },
        },

        include: {
          user: {
            select: {
              id: true,
              name: true,
              wallet: true,
              avatar: true,
            },
          },
        },
      });

      nft.listing = listing;

      if (listing) {
        nft.owner = listing.user.wallet;
      }

      if (nft.collection) {
        const collectionId = publicKey(nft.collection);
        const collection = await umi.rpc.getAsset(collectionId);
        if (collection) {
          const collectionData = prepareCollectionData(collection);
          nft.collectionName = collectionData.name;
        }
      }
    }

    return NextResponse.json(nft);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

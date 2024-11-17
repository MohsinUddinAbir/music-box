import bs58 from "bs58";
import prisma from "@/app/libs/prisma";
import { umiAh } from "@/app/libs/umiAh";
import { NextRequest, NextResponse } from "next/server";
import { NftData } from "@/types/nft-types";
import { addMemo } from "@metaplex-foundation/mpl-toolbox";
import { transferV1 } from "@metaplex-foundation/mpl-token-metadata";
import { prepareNftData, validateSignature } from "@/app/libs/nftHelper";
import { getAssetWithProof, transfer } from "@metaplex-foundation/mpl-bubblegum";
import { publicKey, transactionBuilder } from "@metaplex-foundation/umi";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

const handleTransferNft = async (nft: NftData, toPublicKey: string, ref: string) => {
  try {
    const umi = await umiAh();
    if (!umi) throw new Error("Server setup problem!");

    const assetId = publicKey(nft.mint);
    const owner = publicKey(nft.owner);
    const destination = publicKey(toPublicKey);

    let builder = transactionBuilder();
    if (nft.isCompressed) {
      const assetWithProof = await getAssetWithProof(umi, assetId);
      const builder1 = transfer(umi, {
        ...assetWithProof,
        leafOwner: owner,
        newLeafOwner: destination,
      });
      builder = builder.add(builder1);
    } else {
      const builder1 = transferV1(umi, {
        mint: assetId,
        tokenOwner: owner,
        destinationOwner: destination,
        tokenStandard: nft.tokenStandard,
      });
      builder = builder.add(builder1);
    }
    const builder3 = addMemo(umi, {
      memo: ref,
    });
    builder = builder.add(builder3);
    const result = await builder.sendAndConfirm(umi);
    const signature = bs58.encode(result.signature);
    return signature;
  } catch (err) {
    console.log(err);
    return null;
  }
};

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;

    const umi = await umiAh();
    if (!umi) throw new Error("Server setup problem!");

    const { message, signature } = await request.json();

    if (!message || !signature) {
      return NextResponse.json({ message: "Invalid request!" }, { status: 400 });
    }

    const pubKey = await validateSignature(message, signature);
    if (!pubKey) {
      return NextResponse.json({ message: "Invalid request!" }, { status: 400 });
    }

    const listing = await prisma.listing.findUnique({
      where: {
        id: id,
      },
      include: {
        user: {
          select: {
            id: true,
            wallet: true,
          },
        },
      },
    });

    if (!listing) {
      return NextResponse.json({ message: "Listing not found!" }, { status: 404 });
    }

    if (listing.status === "LISTING") {
      return NextResponse.json({ message: "Item not listed!" }, { status: 400 });
    }

    if (listing.status === "SELLING") {
      return NextResponse.json({ message: "Item buying someone, Try again after a while!" }, { status: 400 });
    }

    if (listing.status === "SOLD") {
      return NextResponse.json({ message: "Item already sold!" }, { status: 400 });
    }

    if (listing.status === "WITHDRAWN") {
      return NextResponse.json({ message: "Item already withdrawn!" }, { status: 400 });
    }

    const assetId = publicKey(listing.mint);
    const asset = await umi.rpc.getAsset(assetId);
    if (!asset) throw new Error("Problem getting nft details!");
    const nft = prepareNftData(asset);

    await prisma.listing.update({
      where: {
        id: listing.id,
      },
      data: {
        status: "WITHDRADING",
        withdrawingAt: new Date(),
      },
    });

    const returnSignature = await handleTransferNft(nft, listing.user.wallet, listing.id);
    if (!returnSignature) {
      await prisma.listing.update({
        where: {
          id: listing.id,
        },
        data: {
          status: "LISTED",
          withdrawingAt: null,
        },
      });
      return NextResponse.json({ message: "Error sending transaction!" }, { status: 500 });
    }

    await prisma.listing.update({
      where: {
        id: listing.id,
      },
      data: {
        status: "WITHDRAWN",
        withdrawnAt: new Date(),
        withdrawSignature: returnSignature,
      },
    });

    return NextResponse.json({ message: "Item unlisted successfully!" });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

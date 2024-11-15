import { NextRequest, NextResponse } from "next/server";
import { umi, umiCluster } from "@/app/libs/umi";
import { publicKey } from "@metaplex-foundation/umi";
import { DigitalCollectionData } from "@/types/nft-types";
import { fetchDigitalAsset, fetchJsonMetadata } from "@metaplex-foundation/mpl-token-metadata";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const collationId = publicKey(id);
    const asset = await fetchDigitalAsset(umiCluster, collationId);

    if (asset.metadata.collectionDetails.__option === "None") {
      return NextResponse.json(null);
    }

    const jsonData = await fetchJsonMetadata(umi, asset.metadata.uri);
    const collection: DigitalCollectionData = {
      mint: asset.mint.publicKey.toString(),
      name: asset.metadata.name,
      symbol: asset.metadata.symbol,
      image: jsonData.image,
      description: jsonData.description,
      updateAuthority: asset.metadata.updateAuthority.toString(),
    };
    return NextResponse.json(collection);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

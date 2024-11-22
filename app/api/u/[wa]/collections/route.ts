import { NextRequest, NextResponse } from "next/server";
import util from "util";
import { umi } from "@/app/libs/umi";
import { publicKey } from "@metaplex-foundation/umi";
import { CollectionData } from "@/types/nft-types";
import { prepareCollectionData } from "@/app/libs/nftHelper";
import { DasApiAsset } from "@metaplex-foundation/digital-asset-standard-api";

type Context = {
  params: Promise<{
    wa: string;
  }>;
};

function isCollectionNFT(nftData: DasApiAsset) {
  const isStandalone = nftData.grouping.length === 0;
  const isUnlimitedSupply = nftData.supply && nftData.supply.print_max_supply === 0;
  const isNFT = nftData.content.metadata.token_standard === "NonFungible";
  const hasVerifiedCreator = nftData.creators.some((creator) => creator.verified);
  return isStandalone && isUnlimitedSupply && isNFT && hasVerifiedCreator;
}

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { wa: walletAddress } = await params;
    const authority = publicKey(walletAddress);
    const assets = await umi.rpc.searchAssets({ authority, interface: "V1_NFT", burnt: false });
    const collections: CollectionData[] = [];
    for (let asset of assets.items) {
      if (isCollectionNFT(asset)) {
        const collection = prepareCollectionData(asset);
        collections.push(collection);
      }
    }
    // console.log(util.inspect(assets, { showHidden: false, depth: null, colors: true }));
    return NextResponse.json(collections);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

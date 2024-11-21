import { NextRequest, NextResponse } from "next/server";
import { umi } from "@/app/libs/umi";
import { publicKey } from "@metaplex-foundation/umi";
import { DigitalCollectionData } from "@/types/nft-types";
import { fetchAllDigitalAssetByUpdateAuthority, fetchJsonMetadata } from "@metaplex-foundation/mpl-token-metadata";
import util from "util";

type Context = {
   params: Promise<{
      wa: string;
   }>;
};

export async function GET(request: NextRequest, { params }: Context) {
   try {
      const { wa: walletAddress } = await params;
      const authority = publicKey(walletAddress);
      const assets = await fetchAllDigitalAssetByUpdateAuthority(umi, authority);
      // console.log(util.inspect(assets, { showHidden: false, depth: null, colors: true }));

      const collections: DigitalCollectionData[] = [];
      for (let asset of assets) {
         if (asset.metadata.collectionDetails.__option == "Some") {
            const jsonData = await fetchJsonMetadata(umi, asset.metadata.uri);
            const collection: DigitalCollectionData = {
               mint: asset.mint.publicKey.toString(),
               name: asset.metadata.name,
               symbol: asset.metadata.symbol,
               image: jsonData.image,
               description: jsonData.description,
               updateAuthority: asset.metadata.updateAuthority.toString(),
            };
            collections.push(collection);
         }
      }

      return NextResponse.json(collections);
   } catch (err) {
      console.error(err);
      return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
   }
}

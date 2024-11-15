import { AUCTION_HOUSE_ADDRESS, PLATFORM_PK } from "@/app/libs/config";
import { metaplex, umi } from "@/app/libs/umi";
import { sol, lamports } from "@metaplex-foundation/js";
import { PublicKey } from "@solana/web3.js";
import { NextRequest, NextResponse } from "next/server";
import { findAssociatedTokenPda } from "@metaplex-foundation/mpl-toolbox";
import { publicKey } from "@metaplex-foundation/umi";

export async function GET(request: NextRequest) {
  try {
    const auctionHouse = await metaplex.auctionHouse().findByAddress({ address: new PublicKey(AUCTION_HOUSE_ADDRESS), auctioneerAuthority: metaplex.identity().publicKey });

    const mintAddress = new PublicKey("5feiPuGAbkQbMx46P1UanC7LT2jpD1YMamQbbpkBQcTe");

    const tokenAccount = findAssociatedTokenPda(umi, {
      mint: publicKey(mintAddress),
      owner: publicKey(metaplex.identity().publicKey),
    });

    console.log(new PublicKey(tokenAccount));

    const result = await metaplex.auctionHouse().list({
      auctionHouse,
      seller: metaplex.identity(),
      authority: metaplex.identity(),
      auctioneerAuthority: metaplex.identity(),
      mintAccount: mintAddress,
      price: sol(0.1),
    });

    // const result = await metaplex.auctionHouse().list(
    //   {
    //     auctionHouse,
    //     seller: metaplex.identity(),
    //     authority: metaplex.identity(),
    //     auctioneerAuthority: metaplex.identity(),
    //     mintAccount: mintAddress,
    //     price: sol(0.1),
    //   },
    //   { payer: metaplex.identity(), commitment: "confirmed" }
    // );
    return NextResponse.json({ result });

    // const listings = await metaplex.auctionHouse().findListings({ auctionHouse });
    // return NextResponse.json({ listings });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Error creating transaction" }, { status: 500 });
  }
}

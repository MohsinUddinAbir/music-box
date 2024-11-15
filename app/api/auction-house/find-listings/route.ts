import { AUCTION_HOUSE_ADDRESS } from "@/app/libs/config";
import { umi, metaplex } from "@/app/libs/umi";
import { PublicKey } from "@solana/web3.js";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const auctionHouse = await metaplex.auctionHouse().findByAddress({ address: new PublicKey(AUCTION_HOUSE_ADDRESS), auctioneerAuthority: metaplex.identity().publicKey });
    // Find all listings in an Auction House.
    const listings = await metaplex.auctionHouse().findListings({ auctionHouse });

    console.log(listings);

    return NextResponse.json(listings);
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Error creating transaction" }, { status: 500 });
  }
}

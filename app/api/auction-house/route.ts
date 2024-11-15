import { AUCTION_HOUSE_ADDRESS } from "@/app/libs/config";
import { umi, metaplex } from "@/app/libs/umi";
import { PublicKey } from "@solana/web3.js";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // const auctionHouseClient = metaplex.auctionHouse();

    // const myKeypair = Keypair.generate();
    // const myCustomAuthority = Keypair.generate();
    // const feeAccount = Keypair.generate();
    // const treasuryAccount = Keypair.generate();
    // const feeWithdrawalDestination = Keypair.generate();
    // const treasuryWithdrawalDestination = Keypair.generate();

    // const auctionHouseSettings = {
    //   authority: myCustomAuthority,
    //   treasuryMint: new PublicKey("So11111111111111111111111111111111111111112"),
    //   sellerFeeBasisPoints: 150,
    //   auctionHouseFeeAccount: feeAccount,
    //   auctionHouseTreasury: treasuryAccount,
    //   feeWithdrawalDestination: feeWithdrawalDestination,
    //   treasuryWithdrawalDestination: treasuryWithdrawalDestination,
    //   requireSignOff: true,
    //   canChangeSalePrice: true,
    // };

    // const auctionHouseSettings = await metaplex.auctionHouse().create({
    //   sellerFeeBasisPoints: 500, // 5% fee
    //   authority: metaplex.identity(),
    //   requiresSignOff: true,
    //   canChangeSalePrice: true,
    //   auctioneerAuthority: metaplex.identity().publicKey,
    //   feeWithdrawalDestination: new PublicKey("4Bc9MBNq7N4W5aaKngaMZQmm3hD7Hh3WejCkptkwRf5y"),
    //   treasuryWithdrawalDestinationOwner: new PublicKey("4Bc9MBNq7N4W5aaKngaMZQmm3hD7Hh3WejCkptkwRf5y"),
    // });

    // console.log(auctionHouseSettings);

    const auctionHouse = await metaplex.auctionHouse().findByAddress({ address: new PublicKey(AUCTION_HOUSE_ADDRESS), auctioneerAuthority: metaplex.identity().publicKey });

    return NextResponse.json({ auctionHouse });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Error creating transaction" }, { status: 500 });
  }
}

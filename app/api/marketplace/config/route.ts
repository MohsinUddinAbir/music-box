import { AUCTION_HOUSE_ID, COLLECTION_CREATION_FEE, ENCRYPT_SECRET_KEY, FEE_DESTINATION_ADDRESS, SELLER_FEE_PERCENT } from "@/app/libs/config";
import prisma from "@/app/libs/prisma";
import bs58 from "bs58";
import { umi } from "@/app/libs/umi";
import { AES, enc } from "crypto-js";
import { generateSigner } from "@metaplex-foundation/umi";
import { NextRequest, NextResponse } from "next/server";
import { MarketplaceConfig } from "@/types/base-types";

export async function GET(request: NextRequest) {
  try {
    let auctionHouse = await prisma.auctionHouse.findUnique({
      where: {
        id: AUCTION_HOUSE_ID,
      },
    });

    if (!auctionHouse) {
      const auctionHouseTreasury = generateSigner(umi);
      const auctionHouseFeeAccount = generateSigner(umi);
      const auctionHouseTreasuryPK = AES.encrypt(bs58.encode(auctionHouseTreasury.secretKey), ENCRYPT_SECRET_KEY).toString();
      const auctionHouseFeeAccountPK = AES.encrypt(bs58.encode(auctionHouseFeeAccount.secretKey), ENCRYPT_SECRET_KEY).toString();

      auctionHouse = await prisma.auctionHouse.create({
        data: {
          id: AUCTION_HOUSE_ID,
          sellerFeePercent: SELLER_FEE_PERCENT,
          treasuryPK: auctionHouseTreasuryPK,
          treasuryAddress: auctionHouseTreasury.publicKey,
          feeAccountPK: auctionHouseFeeAccountPK,
          feeAccountAddress: auctionHouseFeeAccount.publicKey,
          feeDestinationAddress: FEE_DESTINATION_ADDRESS,
        },
      });
    }

    return NextResponse.json({
      treasuryAddress: auctionHouse.treasuryAddress,
      sellerFeePercent: auctionHouse.sellerFeePercent,
      feeDestinationAddress: auctionHouse.feeDestinationAddress,
      collectionCreationFee: COLLECTION_CREATION_FEE,
    } as MarketplaceConfig);
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

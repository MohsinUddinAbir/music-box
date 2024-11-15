import bs58 from "bs58";
import { umi } from "@/app/libs/umi";
import { NextRequest, NextResponse } from "next/server";
import { NftData } from "@/types/nft-types";
import { publicKey, transactionBuilder, sol } from "@metaplex-foundation/umi";
import { getAssetWithProof, transfer } from "@metaplex-foundation/mpl-bubblegum";
import { addMemo, transferSol } from "@metaplex-foundation/mpl-toolbox";
import { transferV1 } from "@metaplex-foundation/mpl-token-metadata";
import { prepareNftData } from "@/app/libs/nftHelper";

const handleTransferNft = async (nft: NftData, toPublicKey: string, ref: string, feeAmount?: number, feeToPublicKey?: string) => {
  try {
    const destination = publicKey(toPublicKey);

    let builder = transactionBuilder();

    const assetId = publicKey(nft.mint);
    if (nft.isCompressed) {
      const assetWithProof = await getAssetWithProof(umi, assetId);
      const builder1 = transfer(umi, {
        ...assetWithProof,
        leafOwner: umi.identity,
        newLeafOwner: destination,
      });
      builder = builder.add(builder1);
    } else {
      const builder1 = transferV1(umi, {
        mint: assetId,
        authority: umi.identity,
        tokenOwner: umi.identity.publicKey,
        destinationOwner: destination,
        tokenStandard: nft.tokenStandard,
      });
      builder = builder.add(builder1);
    }

    if (feeAmount && feeAmount > 0 && feeToPublicKey) {
      const feeDestination = publicKey(feeToPublicKey);
      const builder2 = transferSol(umi, {
        destination: feeDestination,
        amount: sol(feeAmount),
      });
      builder = builder.add(builder2);
    }

    const builder3 = addMemo(umi, {
      memo: ref,
    });
    builder = builder.add(builder3);

    const transaction = builder.build(umi);
    const serializedTransaction = umi.transactions.serialize(transaction);
    const base58Transaction = bs58.encode(serializedTransaction);

    return base58Transaction;
  } catch (err) {
    console.log(err);
    return null;
  }
};

export async function POST(request: NextRequest) {
  try {
    const { mint } = await request.json();

    const assetId = publicKey(mint);
    const asset = await umi.rpc.getAsset(assetId);
    const nft = prepareNftData(asset);

    const base58Transaction = await handleTransferNft(nft, "", "");

    return NextResponse.json({ transaction: base58Transaction });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Error creating transaction" }, { status: 500 });
  }
}

import bs58 from "bs58";
import { umi } from "@/app/libs/umi";
import connection from "@/app/libs/connection";
import { NextRequest, NextResponse } from "next/server";
import { NftData } from "@/types/nft-types";
import { publicKey, transactionBuilder, sol } from "@metaplex-foundation/umi";
import { getAssetWithProof, transfer } from "@metaplex-foundation/mpl-bubblegum";
import { addMemo, transferSol } from "@metaplex-foundation/mpl-toolbox";
import { transferV1 } from "@metaplex-foundation/mpl-token-metadata";
import { Transaction, SystemProgram, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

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

    const transaction = await builder.buildAndSign(umi);

    const serializedTransaction = umi.transactions.serialize(transaction);
    const base58Transaction = bs58.encode(serializedTransaction);

    const result = await builder.sendAndConfirm(umi);
    const signature = bs58.encode(result.signature);
    return signature;
  } catch (err) {
    console.log(err);
    return null;
  }
};

export async function POST(request: NextRequest) {
  try {
    const { publicKey } = await request.json();

    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();

    // Create a transaction
    const transaction = new Transaction({ feePayer: new PublicKey(publicKey), blockhash, lastValidBlockHeight }).add(
      SystemProgram.transfer({
        fromPubkey: new PublicKey(publicKey),
        toPubkey: new PublicKey("BS8GMUau2trACb5uCNKVpCZiZDoKYBHu5kJj6bNjtQ7h"),
        lamports: 0.1 * LAMPORTS_PER_SOL, // amount in lamports (smallest unit)
      })
    );

    const serializedTransaction = transaction.serialize({ requireAllSignatures: false });
    const base58Transaction = bs58.encode(serializedTransaction);

    return NextResponse.json({ transaction: base58Transaction });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Error creating transaction" }, { status: 500 });
  }
}

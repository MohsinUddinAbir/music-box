import nacl from "tweetnacl";
import bs58 from "bs58";
import connection from "@/app/libs/connection";
import { NextRequest, NextResponse } from "next/server";
import { Transaction, SystemProgram, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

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

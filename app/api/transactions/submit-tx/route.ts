import nacl from "tweetnacl";
import bs58 from "bs58";
import connection from "@/app/libs/connection";
import { NextRequest, NextResponse } from "next/server";
import { PublicKey, Transaction } from "@solana/web3.js";

export async function POST(request: NextRequest) {
  try {
    const { transaction: signedTransactionBase58 } = await request.json();

    // Decode the signed transaction
    const signedTransactionBuffer = bs58.decode(signedTransactionBase58);
    const signedTransaction = Transaction.from(signedTransactionBuffer);

    // Send and confirm the transaction
    const signature = await connection.sendRawTransaction(signedTransaction.serialize());
    const lastBlock = await connection.getLatestBlockhash("finalized");
    await connection.confirmTransaction({ signature, blockhash: lastBlock.blockhash, lastValidBlockHeight: lastBlock.lastValidBlockHeight }, "finalized");

    console.log(signature);

    return NextResponse.json({ success: true, signature });
  } catch (error) {
    console.error("Error submitting transaction:", error);
    return NextResponse.json({ error: "Error submitting transaction" }, { status: 500 });
  }
}

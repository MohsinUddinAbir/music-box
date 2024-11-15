import bs58 from "bs58";
import { umi } from "@/app/libs/umi";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { transaction: signedTransaction } = await request.json();

    // Decode the signed transaction
    const signedTransactionBuffer = bs58.decode(signedTransaction);
    const transaction = umi.transactions.deserialize(signedTransactionBuffer);
    const signature = await umi.rpc.sendTransaction(transaction);
    const confirmResult = await umi.rpc.confirmTransaction(signature, {
      strategy: { type: "blockhash", ...(await umi.rpc.getLatestBlockhash()) },
    });

    const tx = bs58.encode(signature);
    console.log(tx);
    return NextResponse.json({ signature: tx });
  } catch (error) {
    console.error("Error submitting transaction:", error);
    return NextResponse.json({ error: "Error submitting transaction" }, { status: 500 });
  }
}

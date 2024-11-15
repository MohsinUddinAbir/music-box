import { NextRequest, NextResponse } from "next/server";
import { getTokenConversation } from "@/app/libs/conversation";

export async function GET(request: NextRequest) {
  try {
    const amount = request.nextUrl.searchParams.get("amount") as string;
    const symbol = request.nextUrl.searchParams.get("symbol") as string;
    const convert = request.nextUrl.searchParams.get("convert") as string;

    const ptokens = {
      SOL: "So11111111111111111111111111111111111111112",
      USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    };

    const fromMint = ptokens[symbol];
    const toMint = ptokens[convert];
    const cAmount = parseFloat(amount);

    if (!fromMint || !toMint || !cAmount || cAmount < 0) {
      return NextResponse.json({ message: "Invalid request data!" }, { status: 400 });
    }

    const price = await getTokenConversation(fromMint, toMint, cAmount);
    if (!price) {
      return NextResponse.json({ message: "Error loading price. Please try diffrent token!" }, { status: 400 });
    }
    return NextResponse.json(price);
  } catch (err) {
    return NextResponse.json({ message: "Error loading price. Please try diffrent token!" }, { status: 400 });
  }
}

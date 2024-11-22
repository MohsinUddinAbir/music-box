import prisma from "@/app/libs/prisma";
import { getAuthUser } from "@/app/libs/authVerify";
import { NextRequest, NextResponse } from "next/server";
import { prepareCollectionData, validateAccount } from "@/app/libs/nftHelper";
import { umi } from "@/app/libs/umi";
import { publicKey } from "@metaplex-foundation/umi";

type UpdateFields = {
  id: string;
};

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }
    const { id } = (await request.json()) as UpdateFields;
    const isValid = validateAccount(id);
    if (!isValid) {
      return NextResponse.json({ message: "Invalid data!" }, { status: 422 });
    }
    const mint = publicKey(id);
    const asset = await umi.rpc.getAsset(mint);
    if (!asset) return NextResponse.json({ message: "Error getting nft details!" }, { status: 500 });
    const collection = prepareCollectionData(asset);

    const coll = await prisma.userCollection.findUnique({
      where: {
        id,
      },
    });
    if (!coll) {
      await prisma.userCollection.create({
        data: {
          id: id,
          name: collection.name,
          desc: collection.description,
          image: collection.image,
          userId: auth.id,
        },
      });
    }
    return NextResponse.json({ collection, message: "Update success!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

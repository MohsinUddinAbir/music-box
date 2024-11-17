import prisma from "@/app/libs/prisma";
import { getAuthUser } from "@/app/libs/authVerify";
import { NextRequest, NextResponse } from "next/server";
import { validateAccount } from "@/app/libs/nftHelper";

type UpdateFields = {
  merkleTree: string;
};

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const { merkleTree } = (await request.json()) as UpdateFields;

    const isValid = validateAccount(merkleTree);
    if (!isValid) {
      return NextResponse.json({ message: "Invalid data!" }, { status: 422 });
    }

    const user = await prisma.user.update({
      where: {
        id: auth.id,
      },
      data: {
        merkleTree,
      },
      include: {
        twitter: true,
        discord: true,
      },
    });

    return NextResponse.json({ user: user, message: "Update success!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

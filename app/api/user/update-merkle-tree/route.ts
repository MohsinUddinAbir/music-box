import prisma from "@/app/libs/prisma";
import { getAuthUser } from "@/app/libs/authVerify";
import { NextRequest, NextResponse } from "next/server";
import { validateAccount } from "@/app/libs/nftHelper";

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

    const user = await prisma.user.update({
      where: {
        id: auth.id,
      },
      data: {
        merkleTree: id,
      },
      include: {
        twitter: true,
        discord: true,
      },
    });

    return NextResponse.json({ user: user, message: "Merkle Tree created successfully!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

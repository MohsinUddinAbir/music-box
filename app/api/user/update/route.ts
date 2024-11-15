import prisma from "@/app/libs/prisma";
import { getAuthUser } from "@/app/libs/authVerify";
import { deleteFile, uploadFile } from "@/app/libs/fileUploader";
import { NextRequest, NextResponse } from "next/server";

type UpdateFields = {
  name: string;
  bio: string;
  banner: string;
  avatar: string;
};

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized!" }, { status: 401 });
    }

    const formData = await request.formData();
    const name = formData.get("name") as string;
    const bio = formData.get("bio") as string;
    const avatar = formData.get("avatar") as File;
    const banner = formData.get("banner") as File;

    const data = {} as UpdateFields;

    if (name) {
      data.name = name;
    }

    if (bio) {
      data.bio = bio;
    }

    if (banner) {
      const result = await uploadFile(banner, "banners");
      if (result.status === 200) {
        data.banner = result.fileUrl;
        if (auth.banner) {
          deleteFile(auth.banner);
        }
      } else {
        return NextResponse.json({ message: result.message }, { status: result.status });
      }
    }

    if (avatar) {
      const result = await uploadFile(avatar, "avatars");
      if (result.status === 200) {
        data.avatar = result.fileUrl;
        if (auth.avatar) {
          deleteFile(auth.avatar);
        }
      } else {
        return NextResponse.json({ message: result.message }, { status: result.status });
      }
    }

    const user = await prisma.user.update({
      where: {
        id: auth.id,
      },
      data: data,
      include: {
        twitter: true,
        discord: true,
      },
    });

    // if (!user.avatar)
    //   user.avatar = `https://ui-avatars.com/api/?name=${user.name}&background=random`

    return NextResponse.json({ user: user, message: "Update success!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

import prisma from "@/app/libs/prisma";
import { getToken } from "next-auth/jwt";
import { EUserRoles } from "@prisma/client";
import { NextRequest } from "next/server";

const secret = process.env.NEXTAUTH_SECRET;

export const getAuthUser = async (req: NextRequest) => {
  const token = await getToken({ req, secret });
  if (!token || !token.sub) {
    return null;
  }

  const auth = await prisma.user.findUnique({
    where: { wallet: token.sub },
  });
  return auth;
};

export const validateAndGetAdmin = async (req: NextRequest) => {
  const auth = await getAuthUser(req);
  if (!auth) return null;
  if (auth.role !== EUserRoles.ADMIN) {
    return null;
  }
  return auth;
};

export const validateAndGetUser = async (req: NextRequest) => {
  const auth = await getAuthUser(req);
  if (!auth) return null;
  if (auth.role !== EUserRoles.USER) {
    return null;
  }
  return auth;
};

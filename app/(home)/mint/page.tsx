import { MarketplaceConfig } from "@/types/base-types";
import MintNft from "../components/Mint";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { IUser } from "@prisma/client";

const getConfig = async (): Promise<MarketplaceConfig | null> => {
  try {
    const response = await fetch(`${process.env.NEXT_BASE_URL}/api/marketplace/config`, {
      cache: "no-cache",
    });
    if (!response.ok) {
      throw new Error("Something went wrong!");
    }
    const config = await response.json();
    return config;
  } catch (error) {
    return null;
  }
};

const getUser = async (): Promise<IUser | null> => {
  try {
    const cookieStore = await cookies();
    const response = await fetch(`${process.env.NEXT_BASE_URL}/api/user`, {
      cache: "no-cache",
      headers: { Cookie: cookieStore.toString() },
    });
    if (!response.ok) {
      throw new Error("Something went wrong!");
    }
    const user = await response.json();
    return user;
  } catch (error) {
    return null;
  }
};

export default async function MintPage() {
  const config = await getConfig();
  const user = await getUser();

  if (!user) redirect("/");

  return <>{config && <MintNft config={config} user={user} />}</>;
}

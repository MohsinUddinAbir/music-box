import { IUser } from "@prisma/client";
import Profile from "../../components/Profile";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { MarketplaceConfig } from "@/types/base-types";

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

const getUser = async (wa: string): Promise<IUser | null> => {
  try {
    const cookieStore = await cookies();
    const response = await fetch(`${process.env.NEXT_BASE_URL}/api/u/${wa}`, {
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

type Context = {
  params: Promise<{
    wa: string;
  }>;
};

export default async function ProfilePage({ params }: Context) {
  const { wa } = await params;
  const config = await getConfig();
  const user = await getUser(wa);

  if (!user) notFound();

  return <>{config && <Profile config={config} user={user} />}</>;
}

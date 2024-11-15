import { IUser } from "@prisma/client";
import Profile from "../../components/Profile";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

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
  const user = await getUser(wa);

  if (!user) notFound();

  return <Profile user={user} />;
}

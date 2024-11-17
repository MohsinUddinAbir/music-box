import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { NftData } from "@/types/nft-types";
import ItemDetails from "../../components/Item/ItemDetails";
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

const getItem = async (id: string): Promise<NftData | null> => {
  try {
    const cookieStore = await cookies();
    const response = await fetch(`${process.env.NEXT_BASE_URL}/api/items/${id}`, {
      cache: "no-cache",
      headers: { Cookie: cookieStore.toString() },
    });
    if (!response.ok) {
      throw new Error("Something went wrong!");
    }
    const item = await response.json();
    return item;
  } catch (error) {
    return null;
  }
};

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ItemPage({ params }: Context) {
  const { id } = await params;
  const config = await getConfig();
  const nft = await getItem(id);

  if (!nft) notFound();

  return <>{config && <ItemDetails config={config} nft={nft} />}</>;
}

import { MarketplaceConfig } from "@/types/base-types";
import MintNft from "../components/Mint";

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

export default async function MintPage() {
  const config = await getConfig();

  return <>{config && <MintNft config={config} />}</>;
}

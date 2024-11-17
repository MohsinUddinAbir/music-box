import { MarketplaceConfig } from "@/types/base-types";
import DisplayImage from "../components/Common/DisplayImage";
import DiscoverItems from "./components/Item/DiscoverItems";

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

export default async function HomePage() {
  const config = await getConfig();

  return (
    <>
      <div className="relative mb-8 h-80">
        <div className="relative top-0 w-full h-full">
          <DisplayImage className="object-cover" src={"/images/banner.png"} alt="Avatar" fill />
        </div>
        <div className="absolute top-0 w-full h-full bg-gray-900/70">
          <div className="max-w-screen-xl h-full mx-auto relative flex items-center justify-center px-4 py-4">
            <div className="relative">
              <div className="w-full text-center">
                <div className="mt-4 text-4xl">Welcome to Solana Music box</div>
                <div className="mt-3 text-lg text-gray-200">Discover amazing music video NFTs await you.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {config && <DiscoverItems config={config} />}
    </>
  );
}

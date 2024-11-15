import DisplayImage from "../components/Common/DisplayImage";
import DiscoverItems from "./components/Item/DiscoverItems";

export default function HomePage() {
  return (
    <div className="mb-10">
      <div className="relative mb-8 h-80">
        <div className="relative top-0 w-full h-full">
          <DisplayImage className="object-cover" src={"/images/mosc_bg_long.png"} alt="Avatar" fill />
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

      <DiscoverItems />
    </div>
  );
}

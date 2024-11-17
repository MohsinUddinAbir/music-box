import { NextRequest, NextResponse } from "next/server";
import prisma from "@/app/libs/prisma";
import { DasApiAsset } from "@metaplex-foundation/digital-asset-standard-api";
import { getAssetBatch, prepareCollectionData, prepareMusicNftData } from "@/app/libs/nftHelper";

export async function GET(request: NextRequest) {
  try {
    let skip = 0;
    let take = 15;
    let search = "";
    let orderBy: {
      [key: string]: "asc" | "desc";
    } = {};

    const pageNo = request.nextUrl.searchParams.get("page") as string;
    const perPage = request.nextUrl.searchParams.get("perpage") as string;
    const keywords = request.nextUrl.searchParams.get("keywords") as string;
    const orderType = request.nextUrl.searchParams.get("ordertype") as string;

    if (perPage && !isNaN(parseInt(perPage))) {
      take = parseInt(perPage);
    }
    if (pageNo && !isNaN(parseInt(pageNo)) && parseInt(pageNo) > 0) {
      skip = (parseInt(pageNo) - 1) * take;
    }
    if (keywords) search = keywords;
    if (orderType) {
      const o = parseInt(orderType);
      switch (o) {
        case 0:
          orderBy.listedAt = "desc";
          break;
        case 1:
          orderBy.price = "desc";
          break;
        case 2:
          orderBy.price = "asc";
          break;
      }
    }

    const totalItems = await prisma.listing.count({
      where: {
        status: { in: ["LISTED", "SELLING", "WITHDRADING"] },
        OR: [
          {
            name: {
              contains: search,
            },
          },
          {
            collectionName: {
              contains: search,
            },
          },
        ],
      },
    });
    const totalPages = Math.ceil(totalItems / take);

    const listings = await prisma.listing.findMany({
      where: {
        status: { in: ["LISTED", "SELLING", "WITHDRADING"] },
        OR: [
          {
            name: {
              contains: search,
            },
          },
          {
            collectionName: {
              contains: search,
            },
          },
        ],
      },
      orderBy: orderBy,
      skip: skip,
      take: take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            wallet: true,
            avatar: true,
          },
        },
      },
    });

    const listingIds = listings.map((listing) => listing.mint);

    let assets: DasApiAsset[] = [];
    if (listingIds.length > 0) {
      const listdAssets = await getAssetBatch(listingIds);
      if (listdAssets.length > 0) {
        assets = listdAssets;
      }
    }

    const nfts = assets.map((asset) => prepareMusicNftData(asset)).filter((item) => item !== null);
    const collationIds = nfts.map((nft) => nft.collection).filter((item) => item !== undefined);
    const collectionAssets = await getAssetBatch(collationIds);
    const collections = collectionAssets.map((asset) => prepareCollectionData(asset));

    for (let nft of nfts) {
      const listing = listings.find((list) => list.mint === nft.mint);
      nft.listing = listing;

      if (listing) {
        nft.owner = listing.user.wallet;
      }

      const collection = collections.find((coll) => coll.mint === nft.collection);
      if (collection) {
        nft.collectionName = collection.name;
      }
    }

    return NextResponse.json({ items: nfts, totalPages });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}

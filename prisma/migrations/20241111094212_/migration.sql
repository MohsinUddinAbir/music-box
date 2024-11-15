-- CreateTable
CREATE TABLE `AuctionHouse` (
    `id` VARCHAR(191) NOT NULL,
    `treasuryMint` VARCHAR(191) NOT NULL DEFAULT 'So11111111111111111111111111111111111111112',
    `sellerFeePercent` DOUBLE NOT NULL,
    `auctionHouseTreasury` VARCHAR(191) NOT NULL,
    `auctionHouseFeeAccount` VARCHAR(191) NOT NULL,
    `feeWithdrawalDestination` VARCHAR(191) NOT NULL,
    `treasuryWithdrawalDestination` VARCHAR(191) NOT NULL,
    `requireSignOff` BOOLEAN NOT NULL DEFAULT true,
    `canChangeSalePrice` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Listing` (
    `id` VARCHAR(191) NOT NULL,
    `ahId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `mint` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `image` VARCHAR(191) NOT NULL,
    `price` DOUBLE NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `collectionName` VARCHAR(191) NULL,
    `status` ENUM('LISTING', 'LISTED', 'SELLING', 'SOLD', 'WITHDRADING', 'WITHDRAWN') NOT NULL DEFAULT 'LISTING',
    `listingAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `listedAt` DATETIME(3) NULL,
    `sellingAt` DATETIME(3) NULL,
    `soldAt` DATETIME(3) NULL,
    `withdrawingAt` DATETIME(3) NULL,
    `withdrawnAt` DATETIME(3) NULL,
    `listSignature` VARCHAR(191) NULL,
    `soldSignature` VARCHAR(191) NULL,
    `withdrawSignature` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Offer` (
    `id` VARCHAR(191) NOT NULL,
    `listingId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `amount` DOUBLE NOT NULL,
    `status` ENUM('OFFERING', 'OFFERED', 'ACCEPTING', 'ACCEPTED', 'WITHDRADING', 'WITHDRAWN') NOT NULL DEFAULT 'OFFERING',
    `offeringAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `offeredAt` DATETIME(3) NULL,
    `acceptingAt` DATETIME(3) NULL,
    `acceptedAt` DATETIME(3) NULL,
    `withdrawingAt` DATETIME(3) NULL,
    `withdrawnAt` DATETIME(3) NULL,
    `offerSignature` VARCHAR(191) NULL,
    `acceptSignature` VARCHAR(191) NULL,
    `withdrawSignature` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Listing` ADD CONSTRAINT `Listing_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Listing` ADD CONSTRAINT `Listing_ahId_fkey` FOREIGN KEY (`ahId`) REFERENCES `AuctionHouse`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_listingId_fkey` FOREIGN KEY (`listingId`) REFERENCES `Listing`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

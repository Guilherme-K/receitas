-- CreateTable
CREATE TABLE `Recipe` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `ingredients` JSON NOT NULL,
    `instructions` JSON NOT NULL,
    `prepTimeMinutes` INTEGER NOT NULL DEFAULT 0,
    `cookTimeMinutes` INTEGER NOT NULL DEFAULT 0,
    `servings` INTEGER NOT NULL DEFAULT 1,
    `difficulty` VARCHAR(191) NOT NULL DEFAULT 'Easy',
    `cuisine` VARCHAR(191) NULL,
    `caloriesPerServing` INTEGER NULL,
    `tags` JSON NOT NULL,
    `userId` INTEGER NOT NULL,
    `image` VARCHAR(191) NULL,
    `rating` DOUBLE NOT NULL DEFAULT 0,
    `reviewCount` INTEGER NOT NULL DEFAULT 0,
    `mealType` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Recipe` ADD CONSTRAINT `Recipe_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

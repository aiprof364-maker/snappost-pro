ALTER TABLE `auth_tokens` ADD `claimFounding` boolean NOT NULL DEFAULT false;--> statement-breakpoint
CREATE TABLE `founding_offer` (
	`id` int NOT NULL,
	`claimed` int NOT NULL DEFAULT 0,
	CONSTRAINT `founding_offer_id` PRIMARY KEY(`id`)
);--> statement-breakpoint
INSERT INTO `founding_offer` (`id`, `claimed`) VALUES (1, 0);--> statement-breakpoint
CREATE TABLE `founding_claims` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`countsTowardCap` boolean NOT NULL DEFAULT true,
	`spotNumber` int,
	`claimedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`expiresAt` timestamp NOT NULL,
	`reviewNote` text,
	`createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `founding_claims_id` PRIMARY KEY(`id`),
	CONSTRAINT `founding_claims_user_uq` UNIQUE(`userId`),
	CONSTRAINT `founding_claims_spot_uq` UNIQUE(`spotNumber`)
);

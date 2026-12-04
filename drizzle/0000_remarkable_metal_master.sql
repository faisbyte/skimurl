CREATE TABLE `skimurl_click` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`linkId` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`referrer` text(255),
	`country` text(2),
	`device` text(16),
	`browser` text(32),
	FOREIGN KEY (`linkId`) REFERENCES `skimurl_link`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `click_link_created_idx` ON `skimurl_click` (`linkId`,`createdAt`);--> statement-breakpoint
CREATE TABLE `skimurl_link` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text(32) NOT NULL,
	`url` text(2048) NOT NULL,
	`userId` text(255) NOT NULL,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `skimurl_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skimurl_link_slug_unique` ON `skimurl_link` (`slug`);--> statement-breakpoint
CREATE INDEX `link_user_idx` ON `skimurl_link` (`userId`);--> statement-breakpoint
CREATE TABLE `skimurl_user` (
	`id` text(255) PRIMARY KEY NOT NULL,
	`username` text(32) NOT NULL,
	`passwordHash` text NOT NULL,
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skimurl_user_username_unique` ON `skimurl_user` (`username`);
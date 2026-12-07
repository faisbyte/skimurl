PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_skimurl_link` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text(32) NOT NULL,
	`url` text(2048) NOT NULL,
	`userId` text(255),
	`claimToken` text(64),
	`createdAt` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `skimurl_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_skimurl_link`("id", "slug", "url", "userId", "claimToken", "createdAt") SELECT "id", "slug", "url", "userId", NULL, "createdAt" FROM `skimurl_link`;--> statement-breakpoint
DROP TABLE `skimurl_link`;--> statement-breakpoint
ALTER TABLE `__new_skimurl_link` RENAME TO `skimurl_link`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `skimurl_link_slug_unique` ON `skimurl_link` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `skimurl_link_claimToken_unique` ON `skimurl_link` (`claimToken`);--> statement-breakpoint
CREATE INDEX `link_user_idx` ON `skimurl_link` (`userId`);
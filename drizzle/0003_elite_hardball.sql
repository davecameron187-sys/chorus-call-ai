CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`operatorId` int NOT NULL,
	`actionType` varchar(50) NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`resourceType` varchar(50),
	`resourceId` int,
	`severity` enum('info','warning','critical') NOT NULL DEFAULT 'info',
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('view-only','editor','admin') NOT NULL DEFAULT 'view-only';--> statement-breakpoint
ALTER TABLE `users` ADD `operatorType` varchar(50);
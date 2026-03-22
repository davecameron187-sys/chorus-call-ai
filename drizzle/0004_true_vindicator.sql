CREATE TABLE `operatorMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`date` timestamp NOT NULL DEFAULT (now()),
	`recordingsProcessed` int NOT NULL DEFAULT 0,
	`totalProcessingTime` int NOT NULL DEFAULT 0,
	`averageProcessingTime` decimal(10,2) NOT NULL DEFAULT '0',
	`successRate` decimal(5,2) NOT NULL DEFAULT '100',
	`failedRecordings` int NOT NULL DEFAULT 0,
	`averageFileSize` decimal(15,2) NOT NULL DEFAULT '0',
	`uploadCount` int NOT NULL DEFAULT 0,
	`downloadCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `operatorMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scheduledReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`adminUserId` int NOT NULL,
	`reportType` varchar(50) NOT NULL,
	`frequency` varchar(20) NOT NULL,
	`recipientEmails` text NOT NULL,
	`lastSentAt` timestamp,
	`nextSendAt` timestamp NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduledReports_id` PRIMARY KEY(`id`)
);

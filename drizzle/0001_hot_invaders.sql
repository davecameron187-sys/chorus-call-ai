CREATE TABLE `engagementHeatmaps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recordingId` int NOT NULL,
	`speakers` json,
	`speakingTimeline` json,
	`silencePeriods` json,
	`interruptionPatterns` json,
	`engagementScore` decimal(3,2),
	`peakEngagementTime` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `engagementHeatmaps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inclusivityMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recordingId` int NOT NULL,
	`totalSpeakers` int NOT NULL,
	`speakingTimeDistribution` json,
	`voiceEquityScore` decimal(3,2) NOT NULL,
	`interruptionRates` json,
	`dominantSpeakers` json,
	`quietParticipants` json,
	`inclusivityScore` decimal(3,2) NOT NULL,
	`recommendations` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inclusivityMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recordings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileKey` varchar(255) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileSizeBytes` int NOT NULL,
	`fileFormat` varchar(50) NOT NULL,
	`duration` decimal(10,2),
	`uploadedAt` timestamp NOT NULL DEFAULT (now()),
	`processingStatus` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`processingError` text,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `recordings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sentimentAnalysis` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recordingId` int NOT NULL,
	`overallSentiment` varchar(20) NOT NULL,
	`overallScore` decimal(3,2) NOT NULL,
	`speakerSentiments` json,
	`sentimentTrends` json,
	`emotionalIntensity` decimal(3,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sentimentAnalysis_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recordingId` int NOT NULL,
	`fullText` text NOT NULL,
	`language` varchar(10) NOT NULL,
	`confidence` decimal(3,2),
	`segments` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transcriptions_id` PRIMARY KEY(`id`)
);

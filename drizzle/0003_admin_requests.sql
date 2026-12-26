CREATE TABLE `admin_login_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ip` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX `admin_login_attempts_ip_idx` ON `admin_login_attempts` (`ip`,`created_at`);--> statement-breakpoint
ALTER TABLE `service_requests` ADD `notes` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `service_requests` ADD `updated_at` text;
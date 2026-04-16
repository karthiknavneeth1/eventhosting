-- ============================================================================
-- KRIVVAS '26 - Create UserGroups Tables
-- ============================================================================
-- This script creates the UserGroups table and UserGroupMembers junction table
-- for managing user groups and bulk email functionality
-- ============================================================================

-- 1. Create UserGroups Table
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `UserGroups` (
  `id` CHAR(36) BINARY NOT NULL,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT NULL,
  `isActive` TINYINT(1) DEFAULT 1,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_usergroups_name` (`name`),
  KEY `idx_usergroups_active` (`isActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 2. Create UserGroupMembers Junction Table (Many-to-Many)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `UserGroupMembers` (
  `userId` CHAR(36) BINARY NOT NULL,
  `groupId` CHAR(36) BINARY NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  PRIMARY KEY (`userId`, `groupId`),
  KEY `idx_ugm_user` (`userId`),
  KEY `idx_ugm_group` (`groupId`),
  CONSTRAINT `fk_ugm_user` 
    FOREIGN KEY (`userId`) 
    REFERENCES `Users` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ugm_group` 
    FOREIGN KEY (`groupId`) 
    REFERENCES `UserGroups` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 3. Insert Sample User Groups (Optional - Remove if not needed)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `UserGroups` (`id`, `name`, `description`, `isActive`, `createdAt`, `updatedAt`) 
VALUES
  (UUID(), 'All Students', 'All registered students', 1, NOW(), NOW()),
  (UUID(), 'Event Participants', 'Users who have registered for at least one event', 1, NOW(), NOW()),
  (UUID(), 'VIP Members', 'Special VIP members', 1, NOW(), NOW());


-- ============================================================================
-- Verification Queries (Run these to confirm tables were created)
-- ============================================================================

-- Check UserGroups table structure
DESCRIBE `UserGroups`;

-- Check UserGroupMembers table structure
DESCRIBE `UserGroupMembers`;

-- Count records in UserGroups
SELECT COUNT(*) as total_groups FROM `UserGroups`;

-- Count records in UserGroupMembers
SELECT COUNT(*) as total_members FROM `UserGroupMembers`;

-- ============================================================================
-- End of Script
-- ============================================================================

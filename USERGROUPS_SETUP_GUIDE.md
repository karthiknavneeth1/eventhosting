# UserGroups Tables - Setup Guide

## Issue
Database error: `Table 'mwltmpwdyj_krivvas.UserGroups' doesn't exist`

## Solution
You need to create two tables for the User Groups functionality:
1. **UserGroups** - Main table for storing user groups
2. **UserGroupMembers** - Junction table for many-to-many relationship between Users and UserGroups

---

## Method 1: Direct SQL Execution (Fastest)

### Step 1: Access your database
- Via cPanel → phpMyAdmin
- Or via MySQL command line
- Or via any MySQL client (HeidiSQL, MySQL Workbench, etc.)

### Step 2: Run the SQL script
Execute the SQL commands from the file: `CREATE_USERGROUPS_TABLES.sql`

**Quick Copy-Paste SQL:**
```sql
-- Create UserGroups Table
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

-- Create UserGroupMembers Junction Table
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
```

### Step 3: Verify the tables were created
```sql
DESCRIBE `UserGroups`;
DESCRIBE `UserGroupMembers`;
```

---

## Method 2: Using Sequelize Migration (Recommended for Version Control)

### Step 1: Navigate to your server directory
```bash
cd server
```

### Step 2: Run the migration
```bash
npx sequelize-cli db:migrate
```

This will execute the migration file: `server/migrations/20260217000000-create-usergroups.js`

### Step 3: Verify migration status
```bash
npx sequelize-cli db:migrate:status
```

---

## Method 3: Using Node.js Script (Alternative)

### Step 1: Create a quick setup script
Create `server/create-usergroups-table.js`:
```javascript
const { sequelize } = require('./config/db');
const UserGroup = require('./models/UserGroup');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Create UserGroups table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS UserGroups (
        id CHAR(36) BINARY NOT NULL,
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NULL,
        isActive TINYINT(1) DEFAULT 1,
        createdAt DATETIME NOT NULL,
        updatedAt DATETIME NOT NULL,
        PRIMARY KEY (id),
        KEY idx_usergroups_name (name),
        KEY idx_usergroups_active (isActive)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    
    // Create UserGroupMembers table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS UserGroupMembers (
        userId CHAR(36) BINARY NOT NULL,
        groupId CHAR(36) BINARY NOT NULL,
        createdAt DATETIME NOT NULL,
        updatedAt DATETIME NOT NULL,
        PRIMARY KEY (userId, groupId),
        KEY idx_ugm_user (userId),
        KEY idx_ugm_group (groupId),
        CONSTRAINT fk_ugm_user 
          FOREIGN KEY (userId) 
          REFERENCES Users (id) 
          ON DELETE CASCADE 
          ON UPDATE CASCADE,
        CONSTRAINT fk_ugm_group 
          FOREIGN KEY (groupId) 
          REFERENCES UserGroups (id) 
          ON DELETE CASCADE 
          ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    
    console.log('✅ UserGroups tables created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    process.exit(1);
  }
})();
```

### Step 2: Run the script
```bash
node server/create-usergroups-table.js
```

---

## Table Structure Reference

### UserGroups Table
| Column      | Type          | Description                           |
|-------------|---------------|---------------------------------------|
| id          | UUID (CHAR36) | Primary key, auto-generated UUID      |
| name        | VARCHAR(255)  | Group name (unique)                   |
| description | TEXT          | Optional description of the group     |
| isActive    | BOOLEAN       | Whether the group is active (default: true) |
| createdAt   | DATETIME      | Timestamp when created                |
| updatedAt   | DATETIME      | Timestamp when last updated           |

### UserGroupMembers Table (Junction)
| Column    | Type          | Description                           |
|-----------|---------------|---------------------------------------|
| userId    | UUID (CHAR36) | Foreign key to Users table            |
| groupId   | UUID (CHAR36) | Foreign key to UserGroups table       |
| createdAt | DATETIME      | Timestamp when user added to group    |
| updatedAt | DATETIME      | Timestamp when last updated           |

**Primary Key:** Composite key of (userId, groupId)

---

## Verification Steps

After creating the tables, verify everything is working:

1. **Check tables exist:**
   ```sql
   SHOW TABLES LIKE '%Group%';
   ```

2. **Check table structure:**
   ```sql
   DESCRIBE UserGroups;
   DESCRIBE UserGroupMembers;
   ```

3. **Test the API endpoint:**
   - Restart your Node.js server
   - Try accessing the groups endpoint again
   - The error should be resolved

---

## Troubleshooting

### Error: Table already exists
If you get this error, the table might already exist. Run:
```sql
DROP TABLE IF EXISTS UserGroupMembers;
DROP TABLE IF EXISTS UserGroups;
```
Then re-run the CREATE TABLE commands.

### Error: Foreign key constraint fails
Make sure the `Users` table exists before creating `UserGroupMembers`. Check:
```sql
SHOW TABLES LIKE 'Users';
```

### Error: Access denied
Make sure your database user has CREATE TABLE privileges:
```sql
GRANT CREATE, ALTER, DROP, INDEX ON database_name.* TO 'your_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## Next Steps

After creating the tables:
1. Restart your Node.js backend server
2. Test the bulk email / user groups functionality
3. The error should be resolved

---

**Date:** February 17, 2026  
**Issue:** Missing UserGroups and UserGroupMembers tables  
**Status:** Fixed ✅

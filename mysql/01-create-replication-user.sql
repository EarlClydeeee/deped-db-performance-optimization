-- Run on EVERY laptop, before joining. Same password everywhere (share it privately, not in git).
-- sql_log_bin=0 keeps this out of the binary log so GTIDs stay identical across laptops.
SET sql_log_bin = 0;
CREATE USER IF NOT EXISTS 'repl'@'%' IDENTIFIED BY 'CHANGE_ME';
GRANT REPLICATION SLAVE, CONNECTION_ADMIN, BACKUP_ADMIN, GROUP_REPLICATION_STREAM ON *.* TO 'repl'@'%';
SET sql_log_bin = 1;
CHANGE REPLICATION SOURCE TO SOURCE_USER = 'repl', SOURCE_PASSWORD = 'CHANGE_ME'
  FOR CHANNEL 'group_replication_recovery';

-- Laptop 1 ONLY, ONCE. Never run this on the others or after the group exists.
SET GLOBAL group_replication_bootstrap_group = ON;
START GROUP_REPLICATION;
SET GLOBAL group_replication_bootstrap_group = OFF;
SELECT member_host, member_state, member_role FROM performance_schema.replication_group_members;

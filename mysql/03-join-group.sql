-- Laptops 2-4, with an EMPTY MySQL (no schools/enrollments loaded locally).
-- Data arrives by clone from the group; the laptop restarts itself once during the join.
START GROUP_REPLICATION;
SELECT member_host, member_state, member_role FROM performance_schema.replication_group_members;

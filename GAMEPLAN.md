# Distributed database project gameplan

## Overview

We're building an app on the DepEd schools dataset, with a MySQL database on all 4 laptops. A new entry on one laptop syncs to the other three. Then we load millions of rows until queries are slow, add indexes, and document the before and after. Setup details and scripts live in the [repo](https://github.com/EarlClydeeee/deped-db-performance-optimization).

## Roles

| Role | Owns |
| --- | --- |
| Project lead / DB admin | Schema, replication setup |
| Network and QA lead | Tailscale, firewall, sync testing, demo |
| Full-stack developer | The app |
| Data and performance lead | Generated data, benchmarks, indexing |

## Who waits for whom

Arrows show what has to finish first. Start your task as soon as the tasks before it are done.

```mermaid
flowchart TD
    subgraph Lead["Project lead / DB admin"]
        L1["Finalize schema + enrollment table"]
        L2["Write Group Replication config"]
        L3["Turn on replication on all 4 laptops"]
        L4["Write the report (everyone helps)"]
    end
    subgraph Net["Network and QA lead"]
        N1["Install MySQL + Tailscale (all 4)"]
        N2["Open remote access + firewall, test"]
        N3["Run sync tests + offline catch-up"]
        N4["Rehearse the demo twice"]
    end
    subgraph Dev["Full-stack developer"]
        F1["Build app skeleton on local MySQL"]
        F2["Add, search and list screens"]
        F3["Test app with live sync"]
    end
    subgraph Data["Data and performance lead"]
        P1["Write data generator"]
        P2["Import CSV + load enrollment rows"]
        P3["Baseline timings (no indexes)"]
        P4["Add indexes and re-measure"]
    end

    L1 --> L2 & F1 & P1
    N1 --> N2
    F1 --> F2
    P1 --> P2
    L2 & N2 & P2 --> L3
    P2 --> P3
    L3 --> N3 & P4
    P3 --> P4
    N3 & F2 --> F3
    F3 & P4 --> N4 & L4

    style L1 stroke-width:3px
    style L3 stroke-width:3px
```

The two bold tasks (schema and replication) block the most work, so finish them first.

## Tasks

**Everyone (on your own laptop)**

- [ ] Install Tailscale, join the team network, and share your `100.x.x.x` address
- [ ] Install MySQL 8.4 (the same version as everyone else)
- [ ] Clone the repo
- [ ] Apply the MySQL config from the repo, with your own server number and address
- [ ] Allow MySQL through your firewall
- [ ] Create the replication user (script in the repo)
- [ ] Join the group once laptop 1 has started it
- [ ] Check that a test entry from another laptop shows up on yours
- [ ] Run the app locally
- [ ] Help write the report and join the demo rehearsals

**Project lead / DB admin**

- [ ] Finalize the schema and add the enrollments table (start now)
- [ ] Write the Group Replication config (after the schema)
- [ ] Turn on replication on all 4 laptops (after remote access works and the data is loaded)
- [ ] Put the report together (after sync tests and indexing)

**Network and QA lead**

- [ ] Write the setup guide for MySQL and Tailscale, and help everyone finish it (start now)
- [ ] Confirm every laptop can connect to the other three
- [ ] Run sync tests, including offline catch-up (after replication is on)
- [ ] Rehearse the demo twice (after live-sync testing and indexing)

**Full-stack developer**

- [ ] Build the app skeleton on local MySQL (after the schema)
- [ ] Build the add, search and list screens
- [ ] Test the app with live sync (after sync tests pass)

**Data and performance lead**

- [ ] Write the data generator (after the schema)
- [ ] Load the schools and generated enrollment rows on laptop 1
- [ ] Benchmark the slow queries with no indexes
- [ ] Add indexes and benchmark again (after replication is on)

## Steps

1. Install Tailscale and MySQL 8.4 on all 4 laptops.
2. Configure MySQL for Group Replication (the config is in the repo).
3. Start the group on laptop 1 and load the data.
4. Join the other 3 laptops and test that entries sync.
5. Build the app.
6. Benchmark the slow queries with no indexes.
7. Add indexes and benchmark again.
8. Write the report and rehearse the demo.

## Demo

- Add a school on one laptop and show it on the others.
- Turn one laptop off, add entries, turn it back on, and show it catch up.
- Run a slow query, then the same query after indexing.

## Watch out

- Keep at least 3 laptops online, or the group stops accepting new entries.
- Start the group on laptop 1 only, and only once.
- Run all benchmarks on the same laptop.

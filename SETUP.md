# Setup guide

Every laptop: steps 1-5. Then laptop 1 does step 6, and laptops 2-4 do step 7.
Laptops 2-4 must NOT create the database or load any data. It arrives by clone (see `GAMEPLAN.md`).

## 1. Tailscale

1. Install Tailscale: macOS `brew install --cask tailscale-app` (in Terminal, it asks for your password) or download from tailscale.com/download. Windows: download the installer.
2. Accept the team's invite and sign in with the invited account.
3. Get your address and post it in the team chat:
   - macOS: `/Applications/Tailscale.app/Contents/MacOS/Tailscale ip -4`
   - Windows: `tailscale ip -4`
4. Once everyone has joined, check that you can reach the other three: `tailscale ping 100.x.x.x`.

## 2. MySQL 8.4

- macOS: `brew install mysql@8.4`, then add it to your PATH:
  `echo 'export PATH="/opt/homebrew/opt/mysql@8.4/bin:$PATH"' >> ~/.zshrc`
- Windows: install MySQL Server 8.4 LTS from dev.mysql.com/downloads/installer (server only) and set a root password.

Check with `mysqld --version` (should say 8.4.x). Everyone must be on 8.4.

## 3. Config

1. Copy `mysql/group-replication.cnf` to:
   - macOS: `/opt/homebrew/etc/my.cnf`
   - Windows: `C:\ProgramData\MySQL\MySQL Server 8.4\my.ini` (replace `.so` with `.dll` in the two plugin lines)
2. Change the values marked `CHANGE`: your `server_id` (1-4), your Tailscale IP (twice), and the four IPs in `group_seeds`.
3. Restart MySQL:
   - macOS: `brew services restart mysql@8.4`
   - Windows: `net stop MySQL84` then `net start MySQL84` in an admin terminal (the service name may differ).

## 4. Firewall

Allow TCP 3306 and 33061.

- Windows (admin PowerShell): `New-NetFirewallRule -DisplayName "MySQL GR" -Direction Inbound -Protocol TCP -LocalPort 3306,33061 -Action Allow`
- macOS: if the firewall is on, allow `mysqld` when it prompts, or in System Settings > Network > Firewall.

## 5. Replication user

Ask the project lead for the shared password, edit both `CHANGE_ME` values in `mysql/01-create-replication-user.sql` (do not commit it), then run it:

    mysql -u root -p < mysql/01-create-replication-user.sql

## 6. Laptop 1 only: load data and start the group

    mysql -u root -p --local-infile=1 < create-db-table.sql
    mysql -u root -p --local-infile=1 deped_perf -e "SET GLOBAL local_infile=1; LOAD DATA LOCAL INFILE 'basic_education_institutions.csv' INTO TABLE schools CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '\"' LINES TERMINATED BY '\n' IGNORE 1 LINES"
    python3 generator/gen_enrollments.py        # about 15.8M rows into generated/ (~1 GB, 10 years; use --years 5 if short on disk)
    generator/load_enrollments.sh               # loads in 100k-row batches
    mysql -u root -p < mysql/02-bootstrap-group.sql

Run the bootstrap once only. Keep laptop 1 online while the others join.

## 7. Laptops 2-4: join

    mysql -u root -p < mysql/03-join-group.sql

The first join copies the whole database, which can take a while, and MySQL restarts once. Then check:

    mysql -u root -p -e "SELECT member_host, member_state FROM performance_schema.replication_group_members"

All members should show `ONLINE`.

## Rules

- Keep at least 3 laptops online, or the group stops accepting writes.
- Never run `02-bootstrap-group.sql` again once the group exists.

## App

    cd web && npm ci && npm run dev      # http://localhost:3000

`npm ci` installs the versions already pinned in `web/package-lock.json`, so every laptop uses the same lockfile. Change `package.json` and `package-lock.json` only when adding or upgrading a dependency, then commit both files.

It reads `DB_HOST`, `DB_PORT` (default 3307), `DB_USER` and `DB_PASSWORD` from the environment. Set `DB_PORT=3306` if your MySQL uses the default port.

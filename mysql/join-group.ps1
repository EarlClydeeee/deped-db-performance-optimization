# Run in Admin PowerShell on Windows joiner laptops (Laptops 2-4, empty MySQL 8.4).
# Usage: .\mysql\join-group.ps1

$ErrorActionPreference = "Stop"

# 1. Require Admin
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Error "Run this script in Administrator PowerShell."
  exit 1
}

$mysql = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
$myIni = "C:\ProgramData\MySQL\MySQL Server 8.4\my.ini"
$seeds = "100.92.183.60:33061,100.101.241.63:33061,100.109.155.2:33061,100.112.117.21:33061"

if (-not (Test-Path $mysql)) { Write-Error "MySQL 8.4 not found at $mysql"; exit 1 }
if (-not (Test-Path $myIni)) { Write-Error "my.ini not found at $myIni. Run MySQL Configurator first."; exit 1 }

# 2. Gather inputs
$tsIp = $null
try {
  $tsExe = if (Get-Command tailscale -ErrorAction SilentlyContinue) { "tailscale" } else { "C:\Program Files\Tailscale\tailscale.exe" }
  $tsIp = (& $tsExe ip -4).Trim()
} catch {}
if (-not $tsIp) { $tsIp = Read-Host "Enter this laptop's Tailscale IP (100.x.x.x)" }
Write-Host "Using Tailscale IP: $tsIp"

$serverId = Read-Host "Enter this laptop's unique server_id (2=Elton, 3=Jayvee, 4=Jan)"
$rootPw   = Read-Host "Enter THIS laptop's MySQL root password"
$replPw   = Read-Host "Enter the shared team replication (repl) password"

# 3. Update my.ini
$content = Get-Content $myIni -Raw
$content = $content -replace '(?m)^server[-_]id\s*=\s*\d+', "server-id=$serverId"

if ($content -notmatch 'loose_group_replication_group_name') {
  $grBlock = @"

bind_address = 0.0.0.0
report_host = $tsIp
gtid_mode = ON
enforce_gtid_consistency = ON
binlog_format = ROW
plugin_load_add = group_replication.dll
plugin_load_add = mysql_clone.dll
loose_group_replication_transaction_size_limit = 100000000
loose_group_replication_group_name = "61509758-c9e4-4618-a77d-86275bbbe368"
loose_group_replication_local_address = "${tsIp}:33061"
loose_group_replication_group_seeds = "$seeds"
loose_group_replication_ip_allowlist = "127.0.0.1,100.64.0.0/10"
loose_group_replication_single_primary_mode = OFF
loose_group_replication_enforce_update_everywhere_checks = ON
loose_group_replication_bootstrap_group = OFF
loose_group_replication_start_on_boot = OFF
loose_group_replication_recovery_get_public_key = ON
loose_group_replication_clone_threshold = 1000
"@
  $content = $content.TrimEnd() + "`r`n" + $grBlock
} else {
  $content = $content -replace '(?m)^report_host\s*=.*', "report_host = $tsIp"
  $content = $content -replace '(?m)^loose_group_replication_local_address\s*=.*', "loose_group_replication_local_address = `"${tsIp}:33061`""
  $content = $content -replace '(?m)^loose_group_replication_group_seeds\s*=.*', "loose_group_replication_group_seeds = `"$seeds`""
}

Set-Content -Path $myIni -Value $content -Encoding ascii
Write-Host "Updated $myIni"

# 4. Firewall rule
if (-not (Get-NetFirewallRule -DisplayName "MySQL GR" -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule -DisplayName "MySQL GR" -Direction Inbound -Protocol TCP -LocalPort 3306,33061 -Action Allow | Out-Null
  Write-Host "Added Windows Firewall rule for TCP 3306, 33061"
}

# 5. Restart MySQL84
net stop MySQL84
net start MySQL84

# 6. Create replication user + join group
$env:MYSQL_PWD = $rootPw
try {
  $replSql = @"
SET sql_log_bin = 0;
CREATE USER IF NOT EXISTS 'repl'@'%' IDENTIFIED BY '$replPw';
ALTER USER 'repl'@'%' IDENTIFIED BY '$replPw';
GRANT REPLICATION SLAVE, CONNECTION_ADMIN, BACKUP_ADMIN, GROUP_REPLICATION_STREAM ON *.* TO 'repl'@'%';
SET sql_log_bin = 1;
CHANGE REPLICATION SOURCE TO SOURCE_USER = 'repl', SOURCE_PASSWORD = '$replPw'
  FOR CHANNEL 'group_replication_recovery';
START GROUP_REPLICATION;
SELECT member_host, member_state, member_role FROM performance_schema.replication_group_members;
"@
  $replSql | & $mysql -u root
} finally {
  Remove-Item Env:MYSQL_PWD -ErrorAction SilentlyContinue
}

Write-Host "`nDone! If this laptop shows RECOVERING, wait a few minutes for the clone to finish, then check status again."

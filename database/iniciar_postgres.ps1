$pgBase = Join-Path $env:USERPROFILE "postgresql-18"
$pgBin = Join-Path $pgBase "pgsql\bin"
$pgData = Join-Path $pgBase "data"
$pgLog = Join-Path $pgBase "postgres.log"

if (-not (Test-Path "$pgBin\pg_ctl.exe")) {
  Write-Host "No se encontró PostgreSQL portable en $pgBase. Si usas el instalador oficial de Windows, inicia el servicio 'postgresql-x64-18'."
  exit 1
}

Write-Host "Iniciando PostgreSQL 18 en puerto 5432..."
& "$pgBin\pg_ctl.exe" -D $pgData -l $pgLog -o "-p 5432" start

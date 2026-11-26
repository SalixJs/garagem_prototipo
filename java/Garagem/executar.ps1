$ErrorActionPreference = 'Stop'
if (-not $env:GARAGEM_DB_CONFIG) { $env:GARAGEM_DB_CONFIG = Join-Path $env:USERPROFILE '.garagem/db.properties' }
Push-Location $PSScriptRoot
try {
    $driver = Join-Path $PSScriptRoot '../../dependencias/mysql-connector-j-26.7.0/mysql-connector-j-26.7.0.jar'
    if (-not (Test-Path -LiteralPath $driver)) {
        $driver = Join-Path $PSScriptRoot 'lib/mysql-connector-j-26.7.0.jar'
    }
    if (-not (Test-Path -LiteralPath $driver)) { throw 'MySQL Connector/J não encontrado. Consulte README.md.' }
    $sources = @(Get-ChildItem src -Recurse -Filter *.java | ForEach-Object FullName)
    & javac -encoding UTF-8 --release 17 -d out @sources
    if ($LASTEXITCODE -ne 0) { throw 'Falha na compilação.' }
    & java '-Dfile.encoding=UTF-8' -cp "out;$driver" Main
    if ($LASTEXITCODE -ne 0) { throw 'O programa terminou com erro.' }
} finally { Pop-Location }

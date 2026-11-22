param([string]$Php = 'C:/xampp/php/php.exe')
$ErrorActionPreference = 'Stop'
$OutputEncoding = New-Object System.Text.UTF8Encoding($false)
Write-Host 'Configurar Garagem no MySQL do Workbench (localhost:3306, banco garagem2).'
Write-Host 'Cria tabelas ausentes e guias iniciais. Não apaga dados nem altera tabelas existentes.'
$adminUser = Read-Host 'Usuário do Workbench [root]'
if ([string]::IsNullOrWhiteSpace($adminUser)) { $adminUser = 'root' }
$secret = Read-Host 'Senha do MySQL (oculta)' -AsSecureString
$credential = New-Object System.Management.Automation.PSCredential($adminUser,$secret)
$xamppRoot = Split-Path (Split-Path $Php -Parent) -Parent
$settings = @{
    host = '127.0.0.1'; port = 3306; database = 'garagem2'
    adminUser = $adminUser; adminPassword = $credential.GetNetworkCredential().Password
    createAppUser = $true
    configFile = Join-Path $xamppRoot 'garagem-config.php'
    uploads = Join-Path $xamppRoot 'garagem-uploads'
    javaConfig = Join-Path ([Environment]::GetFolderPath('UserProfile')) '.garagem/db.properties'
}
$installer = Join-Path $PSScriptRoot 'site/garagem/tools/install.php'
try {
    $ErrorActionPreference = 'Continue'
    $messages = $settings | ConvertTo-Json -Compress | & $Php $installer 2>&1
    $installExit = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    $messages | ForEach-Object { $_.ToString() } | Set-Content (Join-Path $PSScriptRoot '.configuracao-status.txt') -Encoding UTF8
    $messages | ForEach-Object { Write-Host $_.ToString() }
    if ($installExit -ne 0) { throw 'Configuração não concluída. O diagnóstico foi registrado sem a senha.' }
    Write-Host 'Pronto. Abra http://localhost/garagem/ e execute Main.java para usar o mesmo banco.'
} finally { $settings.adminPassword = $null; $credential = $null; $secret = $null }

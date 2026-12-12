$ErrorActionPreference = 'Continue'
$raiz = Split-Path $PSScriptRoot -Parent
Set-Location $raiz
New-Item -ItemType Directory -Force logs | Out-Null
$resumen = Join-Path $raiz 'logs\resumen.txt'
"Inicio $(Get-Date -Format s)" | Out-File $resumen -Encoding utf8

function Anotar($texto) {
    Write-Host $texto
    $texto | Out-File $resumen -Append -Encoding utf8
}

cmd /c "docker version --format {{.Server.Version}} > logs\docker-version.txt 2>&1"
if ($LASTEXITCODE -ne 0) {
    Anotar 'ERROR Docker no responde. Abre Docker Desktop y vuelve a correr este script.'
    exit 1
}
Anotar "Docker $(Get-Content -Encoding UTF8 logs\docker-version.txt -Raw)"

if (-not (Test-Path .env)) { Copy-Item .env.example .env; Anotar 'Se creo .env a partir de .env.example' }
foreach ($archivo in 'infra\jwt\privateKey.pem', 'infra\jwt\publicKey.pem', 'infra\certs\cert.pem', 'infra\certs\key.pem') {
    if (-not (Test-Path $archivo)) { Anotar "ERROR falta $archivo (revisa el README, seccion primera vez)"; exit 1 }
}
$demo = 'demo123'
$linea = Select-String -Path .env -Pattern '^DEMO_CONTRASENA=' | Select-Object -First 1
if ($linea) { $demo = $linea.Line.Split('=', 2)[1].Trim() }

Anotar 'Construyendo y levantando. La primera vez tarda varios minutos porque Maven baja dependencias...'
cmd /c "docker compose up -d --build > logs\build.log 2>&1"
Anotar "docker compose up termino con codigo $LASTEXITCODE (detalle en logs\build.log)"

Anotar 'Esperando al gateway en https://localhost:8443 ...'
$listo = $false
for ($i = 0; $i -lt 60; $i++) {
    $codigo = & curl.exe -sk -o NUL -w '%{http_code}' https://localhost:8443/api/ofertas
    if ($codigo -eq '401') { $listo = $true; break }
    Start-Sleep -Seconds 5
}
Anotar "Gateway respondiendo $listo"
cmd /c "docker compose ps -a > logs\ps.txt 2>&1"
Get-Content -Encoding UTF8 logs\ps.txt | Out-File $resumen -Append -Encoding utf8

Anotar 'Corriendo la prueba de los tres recorridos...'
cmd /c "docker run --rm --network profeco_profeco-net -e NODE_TLS_REJECT_UNAUTHORIZED=0 -e DEMO_CONTRASENA=$demo -v `"$raiz\scripts:/s:ro`" node:22-alpine node /s/prueba-e2e.mjs > logs\prueba-e2e.log 2>&1"
$codigoPrueba = $LASTEXITCODE
Get-Content -Encoding UTF8 logs\prueba-e2e.log | Write-Host

foreach ($s in 'api-gateway', 'usuarios', 'catalogo-precios', 'ofertas', 'retroalimentacion', 'sanciones', 'notificaciones', 'mysql', 'rabbitmq', 'web') {
    cmd /c "docker compose logs --no-color --tail 400 $s > logs\$s.log 2>&1"
}

if ($codigoPrueba -eq 0) {
    Anotar 'TODO FUNCIONA. Abre https://localhost en el navegador.'
} else {
    Anotar 'Hay fallas. Los detalles quedaron en la carpeta logs.'
}
Anotar "Fin $(Get-Date -Format s)"

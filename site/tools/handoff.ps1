param(
  [Parameter(Mandatory = $true)][string]$Role,
  [string]$Status = "",
  [string]$Next = ""
)

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$dir = "docs/handoff"
New-Item -ItemType Directory -Force -Path $dir | Out-Null

$hash = (git rev-parse --short HEAD)
$branch = (git rev-parse --abbrev-ref HEAD)
$commits = (git log -5 --oneline) -join "`n"
$changed = (git show --stat --format="" HEAD) -join "`n"
$date = Get-Date -Format "yyyy-MM-dd HH:mm"

$template = @'
# Handoff — __ROLE__

Atualizado: __DATE__ · branch __BRANCH__ · commit __HASH__

## Estado atual
__STATUS__

## O que foi feito
__CHANGED__

## Últimos commits
```
__COMMITS__
```

## Próximo passo
__NEXT__

## Não fazer
- Não reler a conversa anterior.
- Não reimplementar o que já está commitado.
- Não editar arquivos de outra área sem autorização do arquiteto.

## Como retomar
1. Ler docs/00-visao-geral.md, docs/01-plano.md, docs/03-decisoes.md.
2. Ler este handoff inteiro (máx. 40 linhas).
3. Confirmar o estado em 3 linhas antes de agir.

## Serviços
- Build estático servido em http://localhost:8080 (node serve.mjs)
- Dev server em http://localhost:3000 (npm.cmd run dev)
'@

$out = $template.Replace('__ROLE__', $Role).Replace('__DATE__', $date).Replace('__BRANCH__', $branch).Replace('__HASH__', $hash).Replace('__STATUS__', $Status).Replace('__CHANGED__', $changed).Replace('__COMMITS__', $commits).Replace('__NEXT__', $Next)

$path = Join-Path (Get-Location) "$dir/$Role.md"
[IO.File]::WriteAllText($path, $out, (New-Object System.Text.UTF8Encoding($false)))
"handoff escrito em $path"

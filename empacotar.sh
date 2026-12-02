#!/usr/bin/env bash
# Gera o pacote da LP pronto para subir na Hostinger (ou em qualquer hospedagem).
#
# Uso:  ./empacotar.sh [nome-da-lp]        (padrão: guia-inventario)
# Saída: dist/<nome-da-lp>.zip
#
# O pacote é AUTOSSUFICIENTE: os logos de brand/ são copiados para dentro da LP
# e os caminhos "../brand/" viram "brand/". Assim a pasta funciona em qualquer
# lugar (raiz do domínio, subpasta ou subdomínio).
# O zip é "plano": ao extrair, index.html fica direto na pasta escolhida.
set -euo pipefail

cd "$(dirname "$0")"

LP="${1:-guia-inventario}"
SRC="$LP"
OUT="dist/$LP"
ZIP="dist/$LP.zip"

[ -d "$SRC" ] || { echo "Pasta '$SRC' não existe." >&2; exit 1; }
[ -f "$SRC/index.html" ] || { echo "'$SRC/index.html' não existe." >&2; exit 1; }
command -v zip >/dev/null || { echo "O comando 'zip' não está instalado." >&2; exit 1; }

rm -rf "dist/$LP" "$ZIP"
mkdir -p "$OUT/brand"

# 1) A LP
cp -r "$SRC"/. "$OUT"/
find "$OUT" -name '.gitkeep' -delete

# 2) Só os logos que a página realmente usa
refs=$(grep -ohE '\.\./brand/[A-Za-z0-9._-]+' "$SRC/index.html" | sort -u || true)
for ref in $refs; do
  file="${ref#../}"
  [ -f "$file" ] || { echo "Logo referenciado não existe: $file" >&2; exit 1; }
  cp "$file" "$OUT/brand/"
done

# 3) Caminhos relativos ao novo local
sed -i 's#\.\./brand/#brand/#g' "$OUT/index.html"

# 4) Conferências: nada pode apontar para fora do pacote
if grep -rnE '(src|href)="\.\./' "$OUT" --include=*.html --include=*.css; then
  echo "Ainda há referências '../' no pacote." >&2; exit 1
fi
if grep -rnE "url\(['\"]?\.\./" "$OUT" --include=*.css; then
  echo "Ainda há url(../) no CSS do pacote." >&2; exit 1
fi
for f in $(grep -ohE '(src|href)="brand/[^"]+"' "$OUT/index.html" | sed -E 's/^(src|href)="//; s/"$//' | sort -u); do
  [ -f "$OUT/$f" ] || { echo "Faltando no pacote: $f" >&2; exit 1; }
done
[ -f "$OUT/assets/guia-inventario.pdf" ] || echo "AVISO: assets/guia-inventario.pdf não encontrado no pacote." >&2

# 5) Zip plano (sem pasta-mãe), sem lixo de sistema
(cd "$OUT" && zip -qr -X "../$LP.zip" . -x '*.DS_Store' '__MACOSX/*')

echo "Pacote pronto: $ZIP ($(du -h "$ZIP" | cut -f1))"
unzip -l "$ZIP" | tail -n +4 | head -n -2

#!/usr/bin/env bash
# Regenerates assets (optional: pass --assets) and packages dist/Starfall.mcaddon.
set -euo pipefail
cd "$(dirname "$0")"
if [[ "${1:-}" == "--assets" ]]; then
  node tex_items.js && node tex_blocks.js && node tex_entities.js && node tex_expansion.js
  python3 gen_particles.py && python3 gen_rp.py && python3 gen_lang.py && python3 gen_sounds.py
fi
python3 validate.py
cd ../packs
mkdir -p ../dist
rm -f ../dist/Starfall.mcaddon
zip -qrX ../dist/Starfall.mcaddon StarfallBP StarfallRP -x "*/node_modules/*" "*.DS_Store"
echo "Built dist/Starfall.mcaddon ($(du -h ../dist/Starfall.mcaddon | cut -f1))"

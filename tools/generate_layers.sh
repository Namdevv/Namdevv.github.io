#!/usr/bin/env bash
# Generates every 4K parallax layer for the portfolio.
# Needs GEMINI_API_KEY in the environment, or in /Volumes/Store/Personal/.env
# Usage: bash tools/generate_layers.sh [only-id ...]
set -uo pipefail
cd "$(dirname "$0")/.."
P=/Users/trannam/.claude/plugins/cache/demolab/demolab/1.2.0/skills/nano-banana-parallax/scripts/layer_pipeline.mjs
ENVF=/Volumes/Store/Personal/.env
NODE=(node)
[ -f "$ENVF" ] && NODE=(node --env-file="$ENVF")
mkdir -p work assets/layers

STYLE="cinematic medium-format architectural photograph at blue hour, deep navy and graphite shadows, warm brass-tungsten practical lights, glass, steel and board-formed concrete, crisp detail, fine film grain, photorealistic"

want() { [ $# -eq 0 ] && return 0; return 1; }
ONLY=("$@")
sel() { [ ${#ONLY[@]} -eq 0 ] && return 0; for o in "${ONLY[@]}"; do [ "$o" = "$1" ] && return 0; done; return 1; }

gen() { # id bg ref prompt
  local id=$1 bg=$2 ref=$3 prompt=$4 out=work/$1_raw.png
  sel "$id" || return 0
  local args=(generate --background "$bg" --prompt "$prompt" --out "$out")
  [ -n "$ref" ] && args+=(--ref "$ref")
  for attempt in 1 2 3; do
    echo ">> $id (attempt $attempt)"
    if "${NODE[@]}" "$P" "${args[@]}"; then return 0; fi
    sleep $((attempt * 20))
  done
  echo "!! FAILED $id"; return 1
}
base() { sel "$1" || return 0; "${NODE[@]}" "$P" export-base --src "work/$1_raw.png" --out "assets/layers/$2-3840.webp"; }
cut()  { sel "$1" || return 0; "${NODE[@]}" "$P" clean-rgba --src "work/$1_raw.png" --bleed "${3:-14,18,28}" --out "assets/layers/$2-3840.webp" && "${NODE[@]}" "$P" inspect-alpha --src "assets/layers/$2-3840.webp"; }

# ---------- Scene 1: cover, Saigon skyline from a rooftop ----------
gen s1_scene opaque "" "Full-frame edge-to-edge 16:9 $STYLE of the Ho Chi Minh City skyline at blue hour seen from a high rooftop, the Saigon River curving through the city and one slender illuminated supertower in the right third. Keep the skyline low, filling only the bottom 30% of the frame, and the upper 65% a calm clean gradient sky from deep navy to a soft amber glow at the horizon, with no clouds or birds. Keep the bottom-left and bottom-right corners understated."
base s1_scene s1-scene
gen s1_mid transparent work/s1_scene_raw.png "Matching the exact camera elevation, blue-hour lighting and palette of the reference image: the dark flat rooftop edge of a nearby modern tower in the foreground, a concrete parapet with a slim steel handrail and a low rooftop plant-room box, rising from the bottom edge across the full width, its irregular top silhouette staying between 26% and 36% of the frame height. Everything above is completely empty and transparent. Dark ambient shadow, faint warm edge light, no white rim light, isolated on a completely transparent background, RGBA PNG."
cut s1_mid s1-mid
gen s1_near transparent work/s1_scene_raw.png "Matching the exact lighting, color temperature and haze of the reference image: close-up softly out-of-focus dark tropical palm fronds very near the lens, hanging into the top-right corner and reaching up from the bottom-left corner, bleeding off those outer edges, leaving the central 75% of the frame completely empty and transparent. Dark silhouettes with a faint cool sheen, no white rim light, isolated on a completely transparent background, RGBA PNG."
cut s1_near s1-near

# ---------- Wipe: horizontal concrete floor slab (tilt) ----------
gen w_slab transparent work/s1_scene_raw.png "Matching the exact lighting and material palette of the reference image: a close-up, full-width horizontal board-formed concrete floor slab edge seen in section, spanning continuously from the very left edge to the very right edge across the middle 30% height of the 16:9 frame, with a thin recessed warm light line along its lower edge, completely empty transparent space above and below it and zero vertical pillars. Solid opaque material across the full width, crisp top and bottom edges, no white rim light, RGBA PNG."
cut w_slab w-slab

# ---------- Scene 2: about, engineer's studio ----------
gen s2_scene opaque work/s1_scene_raw.png "Full-frame edge-to-edge 16:9 $STYLE of the interior of a minimalist engineering studio at blue hour: the right half is a floor-to-ceiling window looking out over distant Ho Chi Minh City lights, the left half is a calm, smooth dark charcoal plaster wall softly washed by warm lamp light. Keep the left 50% of the frame from 10% to 85% height completely uncluttered with no frames, shelves or objects, and keep the bottom-right corner and the very top edge understated."
base s2_scene s2-scene
gen s2_mid transparent work/s2_scene_raw.png "Matching the exact eye-level camera angle, real-world scale, warm lamp light and palette of the reference image: a dark walnut desk corner in the foreground resting believably off the bottom-right edge, with a closed silver laptop, a black notebook and a matte ceramic cup on it, its top silhouette staying below 30% of the frame height and within the right 45% of the frame. Everything else completely empty and transparent. Realistic contact shadows, no white rim light, RGBA PNG."
cut s2_mid s2-mid
gen s2_near transparent work/s2_scene_raw.png "Matching the exact lighting and palette of the reference image: a close-up, slightly out-of-focus matte black and brushed brass pendant lamp very near the lens, hanging on a thin cord from the top edge in the right third, glowing warm, its lowest point above 32% of the frame height, plus the softly blurred edge of a fiddle-leaf fig plant bleeding off the far right edge. Remaining 80% of the frame completely empty and transparent. No white rim light, RGBA PNG."
cut s2_near s2-near

# ---------- Wipe: full-height concrete column (lateral track) ----------
gen w_column transparent work/s2_scene_raw.png "Matching the exact lighting and shadow tones of the reference image: a close-up, full-height board-formed concrete structural column spanning continuously from the very top edge to the very bottom edge across the center 30% of the 16:9 frame, with completely empty transparent space on both the left 35% and right 35%. Solid opaque center spine, soft warm side light, dark natural shadows, no white rim light, RGBA PNG."
cut w_column w-column

# ---------- Scene 3: experience, glass-walled office corridor ----------
gen s3_scene opaque work/s2_scene_raw.png "Full-frame edge-to-edge 16:9 $STYLE of a long corridor of glass-walled meeting rooms in a modern technology company office at night, warm light glowing inside the rooms, the corridor receding to a vanishing point in the right third. The left 55% of the frame is a calm, dark, smooth charcoal wall with very soft even light, completely uncluttered from 8% to 90% height with no signs, screens or art. Polished dark concrete floor, keep the bottom-right corner understated."
base s3_scene s3-scene
gen s3_mid transparent work/s3_scene_raw.png "Matching the exact eye-level camera angle, real-world scale, lighting and palette of the reference image: a large potted olive tree in a dark stone planter standing on the floor in the bottom-right corner, bleeding off the bottom and right edges, its foliage top staying below 55% of the frame height and within the right 22% of the frame. Everything else completely empty and transparent. Realistic contact shadow, no white rim light, RGBA PNG."
cut s3_mid s3-mid
gen s3_near transparent work/s3_scene_raw.png "Matching the exact lighting and palette of the reference image: a close-up dark ceiling bulkhead very near the lens running across the full width of the top edge, with one linear warm light slot, occupying only the top 12% of the frame and bleeding off the top, left and right edges. Everything below completely empty and transparent. Crisp edges, no white rim light, RGBA PNG."
cut s3_near s3-near

# ---------- Wipe: paired steel sliding doors ----------
gen w_doors transparent work/s3_scene_raw.png "Matching the lighting and palette of the reference image: a pair of tall closed dark graphite ribbed steel sliding doors filling the entire 16:9 frame edge to edge, meeting at a single vertical seam exactly at the horizontal center, each door with a slim brushed brass vertical pull handle near the seam. Fully opaque, even soft light, no white rim light, RGBA PNG."
sel w_doors && "${NODE[@]}" "$P" clean-rgba --src work/w_doors_raw.png --bleed 14,18,28 --out assets/layers/w-doors-3840.webp --split-left assets/layers/w-door-left-3840.webp --split-right assets/layers/w-door-right-3840.webp

# ---------- Scene 4: work, container port at blue hour ----------
gen s4_scene opaque work/s1_scene_raw.png "Full-frame edge-to-edge 16:9 $STYLE of a container terminal in Ho Chi Minh City at blue hour: tall ship-to-shore gantry cranes with warm sodium lights silhouetted in the right 40% of the frame, low stacks of containers along the horizon. Keep the left 55% of the frame from the top down to 70% height a calm, clean, deep blue gradient sky with no cranes, wires or clouds, and keep the bottom-right corner understated."
base s4_scene s4-scene
gen s4_mid transparent work/s4_scene_raw.png "Matching the exact camera elevation, real-world scale, blue-hour lighting and palette of the reference image: a stack of weathered shipping containers in rust red and dark navy standing on the quay in the foreground, bleeding off the bottom-right edge, its top staying below 28% of the frame height and within the right 40% of the frame. Everything else completely empty and transparent. Realistic ground contact, no white rim light, RGBA PNG."
cut s4_mid s4-mid
gen s4_near transparent work/s4_scene_raw.png "Matching the exact lighting and palette of the reference image: a close-up, slightly out-of-focus yellow-painted steel crane leg girder with rivets very near the lens, standing along the far right edge from top to bottom and bleeding off the right edge, occupying only the right 12% of the frame. Everything else completely empty and transparent. Dark shadows, no white rim light, RGBA PNG."
cut s4_near s4-near

# ---------- Wipe: full-height steel girder (lateral track) ----------
gen w_girder transparent work/s4_scene_raw.png "Matching the exact lighting and palette of the reference image: a close-up, full-height dark navy painted steel crane girder with rivets spanning continuously from the very top edge to the very bottom edge across the center 30% of the 16:9 frame, with completely empty transparent space on both the left 35% and right 35%. Solid opaque center spine, dark shadows, no white rim light, RGBA PNG."
cut w_girder w-girder

# ---------- Scene 5: skills, university library at night ----------
gen s5_scene opaque work/s2_scene_raw.png "Full-frame edge-to-edge 16:9 $STYLE of a modern university library reading room at night: tall dark walnut bookshelves receding on the right 40%, warm brass reading lamps. The left 58% of the frame is a calm, dark, smooth wood-paneled wall with soft even light, completely uncluttered from 8% to 88% height with no shelves, signs or art. Keep the bottom-right corner understated."
base s5_scene s5-scene
gen s5_mid transparent work/s5_scene_raw.png "Matching the exact eye-level camera angle, real-world scale, lamp light and palette of the reference image: the corner of a dark wooden reading table in the foreground resting off the bottom-right edge, with a short stack of hardcover books and a brass desk lamp glowing warm, its top silhouette staying below 34% of the frame height and within the right 32% of the frame. Everything else completely empty and transparent. Realistic contact shadows, no white rim light, RGBA PNG."
cut s5_mid s5-mid
gen s5_near transparent work/s5_scene_raw.png "Matching the exact lighting and palette of the reference image: a close-up, softly out-of-focus end of a dark walnut bookshelf with book spines very near the lens, standing along the far right edge from top to bottom and bleeding off the right edge, occupying only the right 11% of the frame. Everything else completely empty and transparent. No white rim light, RGBA PNG."
cut s5_near s5-near

# ---------- Scene 6: contact, rooftop at night ----------
gen s6_scene opaque work/s1_scene_raw.png "Full-frame edge-to-edge 16:9 $STYLE of the glittering Ho Chi Minh City skyline at night seen from a rooftop terrace, the city lights spread across only the bottom 30% of the frame, the upper 65% a calm, clean, deep navy night sky with no clouds, softly brighter near the horizon. Keep the center of the frame open and calm, and the top corners understated."
base s6_scene s6-scene
gen s6_mid transparent work/s6_scene_raw.png "Matching the exact camera elevation, real-world scale, night lighting and palette of the reference image: a low frameless glass balustrade with a slim dark steel handrail along a rooftop terrace edge in the foreground, spanning the full width of the bottom edge, its top staying below 20% of the frame height. Everything above completely empty and transparent. Subtle reflections, no white rim light, RGBA PNG."
cut s6_mid s6-mid
gen s6_near transparent work/s6_scene_raw.png "Matching the exact lighting, color temperature and haze of the reference image: close-up softly out-of-focus dark tropical palm fronds very near the lens hanging into the top-left and top-right corners, bleeding off the top and side edges, never lower than 25% of the frame height, leaving the rest of the frame completely empty and transparent. Dark silhouettes, no white rim light, RGBA PNG."
cut s6_near s6-near

echo "done"; ls -la assets/layers

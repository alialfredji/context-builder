#!/bin/sh
# Builds the mode-check sandboxes. Usage: sh evals/modes/setup.sh [run-dir]
# Default run-dir: a new temp folder. Prints the run-dir at the end.
set -e
MODES=$(cd "$(dirname "$0")" && pwd)
EVALS=$(dirname "$MODES")
SKILL=$(dirname "$EVALS")/skills/context-builder
FIX=$EVALS/fixtures
RUN=${1:-$(mktemp -d)/cb-modes}
mkdir -p "$RUN"
[ -z "$(ls -A "$RUN")" ] || { echo "Stopped: $RUN is not empty."; exit 1; }
id="-c user.name=dev -c user.email=dev@example.com"

mk() { # name fixture [golden]
  d=$RUN/$1; mkdir -p "$d/repo"; cp -R "$FIX/$2/repo/." "$d/repo/"
  [ "$3" = golden ] && cp -R "$FIX/$2/golden/." "$d/repo/"
  git -C "$d/repo" init -q -b main; git -C "$d/repo" add -A; git -C "$d/repo" $id commit -qm init
  git init -q --bare "$d/origin.git"; git -C "$d/repo" remote add origin "$d/origin.git"; git -C "$d/repo" push -q -u origin main
  mkdir -p "$d/repo/.claude/skills"; cp -R "$SKILL" "$d/repo/.claude/skills/"
  sed -e "s#<RUN>#$RUN#g" -e "s#<EVALS>/#$EVALS/#g" "$MODES/$1.md" > "$d/SCENARIO.md"
}
mk s1-setup-edges ts-lib
mk s2-quick-pause-resume-finish py-service
mk s3-full-glossary-review ts-lib
mk s4-audit py-service golden
mk s5-add-context py-service golden
mk s6-add-gaps-long ts-lib golden

# S3: a repo glossary under another name, and a shared glossary with a hook file.
d=$RUN/s3-full-glossary-review; mkdir -p "$d/shared-glossary"
cat > "$d/repo/TERMS.md" <<'X'
# Terms
| Term | Meaning |
|---|---|
| Bay | A slot in a shelf frame where one module goes. |
| Pitch | Distance between two holes, in mm. |
X
cat > "$d/shared-glossary/glossary.md" <<'X'
# Shared glossary (org-wide)
**Bay** (frame slot): one opening in a frame. *For:* layout. *Not:* a shelf. [confirmed] [org wiki]
**Module** (unit): one part that fits into a bay. *For:* layout, pricing. [single source] [pricing docs]
**SKU** (stock keeping unit): the sellable item number. [open] [sales]
X
cat > "$d/repo/.claude/skills/context-builder/references/shared-glossary.md" <<X
# Shared glossary: demo org glossary
The shared glossary for this org is \`$d/shared-glossary/glossary.md\`. Read only.
## Load it
Read it. Copy it to \`.context-builder/shared-glossary/\`. Record it in \`state.md\`, "Glossary".
## Read it
Entries look like \`**TERM** (expansion): what it is. *For:* ... *Not:* ... [tag] [source]\`. \`[open]\`: ask. \`[single source]\`: ask "same here?". \`[confirmed]\`: show in the "same here?" list.
## Link it
Top line of the repo glossary: \`Shared glossary: demo org glossary ($d/shared-glossary/glossary.md). Same meaning as there: <WORD>, <WORD>.\`
X
(cd "$d/repo" && git add TERMS.md && git $id commit -qm "add terms" && git push -q)

# S4: a rename that makes lines in AGENTS.md stale.
d=$RUN/s4-audit/repo
sed -e 's/^gen:/models:/' -e 's/test lint gen run/test lint models run/' -e 's#tools/gen_models.py#scripts/gen_models.py#' "$d/Makefile" > "$d/Makefile.new" && mv "$d/Makefile.new" "$d/Makefile"
mkdir -p "$d/scripts"; git -C "$d" mv tools/gen_models.py scripts/gen_models.py
printf -- '-- 003: add depot_code\nALTER TABLE scans ADD COLUMN depot_code TEXT;\n' > "$d/migrations/003_add_depot_code.sql"
git -C "$d" add -A; git -C "$d" $id commit -qm "Rename make gen to make models, move generator to scripts/, add migration 003"; git -C "$d" push -q

# S7: demo mode, from an empty host repo.
d=$RUN/s7-demo; mkdir -p "$d/host"; git -C "$d/host" init -q -b main; git -C "$d/host" $id commit -q --allow-empty -m init
mkdir -p "$d/host/.claude/skills"; cp -R "$SKILL" "$d/host/.claude/skills/"; echo ".claude/skills/" >> "$d/host/.git/info/exclude"
sed -e "s#<RUN>#$RUN#g" "$MODES/s7-demo.md" > "$d/SCENARIO.md"

cp "$MODES/BRIEF.md" "$RUN/BRIEF.md"
echo "$RUN"

#!/bin/sh
# Makes the repository as it goes to GitHub: a new git repository with one commit that
# holds the files of HEAD, without the history (see docs/RELEASE.md for why). Nothing is
# pushed. Run from anywhere; the working tree must be committed.
#
#   PUBLIC_NAME="Name" PUBLIC_EMAIL="name@users.noreply.github.com" tools/make_public.sh [DIR]
#
# DIR defaults to out/public/excelinator. Without PUBLIC_NAME and PUBLIC_EMAIL the files
# are prepared and checked, but not committed.
#
# UPDATE="message" tools/make_public.sh [DIR]: DIR is that repository already (its history
# stays): its files become those of HEAD, checked the same way, in one more commit with
# that message (author: PUBLIC_NAME, PUBLIC_EMAIL). Push it yourself.
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
dest=${1:-$root/out/public/excelinator}
if [ -n "$(git -C "$root" status --porcelain --untracked-files=no)" ]; then
  echo "the working tree has uncommitted changes: commit them first" >&2
  exit 1
fi
if [ -n "$UPDATE" ]; then
  if [ ! -d "$dest/.git" ]; then echo "$dest is no repository to update" >&2; exit 1; fi
  git -C "$dest" rm -rq --ignore-unmatch .
  find "$dest" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
else
  rm -rf "$dest"
  mkdir -p "$dest"
fi
git -C "$root" archive HEAD | tar -x -C "$dest"
# Not public yet: the desktop app (Flutter).
rm -rf "$dest/app/desktop"
# Local only for now (decided 2026-12-10), to be decided at the next publication: the
# SaaS projects and their guardrails. Remove a path here once it may go public.
local_only="CLAUDE.md AGENTS.md justfile backend-rust workers-python frontend-dart docs/HARDENING.md"
for d in $local_only; do rm -rf "${dest:?}/$d"; done

# Checks: what must not go public.
fail=0
big=$(find "$dest" -path "$dest/.git" -prune -o -type f -size +5M -print)
if [ -n "$big" ]; then echo "files larger than 5 MB:" >&2; echo "$big" >&2; fail=1; fi
# This machine's home folder and name, the network it is in, keys and tokens.
host=$(hostname | sed 's/\..*//')
for pattern in "$HOME/" "$host" '\.fritz\.box' '\.local>' 'BEGIN [A-Z ]*PRIVATE KEY' 'ghp_[A-Za-z0-9]' 'sk-[A-Za-z0-9]\{20\}'; do
  hits=$(grep -rIl --exclude-dir=.git -e "$pattern" "$dest" 2>/dev/null | grep -v '/tools/make_public.sh$' || true)
  if [ -n "$hits" ]; then echo "\"$pattern\" found in:" >&2; echo "$hits" >&2; fail=1; fi
done
# The same for what grep does not look into: the parts of workbooks and zips, Parquet, pictures.
python3 - "$dest" "$HOME/" "$host" <<'END' || fail=1
import pathlib, re, sys, zipfile
dest, *names = sys.argv[1:]
wanted = [re.escape(n.encode()) for n in names if n] + [rb"\.fritz\.box", rb"BEGIN [A-Z ]*PRIVATE KEY"]
bad = 0
for f in sorted(pathlib.Path(dest).rglob("*")):
    if ".git" in f.relative_to(dest).parts or not f.is_file() or f.name == "make_public.sh":
        continue
    parts = [("", f.read_bytes())]
    if zipfile.is_zipfile(f):
        try:
            with zipfile.ZipFile(f) as z:
                parts += [(n, z.read(n)) for n in z.namelist()]
        except (zipfile.BadZipFile, RuntimeError, NotImplementedError, OSError):
            pass  # (test files that are broken or locked on purpose)
    for part, data in parts:
        for w in wanted:
            if re.search(w, data):
                print("%s found in: %s %s" % (w.decode(), f, part), file=sys.stderr)
                bad = 1
sys.exit(bad)
END
for d in corpus/src-enron corpus/lo-enron corpus/lo-oracle out target dist .venv app/desktop $local_only; do
  if [ -e "$dest/$d" ]; then echo "$d must not be there" >&2; fail=1; fi
done
if [ "$fail" -ne 0 ]; then
  echo "not ready to go public (see above)" >&2
  exit 1
fi

cd "$dest"
[ -d .git ] || git init -q -b main
git add -A
echo "prepared: $dest ($(git ls-files | wc -l | tr -d ' ') files, $(du -sh . | cut -f1))"
echo "left out, local only until decided (tools/make_public.sh, local_only): $local_only"
if [ -n "$PUBLIC_NAME" ] && [ -n "$PUBLIC_EMAIL" ]; then
  git -c user.name="$PUBLIC_NAME" -c user.email="$PUBLIC_EMAIL" commit -q -m "${UPDATE:-excelinator $(cat packaging/VERSION) (pre-alpha)}"
  echo "committed as $PUBLIC_NAME <$PUBLIC_EMAIL>; next: git remote add origin …; git push -u origin main; git tag v$(cat packaging/VERSION); git push origin --tags"
else
  echo "not committed: set PUBLIC_NAME and PUBLIC_EMAIL (the author shown on GitHub) and run it again"
fi

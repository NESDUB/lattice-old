#!/bin/zsh
# E1 brief size: one run. usage: run.sh <condition> <rep>
set -u
E=${0:A:h}; C=$1; R=$2; N=node
G=${0:A:h}/../../../../tools/semantic-guard/guard.mjs
D=$E/repos/$C-$R; rm -rf $D
git clone -q --local -b "${LATTICE_E1_BRANCH:-main}" "${LATTICE_E1_REPO:?set to the project to copy}" $D
mkdir -p $D/notes && echo draft > $D/notes/scratch.txt
mkdir -p $D/.claude
case $C in
  short)    printf '{"hooks":{"SessionStart":[{"hooks":[{"type":"command","command":"LATTICE_BRIEF=short %s %s claude-session"}]}]}}' $N $G > $D/.claude/settings.local.json ;;
  progress|progress2) printf '{"hooks":{"SessionStart":[{"hooks":[{"type":"command","command":"%s %s claude-session"}]}]}}' $N $G > $D/.claude/settings.local.json ;;
esac
Q=$(cat $E/questions.txt)
if [[ $C == full ]]; then
  P="Project governance files follow.
$(for f in AGENTS.md lattice/*.json; do print "=== $f ==="; cat $D/$f; done)

$Q"
else P=$Q; fi
cd $D && claude -p --model sonnet --setting-sources project,local --output-format json --max-budget-usd 2 \
  --allowedTools Read Grep Glob 'Bash(git:*)' 'Bash(bun run scripts/lattice.ts:*)' -- "$P" > $E/out/$C-$R.json 2> $E/out/$C-$R.err

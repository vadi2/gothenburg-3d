#!/usr/bin/env bash
# Writes tests that depend on luck or on the speed of the machine into one open issue, a comment for each run. Used by ci.yml and slow-tests.yml.
# Usage: note-unstable.sh "What happened" "test: why | test: why"    (GH_TOKEN with issues: write, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_SHA)
# With nothing in the second argument it does nothing. ONCE=1 leaves out the lines that the issue has already.
set -euo pipefail
lines=$(sed 's/ | /\n/g; s/`//g' <<< "$2" | sed 's/^[ |]*//; s/[ |]*$//; /^$/d')
[ -n "$lines" ] || exit 0
title='Tests that depend on luck or on a fast machine'
number=$(gh api "repos/$GITHUB_REPOSITORY/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100" --jq "[.[] | select(.title == \"$title\")][0].number // empty")
if [ -z "$number" ]; then
  number=$(gh api "repos/$GITHUB_REPOSITORY/issues" -f title="$title" -f body="Each comment is one run. T22 repairs them, the most frequent first: find what depends on time or chance, and don't loosen the limit. Delete nothing here; close the issue when none is left, and the next one opens a new issue." --jq .number)
fi
if [ -n "${ONCE:-}" ]; then
  said='' page=1
  while more=$(gh api "repos/$GITHUB_REPOSITORY/issues/$number/comments?per_page=100&page=$page" --jq '.[].body') && [ -n "$more" ]; do said+="$more"$'\n'; page=$((page + 1)); done
  lines=$(grep -vxFf <(printf '%s' "$said" | grep .) <<< "$lines") || exit 0
fi
body="$1, on ${GITHUB_SHA:0:9} ([run](https://github.com/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID)):

\`\`\`
$lines
\`\`\`"
gh api "repos/$GITHUB_REPOSITORY/issues/$number/comments" -f body="$body" --jq .html_url

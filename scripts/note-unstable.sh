#!/usr/bin/env bash
# Writes tests that depend on luck or on the speed of the machine into one open issue, a comment for each run. Used by ci.yml and slow-tests.yml.
# Usage: note-unstable.sh "What happened" "test: why | test: why"    (GH_TOKEN with issues: write, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_SHA)
# With nothing in the second argument it does nothing. ONCE=1 leaves out the lines that the issue has already. OWN_ISSUE=1: not among the tests, where nobody saw it, but in an open issue that is called as the first argument.
set -euo pipefail
lines=$(sed 's/ | /\n/g; s/`//g' <<< "$2" | sed 's/^[ |]*//; s/[ |]*$//; /^$/d')
[ -n "$lines" ] || exit 0
title='Tests that depend on luck or on a fast machine'
about="Each comment is one run. T22 repairs them, the most frequent first: find what depends on time or chance, and don't loosen the limit. Delete nothing here; close the issue when none is left, and the next one opens a new issue."
if [ -n "${OWN_ISSUE:-}" ]; then
  title=$1
  about="Each comment is one run. Close the issue when a later run on main is without it; the next one opens a new issue."
fi
number=$(gh api "repos/$GITHUB_REPOSITORY/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100" --jq "[.[] | select(.title == \"$title\")][0].number // empty")
if [ -z "$number" ]; then
  number=$(gh api "repos/$GITHUB_REPOSITORY/issues" -f title="$title" -f body="$about" --jq .number)
fi
if [ -n "${ONCE:-}" ]; then
  lines=$(grep -vxFf <(gh api --paginate "repos/$GITHUB_REPOSITORY/issues/$number/comments?per_page=100" --jq '.[].body') <<< "$lines") || exit 0
fi
body="$1, on ${GITHUB_SHA:0:9} ([run](https://github.com/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID)):

\`\`\`
$lines
\`\`\`"
gh api "repos/$GITHUB_REPOSITORY/issues/$number/comments" -f body="$body" --jq .html_url

#!/usr/bin/env bash
# Writes tests that depend on luck or on the speed of the machine into one open issue, a comment for each run. Used by ci.yml and slow-tests.yml.
# Usage: note-unstable.sh "What happened" "test: why | test: why"    (GH_TOKEN with issues: write, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_SHA)
set -euo pipefail
title='Tests that depend on luck or on a fast machine'
body="$1, on ${GITHUB_SHA:0:9} ([run](https://github.com/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID)):

\`\`\`
$(sed 's/ | /\n/g; s/`//g' <<< "$2" | sed '/^[ |]*$/d')
\`\`\`"
number=$(gh api "repos/$GITHUB_REPOSITORY/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100" --jq "[.[] | select(.title == \"$title\")][0].number // empty")
if [ -z "$number" ]; then
  number=$(gh api "repos/$GITHUB_REPOSITORY/issues" -f title="$title" -f body="Each comment is one run. T22 repairs them, the most frequent first: find what depends on time or chance, and don't loosen the limit. Delete nothing here; close the issue when none is left, and the next one opens a new issue." --jq .number)
fi
gh api "repos/$GITHUB_REPOSITORY/issues/$number/comments" -f body="$body" --jq .html_url

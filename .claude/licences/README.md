# Where the review skill and the reviewers come from

Copies, so that every session has them without installing anything. Used while building the game; not part of it.

- `skills/review-own-change/`: from [Mudlet](https://github.com/Mudlet/Mudlet/tree/development/.agents/skills/review-own-change), commit 975015f5, GPL-2.0-or-later (the text beside it is version 3, as Mudlet ships it), unchanged.
- `agents/*.md` and `commands/review-pr.md`: the plugin [pr-review-toolkit](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/pr-review-toolkit) 1.0.1 by Anthropic, commit c9308d8f, Apache-2.0.
  The agents are unchanged. In the command one line was taken out (`allowed-tools`): it let the command run any shell command without asking.

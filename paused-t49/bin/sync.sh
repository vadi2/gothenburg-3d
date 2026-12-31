# copy my branch's changes into the test worktree that has #970 too
S=/tmp/claude-0/s/646766523543/scratchpad; cd /home/user/gothenburg-3d; git add -N .; git diff origin/main --binary > $S/mine.patch
cd $S/both && git reset -q --hard HEAD && git clean -fdq src tests; git apply --3way $S/mine.patch && npx vite build 2>&1 | grep -iE "error|built" 

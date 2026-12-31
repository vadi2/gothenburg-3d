import subprocess,re,os,json
S='/tmp/claude-0/s/955136484480/scratchpad'; os.chdir(S+'/w45')
sh=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True)
line=[l.strip() for l in open(S+'/run45.log') if l.startswith('Tests: all')]; assert line,'no pass'
sha=re.search(r'on ([0-9a-f]{7,})',line[-1])[1]; head=sh('git rev-parse HEAD').stdout.strip(); assert head.startswith(sha[:8]),(sha,head)
sh('git fetch -q origin main'); m=sh('git merge-tree --write-tree --name-only HEAD origin/main'); assert m.returncode==0,'CONFLICT '+m.stdout[-800:]
b=open(S+'/pr45b.md').read().replace('TESTLINE',line[-1]); assert 'REVIEWLAST' not in b
open(S+'/pr45f.md','w').write(b); print(sh('git push origin HEAD:refs/heads/claude/t46-stora-katrinelund').stderr[-200:])
r=sh(f'gh api repos/vadi2/gothenburg-3d/pulls -f title="Stora Katrinelund\'s yard, avenue and terrace, Wieselgrensplatsen\'s paved tram loop (T46)" -f head=claude/t46-stora-katrinelund -f base=main -F body=@{S}/pr45f.md --jq .number'); print(r.stdout,r.stderr)
n=r.stdout.strip(); print(sh(f'gh api -X PUT repos/vadi2/gothenburg-3d/pulls/{n}/ccr/auto_merge -f merge_method=squash').stdout[:200])

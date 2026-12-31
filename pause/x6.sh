S=$PWD
(cd cornwt; npx vite build --sourcemap --outDir $S/builds/x3 --emptyOutDir 2>&1 | tail -1; node scripts/bake.mjs $S/builds/x3 2>&1 | tail -1)
timeout 1500 node unfoldms.mjs x3
s(){ awk -v n="$1" '{split($3,a,"/"); if($3~/^[0-9.]+\/[0-9.]+$/){n1++;s+=a[1];if(a[1]>m)m=a[1];if(a[1]>100)h++}} /garbage/&&$3~/\//{split($3,a,"/");gs+=a[1];g++;if(a[1]>gm)gm=a[1]} END{print n,"slow",n1,"sum",s,"max",m,"over100",h+0,"| garbage frames",g+0,"ms",gs+0,"longest",gm+0}' <(sed -E 's/^up +/up_/' $1); }
for i in 1 2 3; do for b in x0 x3; do timeout 1200 node tour.mjs $b standard 40 > tourz-$b-$i.log 2>&1; s tourz-$b-$i.log; grep upload tourz-$b-$i.log; done; done
timeout 900 node mem.mjs builds/x3
for b in x0 x3 x3; do timeout 900 node pin.mjs $b cinematic; cp pm/pin-hjalmar-c-$b.png hj/pin-$b-$(date +%s).png; done
echo ALLDONE

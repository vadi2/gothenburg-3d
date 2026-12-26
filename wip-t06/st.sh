s(){ awk -v n="$1" '{split($3,a,"/"); if($3~/^[0-9.]+\/[0-9.]+$/){n1++;s+=a[1];if(a[1]>100)h++;if(a[1]>100&&$2!="garbage")k++}} END{print n,n1,"sum",s,"over100",h+0,"without garbage",k+0}' $1; }
for r in 3 4 5; do for b in me3t me0; do node tourpk.mjs $b standard 40 > tour-mem-$b-$r.log 2>&1; s tour-mem-$b-$r.log; done; done; grep -h ^PK tour-mem-me3t-3.log | cut -c1-3500

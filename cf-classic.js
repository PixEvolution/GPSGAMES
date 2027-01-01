/* CARPG — Redline Digital. The classics: cars and trucks from 1946 to 1983, from before the big table of cf-cars.js begins.
   One line for each: make | model | years | class | drive | engines (liters/cylinders/horsepower, M manual A automatic, x how much more this one is worth) | price new and value today in thousands of
   dollars, for a nice one | mpg | length, width, height, wheelbase in cm | outline | face | tail lamps | what stands out | weight in lb.
   Sizes, engines and weights are the makers' numbers from general knowledge, rounded. Power is what reaches the road in today's way of counting, so lower than the old brochures said. Values are estimates.
   Outlines: shapes of those years, drawn for this game. No badges or logos. vin: no black strips, chrome instead. ct: a chrome line along the side. ww: whitewall tires. fin: tail fins. tt: two colors. st: stripes.
   The game runs without this file. */
(()=>{'use strict';
const D={
 fat:{as:'coupe',n:2,l:[23.4,3.2,4],a:[{x:[26.4,93.6],r:8.4,b:'6,37.4,2.4/3.4,32,3/4.2,26,4,.6/9,19.4,5,.8/24,15.2,6,.8/38,8.2,9,1/56,7.6,7,.8/66.6,17.4,2.2,.3/101,17.8,6,.9/113,21.4,4,.7/116.8,27.6,2.4/116.6,34,1.8/114.6,37.4,2',w:'31,16.4,1.4/39.6,10.4,4,.4/54.4,9.8,3.4,.3/63.6,17.6,.9',p:[42.4],k:[24,38,56,66.6]},null,null]},
 five:{as:'sedan',l:[20.4,6,3.4],a:[{x:[27.4,94],r:8.1,b:'5,37.2,1.8/3.2,31.6,1.8/3.2,26,1.8/4.2,18.8,1.8,.3/26,18.2,2.6,.3/34.4,8.6,5,.7/57,8,5.4,.6/67.6,18,1.8,.2/108,18.8,3,.5/115.6,20.8,1.8/117,26,1.6/116.8,33.6,1.6/114.8,37.2,1.8',w:'29.4,17.2,1/36.6,10.4,2.6,.2/55.6,10,2.6,.2/64.6,18.2,.8',p:[48,33.8],k:[26,34.4,57,67.6]},null,null]},
 finc:{as:'large',l:[20.8,5.6,4],a:[{x:[30,94],r:7.6,b:'4.6,36.8,1.6/2.8,31,1.6/2.4,25.4,1.4/3,19.6,1.4,.2/29,19.4,2.4,.3/36.4,10.2,4.2,.5/60,9.6,4.6,.5/70,19.2,1.6,.2/110,20,2.6,.4/116.4,21.6,1.6/117.6,26.6,1.4/117,33.4,1.4/115.2,36.8,1.6',w:'31.6,18.4,1/38.4,11.8,2.4,.2/58.8,11.4,2.4,.2/67,19.4,.8',p:[51,36.8],k:[29,36.4,60,70]},null,null]},
 fsz:{as:'large',l:[21.4,4.4,7],a:[{x:[29.6,94],r:7.5,b:'4.6,36.8,1.3/2.8,31,1.1/2.6,26,1.1/3.6,20,1.4,.2/29,19.2,2,.2/37,10.4,3.6,.3/60,10,3.6,.3/71.4,19.2,1.5,.1/112,20.6,1.6,.2/116.8,21.8,1.1/117.6,26.4,1/117,33.4,1.1/115.2,36.8,1.3',w:'32.6,18.5,.9/39.2,12.1,2/58.8,11.8,1.9/67.8,19.6,.8',p:[51,36.8],k:[29,37,60,71.4]},null,null]},
 fszw:{as:'wagon',l:[20.6,6,3.4],a:[{x:[29.6,94],r:7.5,b:'4.6,36.8,1.3/2.8,31,1.1/2.8,26,1.1/3.8,18.8,1.4,.1/10,9.8,2.6,.2/13,8.9,1.8/60,8.5,4,.3/71.4,18.8,1.5,.1/112,20.4,1.6,.2/116.8,21.6,1.1/117.6,26.4,1/117,33.4,1.1/115.2,36.8,1.3',w:'8.4,17.9,.9/12.6,10.7,1.6/58.8,10.3,2/67.8,19.1,.8',p:[51,33],k:[4.4,10.6,60,71.4]},null,null]},
 mus:{as:'muscle',n:2,l:[21.4,4,8],a:[{x:[27,94.6],r:7.9,b:'5,36.6,1.4/2.8,31,1.2/2.6,25,1.2/3.6,20.2,1.6,.2/24,19,3,.3/40,10.9,5.4,.5/57,10.5,4,.3/69,19.4,1.6,.2/108,21,2,.3/115.8,22,1.2/117.4,26,1/116.8,33,1.2/115,36.6,1.4',w:'34,18.6,1/42.6,12.7,2.6,.2/55.4,12.3,2.2,.1/65,19.9,.8',p:[44.4],k:[24,40,57,69]},null,null]},
 fbk:{as:'muscle',n:2,l:[21.4,4,8],a:[{x:[26.6,95],r:7.9,b:'5,36.6,1.4/3,31,1.2/2.8,25,1.2/4,20.2,1.6,.2/13,18.8,3,.4/42,10.9,9,.9/56,10.6,4,.3/68.6,19.4,1.6,.2/109,21,2,.3/116,22,1.2/117.6,26,1/116.8,33,1.2/115,36.6,1.4',w:'36.4,18.4,1.2/46,12.8,3,.2/54.4,12.4,2.2,.1/64.6,19.9,.8',p:[46.6],k:[13,42,56,68.6]},null,null]},
 pony:{as:'muscle',n:2,l:[21.4,4.6,3.4],a:[{x:[25.4,95.4],r:8,b:'5,36.8,1.3/3.2,31,1.1/3,26,1.1/4.2,20.2,1.4,.2/25,19.2,2,.2/34,10.7,3.4,.3/54,10.2,3.4,.3/65.4,19,1.5,.1/110,20.8,1.8,.2/116,22,1.1/117.4,26,1/116.8,33.4,1.1/115,36.8,1.3',w:'31,18.6,.9/36.4,12.4,1.9/52.6,12,1.8/61.6,19.5,.8',p:[40],k:[25,34,54,65.4]},null,null]},
 gen2:{as:'muscle',n:2,l:[21.8,3.8,7],a:[{x:[26.6,94.6],r:8.3,b:'5.4,36.8,1.5/3.2,31.4,1.3/3.2,25.8,1.4/5,20.6,1.8,.3/19,19,4,.5/43,10.8,8,.8/56,10.6,4.6,.4/68.4,19.8,1.8,.2/104,21.2,4,.5/114.6,23.4,2/117.4,28,1.4/116.8,33.6,1.4/114.6,36.8,1.5',w:'37.4,18.9,1.1/46.4,12.8,3,.2/54.6,12.6,2.2,.1/64.2,20.4,.8',p:[47.2],k:[19,43,56,68.4]},null,null]},
 vc2:{as:'sports',n:2,l:[21.6,4,6],a:[{x:[27,92.6],r:8.9,b:'6,36.4,1.4/3.6,31,1.6/3.4,26,2/5.6,20.6,2.4,.4/15,18,5,.8/42,10.2,10,1.2/55,10.2,4.6,.4/66,19,1.8,.2/86,17.8,8,.6/108,21,5,.5/116.8,25,1.6/117.6,28.6,1/115.4,33,1.6/112,36.4,1.6',w:'36,18.4,1.2/45.6,12.2,3.4,.3/53.4,12.1,2,.1/62,19.5,.8',p:[45.4],k:[15,42,55,66]},null,null]},
 vc3:{as:'sports',n:2,l:[21,4,6],a:[{x:[28.4,92.6],r:9,b:'6,36.2,1.4/3.4,31,1.2/3,24,1.4/4.6,18.8,1.6,.3/24,19,5,.5/40,10.6,6,.7/54.6,10.4,4,.4/65.6,19.6,1.8,.2/88,17.6,9,.8/108,22,6,.6/117.2,27,1.6/117.4,30.4,1/113,36.2,1.6',w:'40,18.7,1/44.6,12.6,2.2,.2/53,12.4,2,.1/61.6,19.9,.8',p:[46],k:[24,40,54.6,65.6]},null,null]},
 etyp:{as:'sports',n:2,l:[22.6,3.2,7],a:[{x:[24.4,92],r:8.5,b:'8,34.6,2.4/4.4,29.6,2.4/6,24.6,3/15,19.8,5,.6/33,11.6,9,1.2/46,10.4,5,.6/57.6,18.6,2,.2/82,17,10,.8/106,19.8,7,1/116.4,25,2.6/116.8,30.4,2/112,36.2,2.4',w:'26,18.2,1.4/36.4,12.6,3.6,.4/45,12.4,2,.2/53.6,19,.8',p:[37.6],k:[15,33,46,57.6]},null,null]},
 zfst:{as:'coupe',n:2,l:[21.6,3.6,6],a:[{x:[24.6,93.6],r:8.3,b:'6,36.8,1.6/3.8,31,1.4/4,25.4,1.5/6.4,19.6,2,.4/13,17.2,4,.6/38,10,9,1/50.4,9.8,4,.4/63,19,1.8,.2/104,20.8,5,.6/115.6,24.6,2/117.2,29,1.2/115,36.8,1.6',w:'29,18.1,1.2/40,11.9,3,.3/49,11.7,2,.1/59,19.4,.8',p:[40.6],k:[13,38,50.4,63]},null,null]},
 dmc:{as:'sports',n:2,l:[22.4,5,7],a:[{x:[25.6,92.4],r:8.6,b:'6,37.6,1.6/3.6,32,1.4/3.4,26,1.4/4.4,18.4,1.2,.1/9,17,2,.3/42,9.2,9,.8/55,9.4,4,.4/73,19.6,2.4,.3/108,22.6,2,.2/116,24.4,1.2/117.6,28.6,1/116.6,34,1.2/114.6,37.6,1.6',w:'31,17.4,1.4/43,11.4,4,.3/53.6,11.3,2,.1/67.4,20,.8',p:[44.6],k:[9,42,55,73]},null,null]},
 bus1:{as:'pvan',n:2,sl:1,l:[21.6,5,2],a:[{x:[27,91],r:7,b:'5,37.6,2/3.4,32,2/3.4,20,2/5,6.4,3,.3/10,3.4,3.4,.3/101,3.2,4.4,.4/110,7,3,.3/114,18.4,1.6,.2/117,24,3,.5/117,33,2/115,37.6,2',w:'8,16.8,1/9,7.6,1.6/103,7.4,1.8/107.6,17.2,.9',p:[84,58,33],k:[4.4,8,102,114]},null,null]},
 step:{as:'truck',bed:1,n:2,l:[21.6,4.4,2.4],a:[T0('4,36,1.2/2.8,31,1/2.8,26,1/3.4,19,1/47.4,18.8,.5/48.4,9,4,.6/52.4,5.6,4,.5/65.4,5.4,5,.6/73.6,15.2,1.8,.2/104,16.2,6,.9/113.4,21.4,4,.6/116,28,2/116,33,1.4/114,36,1.4','52.4,14.8,1/53.6,8,2.2,.2/63.8,7.8,2.6,.2/69.8,15.4,.9',[47.4,49.2,65.4,73.6],[25,94.4],8.4),null,null]},
 cten:{as:'truck',bed:1,n:2,l:[20.4,6,2.2],a:[T0('3.8,35.8,1/2.6,31,.8/2.6,27,.7/3,18.8,.8/51.4,18.6,.4/52,8.4,2.6,.2/54.6,6.2,2.4,.2/67.6,6,3,.2/76.6,16.6,1.4,.1/110.4,18,2,.3/115.6,19.8,1.2/116.8,24.6,.9/116.8,33,1/115,35.8,1','54.8,16.8,.8/55.4,8.5,1.4/66,8.3,1.8/72.6,17,.7',[51.4,52.6,67.6,76.6],[25,95],8),null,null]}};
function T0(b,w,k,x,r){return{x:x||[25,95.5],r:r||7.9,b,w,p:[],k}}
/* The cabin of a car of those years is about as long as its hood, and the glass starts a good two feet behind the front wheel. Where it goes for each of them: foot of the back glass, roof at the back, roof at the front, foot of the windshield */
const CAB={fat:[24,37,66,79],five:[25,34,69,81],finc:[31,40,70,82],fsz:[31,40,70,82],fszw:[4.4,10.6,70,82],mus:[25,42,67.4,80.4],fbk:[13,44,66.6,79.6],pony:[24,35,65,77.4],gen2:[18,44,65,78],vc2:[15,43,62,73.4],vc3:[25,43,61.6,73],etyp:[15,36,54,66],zfst:[11,38,58.6,72],dmc:[9,43,62,80],step:[46,47.8,71.4,80.6],cten:[49.4,50.6,71.4,81.4]},BM=118;
for(const n in CAB)for(const q of D[n].a)if(q){const A=[0,...q.k,BM],B=[0,...CAB[n],BM],f=x=>{x=+x;if(x<=0||x>=BM)return x;let i=1;while(x>A[i])i++;return+(B[i-1]+(x-A[i-1])*(B[i]-B[i-1])/(A[i]-A[i-1])).toFixed(1)},g=s=>s.split('/').map(p=>{const v=p.split(',');v[0]=f(v[0]);return v.join(',')}).join('/');q.b=g(q.b);q.w=g(q.w);q.p=q.p.map(f);q.k=CAB[n].slice()}
/* the same bodies with two doors */
D.five2=Object.assign({},D.five,{as:'coupe',n:2,a:D.five.a.map(q=>q&&Object.assign({},q,{p:[46]}))});D.fsz2=Object.assign({},D.fsz,{as:'coupe',n:2,a:D.fsz.a.map(q=>q&&Object.assign({},q,{p:[49]}))});D.finc2=Object.assign({},D.finc,{as:'coupe',n:2,a:D.finc.a.map(q=>q&&Object.assign({},q,{p:[49]}))});
D.brnc=Object.assign({},window.CFGENS?CFGENS.D.sqs:{},{n:2});if(window.CFGENS)D.brnc.a=CFGENS.D.sqs.a.map(q=>q&&Object.assign({},q,{p:[48]}));
const T=`Ford|Super Deluxe Coupe|1946-1948|0|R|3.9/8/85M|20|28|15|498 185 175 290|fat|round|oval|vin ct ww|3250
Chevrolet|Fleetline|1946-1948|0|R|3.5/6/75M|18|24|16|502 185 168 295|fat|round|oval|vin ct ww|3240
Mercury|Eight Coupe|1949-1951|0|R|4.2/8/95M|27|48|14|525 195 162 300|fat|round|oval|vin ct ww|3430
Hudson|Hornet|1951-1953|1|R|5.0/6/125MA|35|55|14|526 197 153 315|fat|round|oval|vin ct ww|3600
Ford|Custom|1949-1951|1|R|3.9/8/85M 3.7/6/80M|20|25|16|500 185 158 290|five|round|oval|vin ct ww|3100
Chevrolet|Styleline Deluxe|1949-1952|1|R|3.5/6/80MA|19|22|16|502 188 167 292|five|round|oval|vin ct ww|3150
Chevrolet|210|1953-1957|1|R|3.9/6/105M 4.3/8/135M@1955-1957|21|32|16|498 188 154 292|five|round|vert|vin ct ww tt|3200
Chevrolet|Bel Air|1955-1957|0|R|4.3/8/140MA 4.6/8/185MAx1.15@1957-1957|24|62|14|500 188 153 292|five2|round|vert|vin ct ww tt fin|3300
Ford|Fairlane Victoria|1955-1956|0|R|4.5/8/150MA 4.8/8/165A|24|40|14|504 193 153 293|five2|round|dot|vin ct ww tt|3350
Ford|Thunderbird|1955-1957|28|R|4.8/8/165MA 5.1/8/190MA@1956-1957|33|45|14|445 178 132 259|convert|round|dot|vin ct ww|3100
Plymouth|Fury|1956-1958|0|R|5.2/8/220MA 5.7/8/235Ax1.2@1958-1958|32|85|13|523 198 145 300|finc2|round4|vert|vin ct ww fin|3600
Dodge|Coronet Lancer|1955-1957|1|R|5.2/8/175MA|28|38|13|538 198 155 305|five|round|vert|vin ct ww tt fin|3600
Chrysler|300C|1957-1959|1|R|6.4/8/300A|54|110|11|557 200 139 320|finc2|round4|vert|vin ct ww fin|4300
DeSoto|Firesweep|1957-1959|1|R|5.3/8/190A|30|38|12|548 198 142 310|finc|round4|dot|vin ct ww fin tt|3800
Buick|Roadmaster|1949-1953|1|R|5.2/8/130A|36|34|12|540 203 161 321|five|round|dot|vin ct ww|4250
Buick|Special|1954-1958|1|R|4.3/8/140MA 6.0/8/190A@1957-1958|29|33|13|530 196 152 310|five|round|vert|vin ct ww tt fin|3750
Oldsmobile|Rocket 88|1954-1957|1|R|5.3/8/165A 6.1/8/220Ax1.1@1957-1957|29|36|13|525 196 154 310|five|round|oval|vin ct ww tt|3800
Pontiac|Star Chief|1955-1957|1|R|4.7/8/150A 5.7/8/200A@1957-1957|28|34|13|535 191 153 315|five|round|oval|vin ct ww tt|3700
Studebaker|Golden Hawk|1956-1958|0|R|4.7/8/190A 5.8/8/190A@1956-1956|34|38|14|518 179 143 306|finc2|round|vert|vin ct ww fin|3400
Nash|Metropolitan|1954-1962|27|R|1.5/4/50M|16|18|33|380 156 138 216|five2|round|oval|vin ct ww tt|1850
Chevrolet|Impala|1958-1960|1|R|4.6/8/165MA 5.7/8/220MAx1.3|27|52|13|535 203 141 302|finc2|round4|slim|vin ct ww fin|3650
Cadillac|Coupe de Ville|1957-1960|1|R|6.0/8/250A 6.4/8/260A@1959-1960|54|78|11|570 203 141 330|finc2|round4|dot|vin ct ww fin|4700
Cadillac|Eldorado Seville|1959-1960|1|R|6.4/8/280A|77|165|11|572 204 140 330|finc2|round4|dot|vin ct ww fin|4900
Ford|Galaxie 500|1959-1964|1|R|4.8/8/155MA 5.8/8/190A 6.4/8/260Mx1.5@1961-1963|26|30|14|532 203 140 302|fsz2|round4|dot|vin ct ww|3700
Ford|Galaxie 500 Sedan|1965-1970|1|R|4.7/8/155A 5.9/8/190A|25|18|14|540 200 141 302|fsz|round4|vert|vin ct ww|3700
Chevrolet|Impala SS|1961-1964|1|R|5.4/8/210MA 4.6/8/155A 6.7/8/310Mx1.5|27|58|13|533 201 140 302|fsz2|round4|round|vin ct ww|3550
Chevrolet|Impala Sport Coupe|1965-1970|1|R|5.4/8/210A 5.7/8/200A@1969-1970 7.0/8/290MAx1.4@1966-1969|26|34|13|543 203 138 302|fsz2|round4|round|vin ct|3850
Chevrolet|Biscayne|1961-1969|1|R|3.8/6/115M 4.6/8/155MA|21|20|15|535 201 142 302|fsz|round4|round|vin|3500
Chevrolet|Caprice Classic|1971-1976|1|R|5.7/8/155A 7.4/8/215A|28|15|12|565 202 138 309|fsz|round4|bar|vin ct ww|4350
Pontiac|Bonneville|1961-1968|1|R|6.4/8/250A 6.6/8/260A@1967-1968|30|29|12|555 200 140 312|fsz2|round4b|slim|vin ct ww|4000
Pontiac|Catalina|1960-1970|1|R|6.4/8/220MA|26|24|13|540 200 140 305|fsz|round4b|slim|vin ct|3800
Buick|Riviera|1963-1965|0|R|6.6/8/260A 7.0/8/270Ax1.15|42|52|12|528 190 135 297|mus|round4|bar|vin ct|4000
Buick|Electra 225|1961-1970|1|R|6.6/8/260A 7.0/8/270A@1967-1970|40|27|11|565 203 142 320|fsz|round4|bar|vin ct ww|4350
Oldsmobile|Toronado|1966-1970|0|F|7.0/8/300A 7.5/8/300A@1968-1970|42|27|12|536 199 134 302|fbk|pop|slim|vin|4500
Oldsmobile|Delta 88|1965-1976|1|R|5.7/8/190A 7.0/8/235A|27|17|13|555 203 139 312|fsz|round4|vert|vin ct ww|4100
Lincoln|Continental|1961-1969|1|R|7.0/8/245A 7.5/8/270A@1966-1969|57|40|11|545 200 137 320|fsz|round4|slim|vin ct ww|5100
Lincoln|Continental Mark V|1977-1979|1|R|6.6/8/165A 7.5/8/205A@1977-1978|55|19|12|585 203 135 306|lbox2|vhid|vert|vin ct ww|4750
Cadillac|DeVille|1961-1970|1|R|6.4/8/260A 7.0/8/270A@1964-1967 7.7/8/290A@1968-1970|50|27|11|567 203 141 329|fsz|round4|vert|vin ct ww|4700
Cadillac|Eldorado|1967-1978|0|F|7.0/8/270A@1967-1967 7.7/8/290A@1968-1969 8.2/8/215A@1970-1978|58|23|10|565 203 136 313|lbox2|round4|vert|vin ct ww|4950
Chrysler|Newport|1965-1976|1|R|6.3/8/200A|26|16|12|562 202 142 315|fsz|round4|bar|vin ct|4150
Chrysler|Imperial|1961-1968|1|R|6.8/8/260A 7.2/8/270A@1966-1968|56|33|11|578 207 144 328|fsz|round4|round|vin ct ww|4900
Plymouth|Fury III|1965-1972|1|R|5.2/8/160A 6.3/8/220A|25|18|14|545 200 142 302|fsz|round4|bar|vin ct|3850
Dodge|Polara|1965-1973|1|R|6.3/8/200A 7.2/8/280Ax1.3|25|18|13|557 202 142 310|fsz|round4|bar|vin ct|3900
AMC|Ambassador|1965-1974|1|R|5.3/8/180A 5.9/8/195A|25|15|14|525 195 142 300|fsz|round4|bar|vin ct|3700
Chevrolet|Corvair Monza|1960-1969|0|R|2.4/6/85MA 2.7/6/95MA@1964-1969|20|17|22|457 174 130 274|pony|round4|round|vin ct|2500
Chevrolet|Chevy II Nova|1962-1967|0|R|3.2/6/100MA 4.6/8/155MA 5.4/8/240Mx1.8@1966-1967|20|31|17|465 180 139 279|pony|round|vert|vin ct|2800
Chevrolet|Nova SS|1968-1974|0|R|5.7/8/220MA 5.0/8/150A 6.5/8/300Mx1.9@1968-1970|22|38|15|482 184 133 282|mus|round|vert|vin sc|3250
Ford|Falcon|1960-1970|0|R|2.4/6/75MA 3.3/6/95A 4.7/8/155MAx1.4@1963-1970|18|19|21|461 178 138 278|pony|round|dot|vin ct|2600
Ford|Maverick|1970-1977|0|R|2.8/6/80MA 4.1/6/90A 4.9/8/135MAx1.3|17|15|20|456 179 135 262|pony|round|vert|vin|2750
Plymouth|Valiant|1960-1976|0|R|3.7/6/100MA 5.2/8/145A|18|14|19|475 178 139 274|fsz|round|vert|vin ct|2850
Dodge|Dart Swinger|1967-1976|0|R|5.2/8/150MA 3.7/6/100A 5.6/8/230MAx1.9@1968-1972|20|26|17|497 177 137 282|pony|round|slim|vin ct|3100
AMC|Hornet|1970-1977|0|R|3.8/6/95MA 5.0/8/140A|18|14|18|455 180 132 274|pony|round|vert|vin|2850
AMC|Gremlin|1970-1978|27|R|3.8/6/95MA 5.0/8/140MAx1.3@1972-1976|17|16|19|410 179 132 244|golf|round|vert|vin|2750
Ford|Pinto|1971-1980|27|R|2.0/4/80M 2.3/4/85MA@1974-1980|15|11|24|415 176 127 240|fast|round|slim|vin|2250
Chevrolet|Vega|1971-1977|27|R|2.3/4/80MA|16|12|23|431 166 130 246|fast|round|slim|vin|2400
Ford|Mustang|1964-1966|0|R|4.7/8/170MA 3.3/6/95MAx.75 4.7/8/220Mx1.35|22|40|16|461 173 130 274|pony|ponyr|tri|vin|2800
Ford|Mustang Fastback|1965-1970|0|R|4.7/8/170MA 5.8/8/220MAx1.1@1969-1970 6.4/8/265MAx1.3@1967-1969|24|65|14|470 180 131 274|fbk|ponyr|tri|vin st|3100
Ford|Mustang Boss 302|1969-1970|0|R|4.9/8/260M|31|98|13|476 182 128 274|fbk|ponyr|tri|vin st sp1|3250
Ford|Mustang Mach 1|1969-1973|0|R|5.8/8/240MA 7.0/8/300MAx1.5@1969-1971|28|58|12|478 183 128 276|fbk|ponyr|tri|vin sc st|3500
Ford|Mustang II|1974-1978|27|R|2.3/4/85MA 4.9/8/135MAx1.3@1975-1978|19|12|20|445 178 127 244|pony|round|tri|vin|2800
Shelby|GT350|1965-1968|0|R|4.7/8/270M|38|290|13|461 173 130 274|fbk|ponyr|tri|vin st sc|2850
Shelby|GT500|1967-1970|0|R|7.0/8/320MA|40|215|10|474 180 130 274|fbk|ponyr|tri|vin st sc sp1|3400
Shelby|Cobra 427|1965-1967|28|R|7.0/8/410M|65|1450|9|396 173 124 229|convert|round|round|vin st sc w6|2350
Chevrolet|Camaro|1967-1969|0|R|5.4/8/210MA 5.7/8/235MAx1.15 3.8/6/115MAx.75|23|48|15|472 185 130 274|pony|round|slim|vin|3050
Chevrolet|Camaro SS 396|1967-1969|0|R|6.5/8/300MA|28|78|12|472 185 130 274|pony|round|slim|vin st sc|3450
Chevrolet|Camaro Z28 1st gen|1967-1969|0|R|4.9/8/270M|29|92|13|472 185 130 274|pony|round|slim|vin st sp1|3250
Chevrolet|Camaro 2nd gen|1970-1981|0|R|5.7/8/165MA 5.0/8/135A|24|26|16|483 189 125 274|gen2|round|round|vin|3450
Chevrolet|Camaro Z28|1970-1981|0|R|5.7/8/260M@1970-1972 5.7/8/180MAx.7|28|48|14|483 189 125 274|gen2|round|round|vin st sp1|3500
Pontiac|Firebird 400|1967-1969|0|R|6.6/8/260MA|27|56|12|480 184 131 275|pony|round4b|slim|vin sc|3350
Pontiac|Firebird Trans Am|1970-1981|0|R|6.6/8/185MA 7.5/8/250MAx1.7@1971-1974 6.6/8/220Mx1.3@1977-1979|28|47|13|495 186 126 275|gen2|round4b|bar|vin sc sp1 w1|3650
Plymouth|Barracuda|1964-1969|0|R|4.5/8/155MA 5.6/8/230MAx1.5@1967-1969|22|34|15|485 180 134 274|fbk|round|vert|vin|3000
Plymouth|'Cuda|1970-1974|0|R|5.6/8/230MA 6.3/8/270MAx1.3@1970-1971 7.0/8/350MAx9@1970-1971|27|74|12|474 190 129 274|mus|round4|bar|vin sc|3500
Dodge|Challenger R/T|1970-1974|0|R|5.6/8/230MA 6.3/8/270MAx1.25@1970-1971 7.2/8/310MAx1.9@1970-1971|28|68|12|486 193 130 279|mus|round4|bar|vin st|3650
AMC|Javelin|1968-1974|0|R|5.6/8/185MA 6.4/8/245MAx1.5@1968-1970|22|27|14|482 183 131 277|fbk|round|bar|vin st|3250
AMC|AMX|1968-1970|28|R|6.4/8/245MA|27|46|13|450 182 131 246|fbk|round|bar|vin st|3250
Mercury|Cougar|1967-1973|0|R|4.7/8/170MA 6.4/8/260MAx1.35@1967-1970|25|27|14|484 181 132 282|mus|pop|bar|vin ct|3250
Chevrolet|Chevelle Malibu|1964-1972|2|R|5.0/8/155A 5.4/8/210MA 5.7/8/190A@1969-1972|22|32|15|500 192 135 290|mus|round4|bar|vin ct|3250
Chevrolet|Chevelle SS 396|1966-1970|2|R|6.5/8/290MA|28|68|12|500 193 134 289|mus|round4|bar|vin st sc|3650
Chevrolet|Chevelle SS 454|1970-1972|2|R|7.4/8/340MA|31|98|10|502 192 134 284|mus|round4|round|vin st sc|3800
Chevrolet|El Camino SS|1964-1972|22|R|5.4/8/210MA 6.5/8/290MAx1.5@1966-1970|25|42|14|526 193 138 295|cten|round4|bar|vin ct|3500
Chevrolet|Monte Carlo|1970-1977|2|R|5.7/8/175A 7.4/8/270MAx1.5@1970-1975|26|24|13|540 197 134 295|mus|round|vert|vin ct ww|3900
Pontiac|GTO|1964-1972|2|R|6.4/8/260MA@1964-1966 6.6/8/270MA@1967-1972|28|66|12|512 190 134 290|mus|round4b|slim|vin sc|3600
Pontiac|GTO Judge|1969-1971|2|R|6.6/8/300MA|30|115|11|513 192 133 284|mus|pop|slim|vin st sc sp2|3650
Pontiac|Grand Prix|1969-1977|2|R|6.6/8/240A 7.0/8/270Ax1.1@1969-1970|32|22|12|535 196 134 300|mus|round4b|bar|vin ct|3950
Oldsmobile|442|1964-1971|2|R|6.6/8/260MA@1965-1967 7.5/8/300MA@1968-1971|28|62|11|515 193 134 290|mus|round4|vert|vin st sc|3650
Oldsmobile|Cutlass Supreme|1966-1977|2|R|5.7/8/180A|24|24|14|525 194 135 285|mus|round4|vert|vin ct ww|3600
Buick|Skylark GS 455|1970-1972|2|R|7.5/8/310MA|29|62|10|514 193 135 284|mus|round4|bar|vin st sc|3600
Dodge|Charger|1968-1970|2|R|6.3/8/230A 5.2/8/160A|26|68|13|528 195 135 297|fbk|pop|round|vin|3700
Dodge|Charger R/T|1968-1970|2|R|7.2/8/305MA 7.0/8/350MAx1.9|32|104|10|528 195 135 297|fbk|pop|round|vin st|3900
Dodge|Charger 3rd gen|1971-1974|2|R|5.2/8/150A 6.3/8/210MA 7.2/8/280MAx1.8@1971-1974|26|36|13|522 196 134 292|mus|pop|bar|vin|3700
Dodge|Super Bee|1968-1971|2|R|6.3/8/260MA|27|66|12|526 195 135 297|mus|round4|bar|vin sc st|3650
Dodge|Coronet 500|1965-1970|2|R|5.2/8/160A 6.3/8/220MA|24|31|14|520 195 137 297|mus|round4|bar|vin ct|3500
Plymouth|Road Runner|1968-1970|2|R|6.3/8/260MA 7.0/8/350MAx2.1 7.2/8/300MAx1.4@1969-1970|26|66|12|515 194 135 295|mus|round4|bar|vin sc|3600
Plymouth|GTX|1967-1971|2|R|7.2/8/305MA|31|72|10|515 194 135 295|mus|round4|bar|vin st sc|3750
Plymouth|Satellite|1965-1974|2|R|5.2/8/155MA|23|28|15|518 194 136 295|mus|round4|bar|vin ct|3400
Plymouth|Duster 340|1970-1973|0|R|5.6/8/230MA|22|44|14|478 182 134 274|mus|round|slim|vin st|3150
Ford|Fairlane GT|1966-1969|2|R|6.4/8/260MA 4.7/8/170A|26|36|13|505 190 137 295|mus|round4|vert|vin st|3400
Ford|Torino GT|1968-1971|2|R|5.8/8/220MA 7.0/8/310MAx1.9|26|40|12|517 192 133 297|fbk|round4|bar|vin st|3600
Ford|Gran Torino Sport|1972-1976|2|R|5.8/8/150A 7.5/8/205Ax1.3|26|26|12|528 201 132 290|fbk|round4|bar|vin|4100
Ford|Ranchero|1967-1976|22|R|5.8/8/165A 4.9/8/140A|22|24|14|530 196 138 290|cten|round4|vert|vin ct|3600
Ford|Thunderbird 3rd gen|1961-1966|0|R|6.4/8/240A 7.0/8/275Ax1.15@1966-1966|42|33|11|521 194 133 287|fsz2|round4|round|vin ct ww|4200
Ford|LTD|1971-1978|1|R|5.8/8/150A 6.6/8/160A 7.5/8/200A|26|13|12|567 202 138 307|fsz|round4|vert|vin ct ww|4350
Chevrolet|Corvette C1|1953-1962|28|R|4.6/8/200MA@1957-1961 5.4/8/240MAx1.1@1962-1962 3.9/6/130A@1953-1955|40|88|14|450 185 131 259|convert|round4|dot|vin ct ww|2950
Chevrolet|Corvette Sting Ray|1963-1967|28|R|5.4/8/250MA 7.0/8/350Mx1.6@1966-1967|41|92|13|445 177 126 249|vc2|pop|round|vin w9|3100
Chevrolet|Corvette Stingray C3|1968-1982|28|R|5.7/8/200MA 7.4/8/290MAx1.5@1970-1974 7.0/8/340Mx2@1968-1969|42|32|14|463 175 122 249|vc3|pop|round|vin w1|3350
Ford|Country Squire|1959-1970|4|R|5.8/8/180A 6.4/8/230A@1964-1970|29|28|12|542 203 145 302|fszw|round4|vert|vin ct wd rk|4200
Ford|LTD Country Squire|1971-1978|4|R|6.6/8/160A 7.5/8/200A|30|18|11|572 203 146 307|fszw|round4|vert|vin ct wd rk|4850
Chevrolet|Nomad|1955-1957|4|R|4.3/8/140MA|28|80|14|502 188 154 292|fszw|round|vert|vin ct ww tt|3400
Chevrolet|Kingswood Estate|1969-1976|4|R|5.7/8/160A 7.4/8/210A|29|20|11|575 203 147 312|fszw|round4|vert|vin ct wd rk|4700
Oldsmobile|Vista Cruiser|1964-1977|4|R|5.7/8/180A|28|24|13|550 195 147 307|fszw|round4|vert|vin ct wd rk|4250
Plymouth|Volare|1976-1980|2|R|3.7/6/95MA 5.2/8/135A|21|9|18|511 185 139 286|lbox|h90|bar|vin ct|3450
Chevrolet|Malibu Classic|1978-1983|2|R|3.8/6/105A 5.0/8/140A 5.7/8/160A|23|13|19|490 182 141 274|lbox|h90|bar|ct|3150
Ford|Fairmont|1978-1983|0|R|2.3/4/88MA 3.3/6/88A 4.9/8/130Ax1.2|19|9|21|495 180 135 268|kbox|h90|bar|ct|2850
Ford|Mustang Fox|1979-1983|27|R|2.3/4/88MA 4.9/8/157MAx1.5@1982-1983|21|13|21|455 176 131 255|fox|h90|vert||2800
Chevrolet|Citation|1980-1983|0|F|2.5/4/90MA 2.8/6/112A|19|7|24|449 173 135 266|kbox|h90|bar||2500
Oldsmobile|Cutlass Supreme Brougham|1978-1983|2|R|5.0/8/140A 3.8/6/110A|25|14|19|508 183 137 274|notch|h90|vert|vin ct ww|3350
Buick|Regal Turbo|1978-1983|2|R|3.8/6/170AT|27|19|18|508 182 138 275|notch|h90|bar|ct|3350
Chevrolet|Monte Carlo 3rd gen|1978-1983|2|R|5.0/8/140A 3.8/6/110A|24|15|19|510 182 137 275|notch|h90|vert|vin ct ww|3250
Cadillac|Seville|1976-1979|2|R|5.7/8/180A|55|14|15|518 182 139 290|lbox|h90|vert|vin ct ww|4350
Dodge|Omni|1978-1983|27|F|1.7/4/70MA 2.2/4/84MA@1981-1983|17|7|28|419 168 135 252|golf|h90|slim||2150
Dodge|Aries K|1981-1983|0|F|2.2/4/84MA|19|6|26|447 174 133 253|kbox|h90|bar||2400
DeLorean|DMC-12|1981-1983|28|R|2.8/6/130MA|78|68|19|427 199 114 241|dmc|h90|boxy|w5|2750
Ford|F-1|1948-1952|22|R|3.7/6/90M 3.9/8/95M|17|34|14|480 193 193 290|step|round|dot|vin w0|3200
Ford|F-100|1953-1960|22|R|3.7/6/100M 4.5/8/140MA@1956-1960|19|38|14|480 195 188 279|step|round|vert|vin ww|3300
Chevrolet|3100|1947-1955|22|R|3.5/6/85M 3.9/6/105M@1954-1955|17|36|15|492 191 183 295|step|round|dot|vin|3250
Chevrolet|Apache|1955-1959|22|R|3.9/6/115M 4.6/8/145MA|19|40|14|472 195 182 290|step|round4|dot|vin ct ww tt|3350
GMC|100|1947-1955|22|R|3.7/6/95M|17|30|15|492 191 183 295|step|round|dot|vin|3300
Dodge|Power Wagon|1946-1968|24|4|3.8/6/85M 4.1/6/105M@1961-1968|30|58|8|505 198 217 320|step|round|dot|vin L40 T40 Ym w0|5100
Ford|F-100 4th gen|1961-1966|22|R|4.8/8/135MA 3.9/6/110M|20|22|14|510 200 180 290|cten|round|vert|vin|3450
Ford|F-100 5th gen|1967-1972|22|R|5.8/8/165MA 4.9/6/120M|22|27|14|520 203 179 292|cten|round|vert|vin ct|3650
Chevrolet|C10|1960-1966|22|R|4.6/8/145MA 3.8/6/110M|20|32|14|500 200 181 292|cten|round4|vert|vin|3550
Chevrolet|C10 Cheyenne|1967-1972|22|R|5.7/8/175MA 5.4/8/170MA 6.6/8/215Ax1.2@1970-1972|22|42|13|510 201 180 292|cten|round|vert|vin ct tt|3750
Chevrolet|K10|1967-1972|24|4|5.7/8/175MA|25|44|11|510 201 190 292|cten|round|vert|vin ct L40 T40 Ya|4250
Chevrolet|C10 Silverado|1973-1983|22|R|5.7/8/165MA 7.4/8/205Ax1.2 4.1/6/100M|25|20|14|540 202 176 334|sq|round|vert|vin ct tt|4000
Chevrolet|K10 Silverado|1973-1983|24|4|5.7/8/165MA|29|28|12|540 202 187 334|sq|round|vert|vin ct tt L40 T40 Ya|4500
Ford|F-150|1975-1979|22|R|5.8/8/160MA 7.5/8/220Ax1.15 4.9/6/115M|25|20|13|536 201 176 338|sq|round|vert|vin ct|4050
Ford|F-250 Highboy|1967-1977|24|4|5.9/8/170M|28|36|11|540 201 200 338|cten|round|vert|vin L40 T50 Ym w0|4700
Dodge|D100|1961-1971|22|R|5.2/8/150MA 3.7/6/100M|20|19|14|500 198 180 290|cten|round|vert|vin|3500
Dodge|Li'l Red Express|1978-1979|22|R|5.9/8/225A|28|36|11|490 202 175 292|sq|round|vert|vin w1 wd|3900
International|Scout II|1971-1980|21|4|5.0/8/135MA 5.6/8/155MA|26|30|12|422 178 167 254|brnc|round|vert|vin|3900
Ford|Bronco|1966-1977|21|4|4.9/8/135MA 2.8/6/85Mx.8@1966-1972|24|72|13|386 174 181 234|brnc|round|dot|vin|3500
Chevrolet|K5 Blazer|1969-1972|21|4|5.7/8/170MA|27|62|12|450 201 185 264|brnc|round|vert|vin ct|4050
Jeep|CJ-5|1955-1983|16|4|2.2/4/62M 3.7/6/125Mx1.2@1965-1971 5.0/8/130Mx1.3@1972-1981|18|19|16|350 152 176 206|jeep|round|dot|vin|2450
Jeep|CJ-7|1976-1983|16|4|4.2/6/110MA 5.0/8/130MAx1.15@1976-1981|22|22|16|374 166 177 237|jeep|round|dot|vin|2700
Jeep|Wagoneer|1963-1983|21|4|5.9/8/150A 5.4/8/190A@1965-1971|35|30|11|465 190 168 279|xj|round|vert|vin ct wd rk|4300
Volkswagen|Beetle|1949-1979|27|R|1.2/4/36M@1954-1965 1.5/4/44M@1967-1970 1.6/4/50M@1971-1979|14|19|27|407 154 150 240|bug|round|oval|vin|1820
Volkswagen|Karmann Ghia|1956-1974|27|R|1.5/4/44M 1.6/4/50M@1970-1974|21|25|26|414 163 133 240|zfst|round|oval|vin|1900
Volkswagen|Bus|1950-1979|30|R|1.5/4/44M@1963-1967 1.7/4/63M@1972-1973 2.0/4/67MA@1976-1979|22|36|19|443 172 194 240|bus1|round|oval|vin tt ww|2500
Volkswagen|Rabbit GTI Mk1|1983-1983|27|F|1.8/4/90M|22|17|27|395 163 139 240|golf|round|slim|w5|2100
Volkswagen|Scirocco|1975-1981|27|F|1.6/4/76M 1.7/4/74MA@1979-1981|19|13|27|395 162 131 240|fast|round4|slim||2000
Porsche|356|1950-1965|28|R|1.6/4/70M 1.6/4/90Mx1.2@1958-1965|42|115|25|401 167 131 210|zfst|round|oval|vin|2050
Porsche|911|1965-1977|5|R|2.0/6/130M@1965-1969 2.4/6/150Mx1.1@1970-1973 2.7/6/157Mx.7@1974-1977|56|92|19|417 161 132 222|r911|round|bar|vin w5|2350
Porsche|911 SC|1978-1983|5|R|3.0/6/172M|58|52|19|429 165 132 227|r911|round|bar|w5 fl|2600
Porsche|914|1970-1976|28|R|1.7/4/80M 2.0/4/95Mx1.3|26|24|24|399 165 123 245|mid|pop|slim||2050
Porsche|924|1977-1982|5|R|2.0/4/110MA|38|13|22|421 169 127 240|fbod|pop|slim||2600
BMW|2002|1968-1976|0|R|2.0/4/98MA 2.0/4/125Mx1.5@1971-1975|26|32|23|423 159 141 250|kbox2|bmwr|round|vin|2250
BMW|3.0 CS|1971-1975|0|R|3.0/6/180MA|56|78|16|466 167 137 262|pony|bmwr|slim|vin|3100
BMW|320i|1977-1983|0|R|2.0/4/110MA 1.8/4/101M@1980-1983|32|12|23|452 161 138 256|kbox2|bmwr|slim||2550
Mercedes-Benz|300 SL Gullwing|1954-1957|28|R|3.0/6/215M|78|1500|15|452 179 130 240|etyp|round|slim|vin|2850
Mercedes-Benz|280 SL|1968-1971|28|R|2.8/6/170MA|60|95|16|429 176 131 240|convert|round|slim|vin w9|3000
Mercedes-Benz|450 SL|1973-1980|28|R|4.5/8/180A|68|24|14|464 179 130 246|convert|round|bar|w9|3650
Mercedes-Benz|240D|1974-1983|0|R|2.4/4/62MAD|42|13|27|484 179 144 280|brick|round|bar|ct w9|3100
Mercedes-Benz|300D|1975-1983|0|R|3.0/5/77AD|52|14|24|484 179 144 280|brick|round|bar|ct w9|3450
Volvo|122S Amazon|1957-1970|0|R|1.8/4/80MA 2.0/4/100M@1969-1970|24|19|23|445 162 151 260|five|round|vert|vin|2450
Volvo|P1800|1961-1973|28|R|1.8/4/90M 2.0/4/118Mx1.1@1969-1973|36|36|22|435 170 129 245|zfst|round|vert|vin ct fin|2500
Volvo|240|1975-1983|0|R|2.1/4/100MA 2.3/4/107MA@1983-1983|26|9|22|490 171 143 264|brick|round|vert|vin|2950
Saab|96|1960-1973|27|F|0.8/3/42M@1960-1966 1.5/4/65M@1967-1973|18|16|28|420 157 147 249|fat|round|oval|vin|1900
Saab|99|1969-1983|0|F|2.0/4/110MA|25|12|22|442 169 144 247|kbox2|round|slim||2550
Jaguar|E-Type|1961-1974|28|R|3.8/6/210M@1961-1964 4.2/6/200MA@1965-1971 5.3/12/250MAx.9@1971-1974|46|110|16|445 166 122 244|etyp|round|slim|vin w7|2900
Jaguar|Mark 2|1959-1967|2|R|3.4/6/170MA 3.8/6/190MAx1.2|40|42|16|459 170 147 273|fat|round|oval|vin w7 ct|3300
Jaguar|XJ6|1968-1983|2|R|4.2/6/180A|50|16|15|485 177 134 276|finc|round4|vert|ct|3800
MG|MGB|1963-1980|28|R|1.8/4/85M|22|18|23|389 152 125 231|convert|round|oval|vin w7|2150
MG|Midget|1961-1979|28|R|1.3/4/55M|17|12|28|349 139 124 203|convert|round|oval|vin w7|1550
Triumph|TR6|1969-1976|28|R|2.5/6/104M|27|27|20|404 147 127 224|convert|round|bar|vin|2450
Triumph|Spitfire|1962-1980|28|R|1.3/4/60M 1.5/4/57M@1973-1980|19|13|27|378 149 121 211|convert|round|oval|vin|1750
Austin-Healey|3000|1959-1967|28|R|2.9/6/130M|32|68|19|400 152 127 234|convert|round|oval|vin w7 tt|2550
Austin|Mini Cooper|1961-1967|27|F|1.0/4/50M 1.3/4/70Mx1.4@1964-1967|16|34|33|305 141 135 204|mini|round|oval|vin tt st|1400
Alfa Romeo|Spider|1966-1982|28|R|1.6/4/105M 2.0/4/115M@1972-1982|28|24|23|413 163 129 225|convert|round|oval|vin|2250
Alfa Romeo|GTV|1965-1974|0|R|1.8/4/118M 2.0/4/130Mx1.2@1971-1974|30|58|22|408 158 131 235|kbox2|round4|slim|vin|2250
Fiat|124 Spider|1968-1982|28|R|1.6/4/95M 2.0/4/87MA@1979-1982|24|17|24|397 161 125 228|convert|round|slim|vin|2150
Fiat|500|1957-1975|5|R|0.5/2/18M|12|19|50|297 132 132 184|bug|round|oval|vin|1100
Ferrari|308 GTB|1976-1983|28|R|2.9/8/240M|98|88|14|423 172 112 234|mid|pop|round|w5|3100
Ferrari|Dino 246 GT|1969-1974|28|R|2.4/6/175M|78|360|17|424 170 114 234|mid|round|round|vin w5|2450
Lamborghini|Countach LP400|1974-1982|28|R|3.9/12/350M|185|620|9|414 189 107 245|mid|pop|round|w5|2850
Lamborghini|Miura|1966-1973|28|R|3.9/12/330M|150|1900|10|436 176 106 250|mid|pop|slim|vin w5|2850
Datsun|240Z|1970-1973|28|R|2.4/6/130MA|27|42|22|414 163 128 230|zfst|round|slim|vin|2350
Datsun|280Z|1975-1978|28|R|2.8/6/149MA|32|25|19|440 163 129 230|zfst|round|slim||2800
Datsun|280ZX|1979-1983|28|R|2.8/6/135MA 2.8/6/180MATx1.3@1981-1983|36|18|20|434 169 129 232|zfst|round|slim|w5|2850
Datsun|510|1968-1973|0|R|1.6/4/80MA|15|24|26|412 156 140 242|kbox2|round4|slim|vin|2130
Datsun|620 Pickup|1972-1979|8|R|1.8/4/85M 2.0/4/97MA|16|14|24|432 158 153 254|cten|round4|vert|vin|2350
Toyota|Celica|1971-1977|27|R|2.0/4/88MA 2.2/4/96MA@1975-1977|20|24|23|417 161 131 243|mus|round4|slim|vin st|2400
Toyota|Celica Supra|1979-1981|0|R|2.6/6/110MA 2.8/6/116MA@1981-1981|34|21|20|462 165 129 263|fbk|round4|slim|w5|2850
Toyota|Corolla|1970-1979|27|R|1.6/4/75MA 1.2/4/65M|14|13|28|400 157 138 234|kbox2|round|slim|vin|2000
Toyota|2000GT|1967-1970|28|R|2.0/6/150M|90|950|20|418 160 116 233|etyp|pop|round|vin w7|2470
Toyota|Land Cruiser FJ40|1960-1983|16|4|3.9/6/125M@1960-1974 4.2/6/135M@1975-1983|24|46|13|384 167 195 229|jeep|round|dot|vin|3650
Toyota|Hilux|1969-1983|8|R|2.0/4/90M 2.4/4/97MA@1981-1983|16|16|23|430 158 156 258|cten|round4|vert|vin|2450
Mazda|RX-7|1979-1983|28|R|1.1/2/100MA|26|20|19|429 167 126 242|fbod|pop|slim||2400
Mazda|RX-3|1972-1978|27|R|1.1/2/90MA|18|36|18|408 160 137 231|pony|round4|round|vin|2200
Honda|Civic|1973-1979|27|F|1.2/4/50MA 1.5/4/53MA@1975-1979|14|15|32|355 150 133 220|golf|round|slim|vin|1600
Honda|Accord|1976-1983|0|F|1.6/4/68MA 1.8/4/72MA@1979-1983|20|10|30|412 162 134 238|golf|round|slim||2050
Subaru|BRAT|1978-1983|8|4|1.6/4/67M 1.8/4/72M@1981-1983|19|14|25|434 161 145 246|sq|round4|vert|vin|2200`;
/* ---------- into the tables ---------- */
const X=window.CFGENS,M=window.CF_MAKES,C=window.CF_CARS;if(!X||!M||!C||!C.length)return;for(const k in D)if(!X.D[k])X.D[k]=D[k];
const mi={};M.forEach((m,i)=>mi[m]=i);const mk=m=>mi[m]!=null?mi[m]:(mi[m]=M.push(m)-1),rx=s=>s.toLowerCase().replace(/[.*+?^${}()[\]\\\/]/g,'\\$&'),out=[],raw=[];
/* hit by the full name only, so that a 1970 Camaro Z28 is not taken for a plain one */
for(const l of T.split('\n')){const[m0,m1,ys,cl,dr,en,nw,val,mpg,dim,o,f,t,ft,lb]=l.split('|'),make=m0==='AMC'?'American Motors Corporation':m0,model=m1.replace(/ (\d\w\w gen|Mk1|Fox|C1|C3)$/,''),[a,b]=ys.split('-').map(Number),m=mk(make),fa=f==='round'?/^fat|^step/.test(o)?'v40':/^five|^fszw/.test(o)?'v55':/^(pony|mus|fbk|cten|sq|brnc|golf|convert|kbox2|zfst|xj|fsz|brick)$/.test(o)&&!/Volks|Porsche|Jaguar/.test(make)?'vms':f:f==='round4'?/^(finc|fsz|five|step|cten)/.test(o)?'v60':'vmq':f==='pop'&&/^(mus|fbk|lbox2|pony)$/.test(o)?'vpop':f;/* the 1970 Charger has long twin bars instead of four round lamps */if(make==='Dodge'&&model.startsWith('Charger')&&a<=1970&&b===1970)raw.push(rx(make+' '+model)+'$|1970-1970|'+o+'|'+dim+'|'+fa+'|duo|'+ft);raw.push(rx(make+' '+model)+'$|'+ys+'|'+o+'|'+dim+'|'+fa+'|'+t+'|'+ft);
  for(const e of en.split(' ')){const q=/^([\d.]+)\/(\d+)\/(\d+)([MA]+)([DT]*)(?:x([\d.]+))?(?:@(\d+)-(\d+))?$/.exec(e);if(!q){console.warn('classic',make,model,e);continue}const k=+(q[6]||1);
    for(let y=q[7]?+q[7]:a;y<=(q[8]?+q[8]:b);y++)for(const g of q[4])out.push([y-1984,[y-1984,m,model,q[2],q[1],g+dr+(q[5].includes('D')?'D':'G')+(q[5].includes('T')?'T':''),cl,Math.round(mpg*(k>1.2?.88:1)),q[3],Math.round(nw*1e3*(1+(k-1)*.2)),'',lb,'',Math.round(val*1e3*k*(g==='M'&&+q[2]>=8&&q[4].length>1?1.12:1))].join('|')])}}
out.sort((p,q)=>p[0]-q[0]);window.CF_CARS=out.map(r=>r[1]).concat(C);X.RAW=raw.join('\n')+'\n'+X.RAW;
window.CFCLASSIC={n:T.split('\n').length,rows:out.length};
})();

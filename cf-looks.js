/* CARPG — Redline Digital. What a certain car looks like: its own outline where it has a famous one, its real size, and the kind of face and tail lamps its maker gives it.
   The side view, the view from above and the 3D car are all drawn from this. No badges or logos. The game runs without this file: then cars only have the general shapes. */
(()=>{'use strict';
/* outlines of their own, in the same way of writing as in cf-art.js. as: which general kind it counts as */
const D={
 r911:{as:'coupe',n:2,l:[22.4,3.4,8],a:[
  {x:[30.5,89.5],r:8.1,b:'6,38,1.6/4,32,1.4/4.2,27.4,2/7,22,3,.5/22,17.4,7,.9/44,10.6,10,.6/59,10.3,6,.4/75,20,2.4,.3/98,21.4,6,1/111,25,4/115.8,28.6,1.5/115.4,35,1.5/113,38,1.6',w:'34,18.8,1.4/47,12.6,5,.4/57.6,12.4,3,.2/70.6,20.6,1',p:[46],k:[16,41,59,75]},null,
  {x:[30.5,89.5],r:8.7,b:'6,38.4,2/3.6,33,2/3.8,27,3/6.5,21.6,4,.5/22,16.8,8,.9/44,10.9,12,.6/60,10.6,9,.4/80,20.2,5,.4/100,23,6,.9/111,27.4,5/116,32.5,2.5/114,38.4,2',w:'33,18.6,1.5/47,13,6,.4/58.5,12.8,4,.3/75.5,20.8,1',p:[46],k:[16,40,61,80]}]},
 bug:{as:'micro',n:2,l:[22.4,5,3.6],a:[
  {x:[26.5,92],r:8.5,b:'6,36,2/4.6,30,4,1/10,22,5,.8/24,10,10,1.2/46,3.4,10,.8/66,4.6,4,.3/75,16.4,2,.3/92,18,8,1/104,25,5,.5/110,30,3/111,35,1.5/108,37,1.5',w:'27,15.6,2/33,8.6,4,.4/47,6.4,5,.4/63.4,7.2,2.4,.1/69.6,16.4,1',p:[46.6],k:[13,27,66,75]},null,
  {x:[26.5,93.5],r:8.7,b:'6.5,38,2/4.4,32,3/6,25,5,.8/17,19.4,3,.6/31,6.4,12,1.6/58,2.6,14,1.4/83,15.4,3,.5/90,18.6,4,1/106,22,7,1/115,31,4/115,35,2/113,38,2',w:'24.5,17.6,2/33,8.4,7,.7/57,6,8,.8/78,17,1.4',p:[45],k:[18,33,60,83]}]},
 mini:{as:'micro',n:2,l:[17,6,3],a:[
  {x:[21,92],r:7.6,b:'7,36.8,1.4/5.6,31,1.2/5.6,26,1.2/7,17.4,1.4/11.6,7.2,2.6,.2/16,5.8,1.6/62,5.6,3,.2/71.4,17,1.4/100,19.6,3,.6/106.4,23,2/108,29,1.4/107.6,34,1.4/105,36.8,1.4',w:'11,17,1/14.6,8.6,1.6/60.2,8.2,1.8/67,17.4,.8',p:[43,20],k:[7,12.4,62,71.4]},null,
  {x:[21.5,94],r:8.9,b:'7,38.4,1.8/5.4,32,2/5.6,25,2/7.4,15.4,2,.2/12.6,4.6,4,.3/17,2.8,2/64,2.6,5,.3/76.6,15.8,2.2,.2/101,18.6,5,.6/108.6,23,3/110.4,31,2/108.4,38.4,2',w:'11.6,14.8,1/15.4,6.2,2,.1/62,5.8,3,.2/71.4,16.4,.8',p:[43,20],k:[7.6,13.4,64,76.6]}]},
 kei:{as:'hatch',sl:1,l:[17.6,8,2],a:[null,null,
  {x:[30.6,89],r:6.5,b:'21,38.6,1.5/20,32,1.5/20,22,1.5/20.4,12,1.5,.1/22.6,3.4,2.4/26,2.2,2/80,2,3,.3/90.6,15.4,1.6,.1/97.4,17.6,2.5,.2/99.6,22,2/100,32,1.5/98.8,38.6,1.5',w:'22.6,16.4,1/23.4,5.2,1.4/78.4,4.8,1.8,.1/87,16,.8',p:[57,37],k:[20.4,22.8,80,90.6]}]},
 ludo:{as:'minivan',sl:1,l:[15,9,2.2],a:[null,null,
  {x:[27,89],r:7.1,b:'13,38.4,1.5/11.6,32,1.5/11.6,20,1.5/12.4,8,2,.1/15.4,3,2.5/20,2,2/66,2,5,.4/86,17.6,2.4,.3/102,21.4,5,.6/107.6,26.6,2.5/108.4,33,2/106.6,38.4,2',w:'14.8,16.6,1/15.8,6,1.6/64,5.6,3,.3/80.6,17.8,.8',p:[54,34],k:[11.8,14.6,66,86]}]},
 ludov:{as:'van',n:2,sl:1,l:[15,9,2.2],a:[null,null,
  {x:[27,89],r:7.1,b:'13,38.4,1.5/11.6,32,1.5/11.6,20,1.5/12.4,8,2,.1/15.4,3,2.5/20,2,2/66,2,5,.4/86,17.6,2.4,.3/102,21.4,5,.6/107.6,26.6,2.5/108.4,33,2/106.6,38.4,2',w:'56,16.8,1/56.4,6,1.4/64,5.6,3,.3/80.6,17.8,.8',p:[],k:[11.8,14.6,66,86]}]},
 golf:{as:'hatch',l:[17,7,5.4],a:[
  {x:[24,92],r:8,b:'7,37.6,1.2/5.4,31,1/5.4,26,1/6.4,18,1.2,.1/15,6.4,2.4,.2/19,5.4,1.5/58,5,2.5,.3/75,17.4,1.6,.1/106,20.8,1.6,.3/110.4,23,1/111.6,28,.8/111.6,34,1/109.6,37.6,1.2',w:'21.6,17,1/22.4,7.6,1.6/56.4,7.2,1.8/69.6,17.8,.8',p:[49.6,31],k:[6.2,15.4,58,75]},null,
  {x:[26.5,95.8],r:8.4,b:'7,38.4,2/4.6,32,2/4.6,25,2/6.2,17,2,.2/13.4,6.6,4,.3/19,4.6,2/62,4.4,9,.6/85,17.6,3,.3/108.4,23.4,5,.7/114.6,28,3/116,33,2/114,38.4,2',w:'24.6,15.8,3,.1/26,7.6,3,.2/60,7,5,.4/79.4,18.2,1',p:[52,31.6],k:[6.4,14,62,85]}]},
 fast:{as:'sedan',l:[20.6,4.4,8],a:[null,null,
  {x:[26,93.3],r:8.2,b:'5,38.4,2/3,33,2/3.6,26,2/5.6,17.8,1.4,.2/11,16.6,3,.5/40,10.8,14,.9/62,10.6,10,.5/84,20.6,4,.4/107,24.6,6,.8/115.2,29.4,3/116.6,33.6,2/114.8,38.4,2',w:'18.6,17.4,2/40.5,12.6,10,.5/60,12.3,5,.3/79.6,21.2,1',p:[55,33.6],k:[11,38,62,84]}]},
 suvc:{as:'cross',l:[16,4.6,7],a:[null,null,
  {x:[25.6,94.4],r:9.4,b:'5.6,37.4,2/3.6,31,2/3.8,23,2/6,14.4,1.6,.2/11,12.6,3,.4/36,5.6,12,.9/58,5,10,.6/82,17.4,4,.4/108,22,6,.8/115.4,27,3/117,32,2/115,37.4,2',w:'15.4,13.6,2/36.6,7.6,9,.5/56,7,5,.4/77,18.2,1',p:[53,31],k:[10.6,33,58,82]}]},
 wedge:{as:'hatch',l:[16.4,9,4],a:[null,null,
  {x:[25.4,93.8],r:8.1,b:'6,38.4,2/4.2,33,2/4.6,25,2/6.8,15.8,1.2,.1/12,13.4,2,.3/44,5.9,12,.9/62,6.2,10,.6/90,19.6,4,.4/108,25,5,.6/115,29.6,2.6/116.4,33.6,2/114.6,38.4,2',w:'16,14.8,1.6/44,8,9,.4/60,8.3,5,.3/84.6,20,1',p:[54,32],k:[8,38,62,90]}]},
 vette:{as:'sports',n:2,l:[21.6,3.6,6],a:[
  {x:[26,94],r:8.3,b:'5,37.6,1.6/3.4,31,1.4/4,24,1.4/6,20,1.6,.2/22,19,3,.4/36,13.6,6,.4/52,13.2,4,.3/69,21.6,2,.3/104,24.4,6,.8/115,31,2/116.6,34,1.4/114.4,37.8,1.6',w:'27,19.6,1.4/38,15.4,3,.2/50.6,15,2,.2/64.6,22,.8',p:[41.6],k:[16,35,52,69]},null,
  {x:[26.6,94.6],r:8.8,b:'5.4,38,2/3.4,32,2/4.2,23,2/7,18.6,2,.2/21,18,5,.6/37,12.6,10,.6/54,12.4,6,.4/71,21.4,4,.4/104,24,9,1/115,30.6,3/116.6,34.4,2/114.4,38.2,2',w:'28.6,19,2/39.4,14.6,5,.3/52.4,14.4,3,.2/66.8,22,1',p:[42],k:[17,35,54,71]}]},
 mid:{as:'sports',n:2,l:[22.6,3.4,6],a:[null,null,
  {x:[27.6,92],r:8.6,b:'6,38.2,2/3.6,32,2/4.4,25.6,2/6.6,21.4,1.6,.3/30,18.4,8,.6/50,13.6,8,.4/63,13.8,6,.3/85,22.6,4,.4/105,25.4,7,1.3/115.6,32.4,2.6/116.6,35.4,1.6/114.6,38.4,1.6',w:'40,19.4,3/52,15.6,3,.2/62,15.6,3,.2/79.6,22.8,1',p:[],k:[24,46,63,86]}]},
 brick:{as:'sedan',l:[21.4,4.6,5],a:[
  {x:[26,92.6],r:7.7,b:'4.6,37,1.2/3.2,30,1/3.2,26,1/4,20.2,1.2,.1/24,19.2,1.4,.1/34.6,8.8,2.6,.2/62,8.6,3,.2/76,19.4,1.4,.1/111,21.6,1.6,.2/115.6,23.4,1/116.6,28,.8/116.6,34,1/114.6,37,1.2',w:'26.6,18.8,1/36.2,10.8,2/60.8,10.6,1.8/71.4,19.8,.8',p:[52.6,34.6],k:[24,34.6,62,76]},null,null]},
 brickw:{as:'wagon',l:[15.6,9,2.6],a:[
  {x:[26.4,93.4],r:7.7,b:'4.6,37,1.2/3.2,30,1/3.2,26,1/4,17.4,1/7.6,8,1.6/11,6.8,1.5/65,6.6,2.6,.2/77.6,18,1.4,.1/111,20.8,1.6,.2/115.6,22.6,1/116.6,28,.8/116.6,34,1/114.6,37,1.2',w:'8,17.4,1/11.4,9,1.2/63.6,8.8,1.6/72.4,18.6,.8',p:[53.6,32.6],k:[4.2,8.6,65,77.6]},null,null]},
 gbox:{as:'suv',l:[25,5,2.4],a:[
  {x:[29,88.6],r:8.6,b:'11,36.6,1/9.6,31,.8/9.6,15.6,.6/10,3.4,1/11.2,2,1/71,2,1.2/78,15.8,.6/106.4,16.6,1/108,18,1/108.4,31,.8/107.4,36.6,1',w:'12.4,14.8,.7/12.8,4.8,.8/69,4.8,.9/74,14.8,.6',p:[54,33],k:[9.7,10.3,71,78]},null,null]},
 cabv:{as:'van',n:2,sl:1,l:[17,9,2],a:[
  {x:[30,83.6],r:6.7,b:'12.4,38,1.4/11,32,1.2/11,22,1.4/11.6,4.4,2,.1/14.4,2.2,2/91,2.2,4,.2/103,18.6,2,.2/107.6,22,2/108.8,30,1.6/107.6,38,1.5',w:'74.6,16.8,1/75,5.6,1.4/89.4,5.6,1.8/98.6,17.4,.8',p:[],k:[11.2,12,91,103]},null,null]},
 cabp:{as:'pvan',n:2,sl:1,l:[17,9,2],a:[
  {x:[30,83.6],r:6.7,b:'12.4,38,1.4/11,32,1.2/11,22,1.4/11.6,4.4,2,.1/14.4,2.2,2/91,2.2,4,.2/103,18.6,2,.2/107.6,22,2/108.8,30,1.6/107.6,38,1.5',w:'14.6,16.6,1/15,5.6,1.4/89.4,5.6,1.8/98.6,17.4,.8',p:[72.6,53,34],k:[11.2,12,91,103]},null,null]},
 keit:{as:'truck',bed:1,n:2,l:[22,5,2],a:[
  {x:[33,86],r:6.1,b:'21,35.4,1/20.4,30,.6/20.4,24,.5/20.8,20.4,.6/61,20.2,.5/62.4,4.6,2/65,2.6,1.6/84,2.6,2.6,.2/95.6,17.4,1.6,.1/99,20.4,1.6/99.8,30,1.4/98.8,36,1.4',w:'66.4,16.6,.8/66.8,5.6,1.2/82,5.6,1.6/91.6,17,.8',p:[],k:[61,62.6,84,95.6]},null,null]},
 duck:{as:'micro',n:4,l:[24,4,2],a:[
  {x:[28,90],r:7.6,b:'13,36,1.4/11.4,30,2/12.4,22,5,.6/23,9,10,1.2/45,2.6,12,.9/63,3.4,3,.2/72,15.4,1,.1/99,18.4,6,.6/105,24,3/108,32,1.4/105,36,1.4',w:'20.6,15.6,2/28,8.6,6,.6/45,5,8,.4/60.4,5.6,1.4/67.6,15.4,.8',p:[49,31],k:[14,27,63,72]},null,null]},
 cyber:{as:'large',n:4,l:[19.6,1.4,3],a:[null,null,
  {x:[24.5,97],r:9.2,b:'5,36,.4/4,29,.4/4.4,19.6,.4/59,7.9,.3/112,22.6,.4/116.2,26.6,.4/116.6,31,.4/113,36,.4',w:'37.6,15.6,.3/58.6,10.4,.3/88,18.6,.3/80,20.2,.3/39,18.8,.3',p:[61,46],k:[30,52,62,96]}]}};
/* one car on a line: maker and model | years | outline | real length, width, height and wheelbase in cm | face | tail lamps */
const RAW=`porsche.*(911|carrera|targa|996|997|993|964)|1964-1998|r911|429 165 131 227|round|bar
porsche.*(911|carrera|targa|996|997|993|964)|1999-2026|r911|447 183 130 240|round|bar
porsche (718|boxster)|1997-2026|convert|435 180 128 244|round|slim
porsche.*cayman|2006-2026|mid|438 180 130 248|round|slim
porsche panamera|2010-2026|fast|501 194 142 292|round|bar
porsche taycan|2020-2026|fast|496 197 138 290|slot|bar
porsche cayenne|2003-2026|suv|485 194 170 290|round|slim
porsche macan|2014-2026|suvc|470 192 162 281|round|bar
porsche (944|924|968)|1976-1995|vette|420 173 127 240|pop|std
volkswagen.*(new beetle|beetle)|1998-2026|bug|413 173 150 251|round|dot
volkswagen.*beetle|1938-1997|bug|408 155 150 240|round|dot
volkswagen.*(golf|gti|rabbit|r32|gte)|1974-1992|golf|399 166 141 247|round|std
volkswagen.*(golf|gti|rabbit|r32|gte)|1993-2003|golf|408 171 143 249|vw|std
volkswagen.*(golf|gti|rabbit|r32|gte)|2004-2026|golf|425 179 147 260|vw|std
volkswagen.*polo|1994-2026|golf|397 168 146 247|vw|std
volkswagen.*up|2011-2023|mini|354 164 149 242|vw|vert
volkswagen.*id\\.?3|2020-2026|golf|426 181 157 277|slot|bar
volkswagen.*id\\.?4|2020-2026|cross|458 185 164 277|slot|bar
volkswagen.*jetta|1980-1998|brick|432 167 141 247|round|std
volkswagen.*jetta|1999-2026|sedan|463 178 147 265|vw|std
volkswagen.*passat variant|1980-2026|wagon|477 182 150 275|vw|std
volkswagen.*passat|1990-2026|sedan|477 182 147 275|vw|std
volkswagen.*tiguan|2008-2026|cross|450 183 167 268|vw|std
volkswagen.*(vanagon|t3)|1980-1991|cabp|457 185 193 246|round|std
volkswagen.*(eurovan|transporter|multivan|t4|t5|t6)|1991-2026|cabk|489 190 197 300|vw|vert
volkswagen.*caddy|2004-2026|ludov|441 179 183 268|vw|vert
volkswagen.*touran|2003-2026|ludo|440 179 163 268|vw|std
mini.*countryman|2011-2026|mini|430 182 156 267|round|vert
mini|1959-2000|mini|305 141 135 204|round|vert
mini|2001-2026|mini|375 169 141 248|round|vert
(fiat 500[^lx]|abarth)|2007-2026|mini|355 163 149 230|round|vert
fiat 500$|2007-2026|mini|355 163 149 230|round|vert
fiat panda|1980-2002|golf|341 149 144 216|std|std
fiat panda|2003-2026|kei|360 160 154 230|slim|vert
fiat (punto|grande punto|uno|tipo|bravo|stilo)|1983-2026|golf|400 169 148 251|slim|vert
fiat (doblo|qubo|fiorino)|2000-2026|ludov|425 172 183 260|slim|vert
fiat ducato|1994-2026|van|541 205 252 345|slim|vert
(bmw).*(e30|316|318|320|323|325|m3)|1982-1991|brick|433 165 138 257|bmwr|std
bmw 5|1981-1995|brick|472 175 141 276|bmwr|std
bmw.*(3 series touring|5 series touring)|1990-2026|wagon|463 181 142 281|bmw|ell
bmw.*(1 series|11[0-9][dieh]|12[0-9]i|130i|m140)|2004-2026|golf|432 176 142 269|bmw|ell
bmw.*(z3|z4)|1996-2026|convert|424 179 129 250|bmw|slim
bmw.*(3 series|3[0-9][0-9]|m3|4[0-9][0-9]|m4)|1992-2005|sedan|447 174 142 273|bmw|ell
bmw.*(3 series|3[0-9][0-9]|m3|4[0-9][0-9]|m4)|2006-2026|sedan|463 181 143 281|bmw|ell
bmw.*(5 series|5[0-9][0-9]|m5)|1996-2026|sedan|489 186 147 296|bmw|ell
bmw.*(7 series|7[0-9][0-9])|1977-2026|large|508 190 148 307|bmw|ell
bmw.*(x6|x4)|2008-2026|suvc|491 199 170 293|bmw|ell
bmw.*(x5|x7)|2000-2026|suv|489 194 175 293|bmw|ell
bmw.*(x1|x2|x3|ix3)|2004-2026|cross|466 188 167 282|bmw|ell
bmw i3|2013-2022|kei|401 178 158 257|bmw|bar
bmw i8|2014-2020|mid|469 194 129 280|bmw|bar
mercedes.*(190|c220|c280)|1983-1993|brick|442 168 139 267|mbr|std
mercedes.*(w123|240|300|230)|1976-1995|brick|473 179 144 280|mbr|std
mercedes.*(e300|e320|e420|e-class|e class|e350|e450|e400|e250|e200|e220)|1996-2026|sedan|486 182 146 285|mb|std
mercedes.*(g5|g6|g-class|g class|g wagen|g350|g320)|1979-2026|gbox|466 186 195 285|roundbox|boxy
mercedes.*(smart)|1998-2026|micro|270 156 154 187|round|vert
mercedes.*(a-class|a class|a1[0-9]0|a2[0-9]0|a35|a45)|2012-2026|golf|430 178 143 270|mb|slim
mercedes.*(a-class|a class|a1[0-9]0)|1997-2011|kei|379 173 158 246|mb|vert
mercedes.*(cls)|2005-2026|fast|494 188 141 287|mb|slim
mercedes.*(c-class|c class|c[0-9][0-9]0|c43|c63)|1994-2026|sedan|464 178 144 280|mb|std
mercedes.*(s-class|s class|s[3-6][0-9]0|s63|s65)|1980-2026|large|516 188 148 310|mb|std
mercedes.*(sl|slk|slc)[0-9 ]|1990-2026|convert|456 183 130 252|mb|std
mercedes.*(amg gt)|2015-2026|vette|455 194 129 263|mb|slim
mercedes.*(gle.*coupe|glc.*coupe)|2015-2026|suvc|485 199 171 291|mb|slim
mercedes.*(gl|ml|gls|gle)[0-9 ]|1998-2026|suv|482 194 180 292|mb|std
mercedes.*(vito|viano|v-class|metris)|1996-2026|cabk|500 191 190 310|mb|vert
mercedes.*sprinter|1995-2026|van|591 199 262 366|mb|vert
mercedes.*citan|2012-2026|ludov|432 183 181 270|mb|vert
smart|1998-2026|micro|270 156 154 187|round|vert
audi.*( tt| tts| ttrs)( |$)|1999-2026|coupe|418 184 135 247|audi|slim
audi.*r8|2007-2023|mid|443 193 125 265|audi|slim
audi.*(a5|a7|s5|s7|rs5|rs7)|2008-2026|fast|480 190 140 283|audi|slim
audi.*(a1|a3|s3|rs3)|1996-2026|golf|429 178 143 263|audi|slim
audi.*(avant|allroad|rs6|rs4)|1992-2026|wagon|485 184 146 283|audi|slim
audi.*(80|90|100|200|4000|5000)|1978-1994|brick|448 169 140 255|std|bar
audi.*(a4|s4|a6|s6)|1995-2026|sedan|472 184 143 282|audi|slim
audi.*(a8|s8)|1997-2026|large|513 194 146 299|audi|slim
audi.*(e-tron|q8|q4)|2019-2026|suvc|490 194 162 293|audi|bar
audi.*(q7)|2007-2026|suv|507 198 174 299|audi|slim
audi.*(q3|q5|q2)|2009-2026|cross|463 189 165 281|audi|slim
volvo.*(240|245|740|745|940|760|960)|1975-1998|brick|479 171 146 265|std|std
volvo.*(v70|v90|v60|v50|v40|xc70|850)|1992-2026|wagon|476 181 148 276|volvo|vert
volvo.*xc90|2003-2026|suv|495 200 178 298|volvo|vert
volvo.*(xc60|xc40)|2009-2026|cross|469 190 166 286|volvo|vert
volvo|1996-2026|sedan|476 184 148 277|volvo|std
saab|1978-2011|golf|463 171 143 260|bmw|bar
renault.*(kangoo)|1998-2026|ludov|421 183 180 269|renault|vert
renault.*(twingo)|1993-2026|micro|359 164 155 249|round|vert
renault.*(clio|5)|1984-2026|golf|406 173 145 259|renault|slim
renault.*(megane e-tech|megane)|1996-2026|golf|436 181 145 267|renault|slim
renault.*(scenic|espace)|1996-2026|ludo|437 184 163 270|renault|vert
renault.*(captur)|2013-2026|cross|423 180 158 264|renault|slim
renault.*(zoe)|2012-2024|golf|408 173 156 259|slot|slim
renault.*(trafic|master)|1981-2026|cabk|508 196 197 310|renault|vert
peugeot.*(partner|rifter|expert)|1996-2026|ludov|440 185 180 279|peugeot|vert
peugeot.*(2008|3008|5008)|2009-2026|cross|445 184 162 268|peugeot|bar
peugeot.*sw|1995-2026|wagon|458 181 148 273|peugeot|bar
peugeot.*(205|206|207|208|106|107|108|306|307|308|309)|1983-2026|golf|404 174 145 254|peugeot|slim
peugeot.*(405|406|407|508|504|505|607)|1968-2026|sedan|466 180 142 275|peugeot|slim
citroen.*(2cv|dyane)|1948-1990|duck|383 148 160 240|round|dot
citroen.*berlingo|1996-2026|ludov|440 185 180 279|citroen|vert
citroen.*(cactus|c3|c1|c2|ds3|ax|saxo|xsara|c4)|1986-2026|golf|408 174 147 254|citroen|slim
citroen.*(jumpy|jumper|dispatch|relay)|1994-2026|cabk|496 192 190 328|citroen|vert
(opel|vauxhall).*(combo)|1994-2026|ludov|440 185 180 279|std|vert
(opel|vauxhall).*(corsa|astra|adam|karl|agila)|1983-2026|golf|411 176 147 256|opel|slim
(opel|vauxhall).*(zafira|meriva)|1999-2018|ludo|447 180 163 270|opel|vert
(opel|vauxhall).*(vectra|insignia|omega)|1988-2022|sedan|478 184 148 277|opel|slim
(opel|vauxhall).*(mokka|crossland|grandland)|2012-2026|cross|428 178 165 256|opel|slim
(seat|cupra).*(ibiza|leon|cordoba|toledo|arosa|mii)|1984-2026|golf|422 178 145 260|slim|slim
(seat|cupra).*(ateca|arona|formentor|tarraco)|2016-2026|cross|436 184 160 264|slim|bar
skoda.*(octavia|superb|combi)|1996-2026|wagon|469 183 147 269|skoda|ell
skoda.*(fabia|citigo|favorit|felicia|rapid)|1987-2026|golf|411 178 146 256|skoda|ell
skoda.*(yeti|kodiaq|karoq|kamiq|enyaq)|2009-2026|cross|438 184 160 264|skoda|ell
dacia.*(logan)|2004-2026|sedan|436 173 152 263|slim|vert
dacia.*(sandero)|2008-2026|golf|406 173 152 259|slim|slim
dacia.*(duster)|2010-2026|cross|434 180 169 267|slim|vert
(lada|vaz).*(niva)|1977-2026|golf|374 168 164 220|round|std
(lada|vaz)|1970-2015|brick|414 162 144 242|round|std
trabant|1958-1991|golf|356 150 144 202|round|std
alfa.*(giulia|159|156|166)|1997-2026|sedan|464 186 144 282|alfa|slim
alfa.*(mito|147|giulietta)|2000-2026|golf|435 180 146 263|alfa|slim
alfa.*(stelvio|tonale)|2017-2026|cross|469 190 167 282|alfa|slim
lancia.*(ypsilon)|1996-2026|mini|384 168 152 239|slim|vert
ferrari|1975-2026|mid|455 194 119 265|low|round
lamborghini.*urus|2018-2026|suvc|511 202 164 300|low|slim
lamborghini|1975-2026|mid|452 193 117 262|low|slim
mclaren|2011-2026|mid|451 193 120 267|low|slim
lotus.*(elise|exige|evora|emira)|1996-2026|mid|379 172 112 230|low|round
aston martin.*dbx|2020-2026|suvc|504 200 168 306|aston|slim
aston martin|1990-2026|vette|470 190 128 274|aston|slim
maserati.*(levante)|2017-2026|suvc|500 197 168 300|maser|slim
maserati|2000-2026|coupe|488 191 135 294|maser|slim
bentley.*bentayga|2016-2026|suv|514 200 174 300|rolls|dot
bentley|1990-2026|large|530 194 149 307|rolls|dot
rolls.*cullinan|2018-2026|suv|534 216 184 330|rolls|vert
rolls|1980-2026|large|577 199 155 347|rolls|vert
jaguar.*(f-type|f type|xk)|1996-2026|vette|448 192 131 262|jag|slim
jaguar.*(e-pace|f-pace|i-pace)|2016-2026|suvc|473 194 165 287|jag|slim
jaguar.*(xj)|1975-2009|large|499 180 134 287|round4|std
jaguar|2000-2026|fast|495 188 146 296|jag|slim
land rover.*(defender)|1983-2016|gbox|464 179 202 279|roundbox|dot
land rover.*(defender)|2020-2026|gbox|476 200 197 302|roundbox|boxy
land rover.*(evoque|velar)|2011-2026|suvc|437 190 164 268|lr|bar
land rover|1970-2026|suv|495 203 184 292|lr|vert
tesla model s|2012-2026|fast|498 196 144 296|slot|bar
tesla model 3|2017-2026|fast|469 185 144 288|slot|slim
tesla model y|2020-2026|suvc|475 192 162 289|slot|slim
tesla model x|2016-2026|suvc|504 200 168 296|slot|bar
tesla roadster|2008-2012|mid|395 185 113 235|low|round
tesla cybertruck|2023-2026|cyber|568 203 179 363|cyber|bar
(lucid|polestar|nio|xpeng|byd seal|byd han|zeekr)|2019-2026|fast|480 189 145 290|slot|bar
byd.*(atto|yuan|song|tang)|2018-2026|cross|446 188 162 272|slot|bar
byd.*(dolphin|seagull)|2021-2026|golf|429 177 157 270|slot|bar
wuling.*mini|2020-2026|kei|292 149 162 194|slot|vert
wuling|2007-2026|cabk|440 168 177 272|slim|vert
mg.*(zs|hs|marvel)|2017-2026|cross|432 181 164 259|maser|slim
mg|2011-2026|golf|429 184 150 270|slot|bar
toyota.*prius|2004-2022|wedge|448 175 149 270|toyota|vert
toyota.*prius|2023-2026|wedge|460 178 142 275|slot|bar
toyota.*(aqua|yaris|vitz|echo|starlet|auris|vios hatch)|1996-2026|golf|395 170 150 251|toyota|slim
toyota.*corolla hatch|2019-2026|golf|437 179 145 264|toyota|slim
toyota.*(ae86)|1983-1987|coupe|421 163 134 240|std|std
toyota.*corolla|1980-1997|sedan|430 168 138 246|std|std
toyota.*corolla|1998-2026|sedan|458 176 146 265|toyota|slim
toyota.*(camry|crown|mark x|avalon)|1983-2026|sedan|485 183 146 278|toyota|slim
toyota.*(gr86|86|gt86)|2013-2026|coupe|424 178 131 258|low|slim
toyota.*supra|1986-2002|vette|452 181 127 255|low|round
toyota.*supra|2020-2026|coupe|438 185 129 247|low|slim
toyota.*mr2|1985-2005|mid|417 170 124 240|pop|bar
toyota.*(hiace)|1983-2026|cabv|470 170 198 257|slim|vert
toyota.*(hilux)|1989-2026|pickup|533 186 182 309|toyota|vert
toyota.*(land cruiser 70|land cruiser 7)|1984-2026|gbox|491 187 194 273|roundbox|boxy
toyota.*(land cruiser|prado|4runner|sequoia)|1984-2026|suv|495 198 188 285|toyota|vert
toyota.*(alphard|vellfire|noah|voxy|sienta|estima|previa)|1990-2026|ludo|483 181 189 300|lexus|vert
toyota.*(fj)|2006-2014|gbox|467 190 181 269|roundbox|boxy
toyota.*(rav4|harrier|c-hr|yaris cross|corolla cross)|1994-2026|cross|460 185 168 269|toyota|slim
toyota.*(probox|succeed|fielder)|2002-2026|wagon|425 169 153 255|std|vert
lexus.*(rx|nx|ux)|1999-2026|suvc|477 189 169 279|lexus|bar
lexus.*(lx|gx)|1996-2026|suv|500 193 188 285|lexus|vert
lexus.*(lfa|lc)|2010-2026|vette|476 192 134 287|lexus|slim
lexus|1990-2026|sedan|483 181 144 279|lexus|ell
(honda n-?(box|van|wgn|one)|daihatsu (tanto|move|mira|wake|hijet cargo|canbus)|suzuki (wagon r|spacia|every|hustler|lapin|palette)|nissan (roox|dayz|sakura)|mitsubishi (ek|delica mini|minicab))|1998-2026|kei|340 148 170 249|slim|vert
suzuki.*jimny|1998-2026|gbox|348 165 172 225|roundbox|dot
suzuki.*alto|1979-2026|kei|340 148 150 246|slim|vert
(suzuki carry|honda acty|daihatsu hijet|subaru sambar|mitsubishi minicab)|1980-2026|keit|340 148 177 200|slim|dot
suzuki.*(swift|ignis|baleno|celerio)|1990-2026|golf|385 173 150 245|slim|vert
suzuki.*(vitara|sx4|brezza)|1998-2026|cross|417 178 161 250|slim|slim
(maruti|suzuki).*800|1983-2014|golf|334 144 141 218|std|std
honda.*(fit|jazz|brio)|2002-2026|kei|400 169 152 253|honda|vert
honda.*(civic).*(hatch|type r|si)|1992-2026|golf|452 180 142 270|honda|slim
honda.*civic|1984-2000|sedan|440 169 138 262|std|std
honda.*civic|2001-2026|sedan|463 180 142 270|honda|ell
honda.*(accord)|1982-2026|sedan|486 183 146 278|honda|slim
honda.*s2000|2000-2009|convert|412 175 127 240|low|round
(honda|acura).*nsx|1991-2026|mid|443 181 117 253|low|bar
honda.*(freed|stepwgn|stream)|2000-2026|ludo|426 170 171 274|honda|vert
honda.*(cr-v|cr v|hr-v|vezel|br-v)|1997-2026|cross|457 183 168 262|honda|vert
honda e$|2020-2024|mini|389 175 151 253|round|dot
nissan.*(gt-r|gtr)|2009-2026|coupe|471 190 137 278|nissan|round
nissan.*skyline|1989-2002|coupe|460 178 136 266|low|round
nissan.*(silvia|240sx|180sx)|1989-2002|coupe|444 173 128 252|low|std
nissan.*(350z|370z|fairlady|nissan z|400z)|2003-2026|coupe|431 182 132 257|low|slim
nissan.*(leaf)|2011-2026|golf|449 179 154 270|slot|vert
nissan.*(micra|march)|1992-2026|mini|378 166 153 243|round|vert
nissan.*(note|tiida|versa note)|2005-2026|golf|410 170 152 260|nissan|vert
nissan.*(cube)|2002-2014|box|398 170 165 253|std|bar
nissan.*(caravan|nv350|urvan)|1986-2026|cabv|470 170 199 256|slim|vert
nissan.*(serena|elgrand)|1991-2026|ludo|477 174 187 286|nissan|vert
nissan.*(patrol|safari)|1980-2026|suv|505 194 185 297|nissan|vert
nissan.*(navara|frontier)|1998-2026|pickup|526 185 184 315|nissan|vert
nissan.*(qashqai|rogue|x-trail|kicks|juke)|2007-2026|cross|443 184 163 266|nissan|ell
nissan.*(sentra|tsuru|sunny|almera|altima|maxima|teana)|1983-2026|sedan|464 180 146 270|nissan|ell
mazda.*(mx-?5|miata)|1990-1997|convert|395 168 123 227|pop|oval
mazda.*(mx-?5|miata)|1998-2026|convert|394 172 124 232|mazda|round
mazda.*(rx-?7)|1979-2002|vette|429 176 123 243|pop|round
mazda.*(cx-?[3-9]|cx-?[3-9]0)|2007-2026|cross|458 184 168 270|mazda|slim
mazda.*(2|3|demio|323|axela)|1990-2026|golf|428 178 145 264|mazda|round
mazda.*(6|atenza|626)|1990-2026|sedan|487 184 145 283|mazda|slim
subaru.*(outback|legacy wagon|levorg|forester)|1990-2026|wagon|480 183 160 274|subaru|ell
subaru.*(brz)|2013-2026|coupe|424 178 131 258|low|slim
subaru.*(impreza|wrx|legacy)|1990-2026|sedan|459 178 146 263|subaru|ell
mitsubishi.*(lancer|evo)|1992-2017|sedan|454 178 147 265|mitsu|slim
mitsubishi.*(pajero|montero)|1982-2021|suv|490 188 187 278|mitsu|vert
mitsubishi.*(l200|triton)|1996-2026|pickup|530 182 178 300|mitsu|vert
mitsubishi.*(i-miev|i$)|2006-2021|kei|348 148 161 255|slot|vert
mitsubishi.*(outlander|asx|eclipse cross)|2003-2026|cross|440 181 165 267|mitsu|slim
hyundai.*(ioniq 5)|2021-2026|golf|464 189 160 300|pixel|bar
hyundai.*(ioniq 6)|2022-2026|fast|486 188 150 295|pixel|bar
hyundai.*(i10|i20|i30|getz|atos|accent hatch|santro)|1997-2026|golf|404 176 147 257|hyundai|slim
hyundai.*(porter|h-?100)|1996-2026|keit|512 174 197 264|slim|vert
hyundai.*(starex|h-?1|staria)|1997-2026|cabk|515 192 193 320|hyundai|vert
hyundai.*(tucson|creta|kona|bayon|venue|santa fe)|2001-2026|cross|448 187 165 268|hyundai|bar
hyundai|1994-2026|sedan|468 181 144 270|hyundai|slim
kia.*(ev6)|2021-2026|suvc|468 188 155 290|slot|bar
kia.*(picanto|morning|rio|ceed|cerato hatch)|2002-2026|golf|406 173 146 258|kia|slim
kia.*(ray)|2011-2026|kei|360 160 171 252|kia|vert
kia.*(soul)|2009-2026|box|419 180 160 260|kia|vert
kia.*(sportage|sorento|seltos|niro|telluride)|1995-2026|cross|466 187 166 276|kia|bar
kia|1994-2026|sedan|480 184 145 280|kia|bar
ford.*(ka)$|1996-2026|mini|362 164 137 245|round|vert
ford.*(fiesta|focus.*(hatch|st|rs)|escort hatch|figo)|1976-2026|golf|406 174 147 252|ford|slim
ford.*focus|2000-2026|golf|436 181 148 265|ford|slim
ford.*(mondeo|taurus|fusion)|1993-2026|sedan|487 185 148 285|ford|slim
ford.*(transit connect|tourneo connect)|2002-2026|ludov|442 184 184 266|ford|vert
ford.*(transit custom)|2012-2026|cabk|497 199 200 293|ford|vert
ford.*transit|1986-2026|van|553 206 252 330|ford|vert
ford.*(crown victoria)|1992-2011|large|538 199 148 291|std|std
ford.*mustang mach|2021-2026|suvc|471 188 162 298|slot|tri
ford.*mustang|1979-2004|muscle|461 186 135 257|std|tri
ford.*mustang|2005-2014|muscle|478 188 141 272|ponyr|tri
ford.*mustang|2015-2026|muscle|479 192 138 272|pony|tri
ford.*(ford gt|gt)$|2005-2022|mid|464 195 113 271|low|round
ford.*(f150|f-150)|1980-2014|pickup|580 201 192 345|ford|vert
ford.*(f150|f-150)|2015-2026|pickup|589 203 196 368|fordt|vert
ford.*ranger|1999-2026|pickup|536 186 185 322|ford|vert
ford.*bronco|2021-2026|gbox|481 193 184 295|roundbox|boxy
ford.*bronco|1978-1996|gbox|460 201 190 266|std|std
ford.*explorer|1991-2026|suv|501 200 178 302|ford|vert
chevrolet.*corvette|1984-1996|vette|448 180 119 244|pop|round
chevrolet.*corvette|1997-2019|vette|449 188 124 271|low|round
chevrolet.*corvette|2020-2026|mid|463 193 123 272|low|round
chevrolet.*camaro|1982-2002|vette|488 184 130 257|low|bar
chevrolet.*camaro|2010-2026|muscle|478 190 135 281|chevy|round
chevrolet.*(silverado|c1500|k1500|c/k)|1988-2026|pickup|584 203 189 365|chevy|vert
chevrolet.*(tahoe|suburban)|1995-2026|suv|518 204 192 295|chevy|vert
chevrolet.*(bolt|spark|aveo|sonic|onix|beat)|2004-2026|golf|408 174 153 255|chevy|slim
chevrolet.*(impala|caprice)|1977-2026|large|509 185 149 282|chevy|std
chevrolet.*(equinox|trax|blazer|captiva)|2005-2026|cross|465 184 167 273|chevy|ell
chevrolet.*malibu|1997-2026|sedan|486 184 146 283|chevy|slim
gmc.*(sierra|c1500|k1500)|1988-2026|pickup|585 203 191 365|gmc|vert
gmc.*(yukon)|1995-2026|suv|518 204 192 295|gmc|vert
gmc.*hummer|2022-2026|gbox|551 220 206 344|slot|bar
dodge.*(ram|1500)|1994-2026|pickup|582 202 192 357|dodge|vert
ram.*(1500|2500)|2010-2026|pickup|582 202 192 357|dodge|vert
dodge.*viper|1992-2017|vette|446 192 120 251|dodge|slim
dodge.*challenger|2008-2026|retro|502 192 145 295|chal|bar
dodge.*charger|2006-2026|large|504 189 148 305|dodge|bar
chrysler.*300|2005-2026|large|504 188 148 305|rolls|vert
chrysler.*pt cruiser|2001-2010|box|429 170 160 262|round|dot
jeep.*(renegade)|2015-2026|cross|424 181 168 257|roundbox|dot
jeep.*(cherokee)$|1984-2001|gbox|420 172 162 258|std|vert
jeep.*(wrangler unlimited|gladiator)|2007-2026|gbox|479 188 184 301|roundbox|boxy
jeep.*(grand cherokee|cherokee|compass|patriot|liberty)|1993-2026|suv|482 194 176 292|jeep|slim
hummer|2003-2010|gbox|482 206 202 312|roundbox|dot
cadillac.*(escalade)|1999-2026|suv|518 204 191 295|cadi|vert
cadillac|1980-2026|large|510 187 147 290|cadi|vert
lincoln.*(navigator)|1998-2026|suv|534 202 194 311|lincoln|bar
lincoln|1980-2026|large|547 199 149 299|lincoln|bar
buick|1995-2026|large|507 187 150 285|mb|slim
holden.*(ute)|1990-2017|truck|506 190 149 301|chevy|vert
(holden|ford falcon)|1978-2017|sedan|489 190 148 292|chevy|std
(tata|mahindra).*(nexon|punch|xuv|harrier|safari)|2000-2026|cross|400 181 161 250|slim|bar
(tata|mahindra).*(thar|bolero|scorpio)|1990-2026|gbox|399 182 185 245|roundbox|dot
tata.*(nano)|2008-2018|kei|310 150 165 223|slim|vert
(tata|datsun|hindustan)|1957-2026|golf|377 168 153 240|slim|vert`.split('\n').map(l=>{/* the pattern may hold bars of its own */const q=l.split('|'),n=q.length;return{re:new RegExp('^'+(/^\(/.test(q.slice(0,n-5).join('|'))?'':'')+'(?:'+q.slice(0,n-5).join('|')+')'),y:q[n-5].split('-').map(Number),d:q[n-4],s:q[n-3].split(' ').map(Number),f:q[n-2],t:q[n-1]}});
D.cabk=Object.assign({},D.ludov,{as:'van',l:[15,10,2]});
/* the face a maker gives the rest of its cars */
const FACE={bmw:'bmw','mercedes-benz':'mb',audi:'audi',volkswagen:'vw',tesla:'slot',chevrolet:'chevy',gmc:'gmc',dodge:'dodge',ram:'dodge',ford:'ford',toyota:'toyota',scion:'toyota',lexus:'lexus',honda:'honda',acura:'lexus',nissan:'nissan',infiniti:'maser',hyundai:'hyundai',genesis:'aston',kia:'kia',mazda:'mazda',subaru:'subaru',volvo:'volvo',renault:'renault',peugeot:'peugeot',citroen:'citroen',mini:'round',porsche:'round','alfa romeo':'alfa',jaguar:'jag','land rover':'lr',cadillac:'cadi',lincoln:'lincoln',jeep:'jeep',mitsubishi:'mitsu',buick:'mb',chrysler:'mb',pontiac:'bmw',opel:'opel',vauxhall:'opel',skoda:'skoda',maserati:'maser'};
/* the older generations of cf-gens.js */
const GN=(()=>{const X=window.CFGENS;if(!X)return[];for(const n in X.D)if(!D[n])D[n]=X.D[n];
  /* a two-door of the same body: one long door, the post further back */
  for(const n of['kbox','lbox','aero','smooth','cabf','cvic']){const S=D[n];D[n+'2']=Object.assign({},S,{as:'coupe',n:2,a:S.a.map(q=>q&&Object.assign({},q,{p:[q.p[0]-6.5]}))})}
  return X.RAW.split('\n').map(l=>{const q=l.split('|'),n=q.length;return{re:new RegExp('^(?:'+q.slice(0,n-6).join('|')+')'),y:q[n-6].split('-').map(Number),d:q[n-5],s:q[n-4].split(' ').map(Number),f:q[n-3],t:q[n-2],ft:q[n-1]}})})();
const T5={},T6={},r5=v=>Math.round(v/5)*5,nameOf=s=>(s.make+' '+s.model).toLowerCase().replace(/ë/g,'e').replace(/š/g,'s');
const mdL=t=>(t||'').split('\n').filter(Boolean).map(l=>{const q=l.match(/^(.*)\|(\d+-\d+)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)$/);return{re:new RegExp('^'+q[1]+'$'),y:q[2].split('-').map(Number),d:q[3],f:q[4],t:q[5],ft:q[6]}}),MDN=mdL((window.CFGENS||{}).MODERN),MDO=mdL((window.CFGENS||{}).OLDER),MDC=((window.CFGENS||{}).OPEN||'').split('\n').filter(Boolean).map(l=>{const q=l.match(/^(.*)\|(\d+)-(\d+)\|(\w+)$/);return{re:new RegExp('^(?:'+q[1]+')$'),a:+q[2],b:+q[3],d:q[4]}});
/* the look of the years since 2011, once it is clear what kind of body it is (d). null: nothing written down about it */
const mdT=d=>/^mo[dfrt][xc]?$/.test(d)?'t':/^(golf|hatch|micro|hgf|hsp)$/.test(d)?'h':/^(cross2?|suv|suvc)$/.test(d)?'x':/^(sedan|large|coupe|fast|smooth2?|cabf2?)$/.test(d)?'s':'';
/* 1997 to 2010: the same, with a table of its own. Cars with an outline of their own keep it */
const moT=d=>/^(cross2?|suv)$/.test(d)?'x':/^wagon$/.test(d)?'w':/^(sedan|large|coupe|smooth2?|cabf2?|aero|muscle|retro|fast)$/.test(d)?'s':'';
const mdo=(s,n,d)=>{const ty=moT(d);if(!ty)return null;const rt=m=>{const a=(D[m.d]||{}).as;return a==='wagon'?'w':a==='suv'||a==='cross'?'x':'s'},m=MDO.find(r=>s.y>=r.y[0]&&s.y<=r.y[1]&&rt(r)===ty&&r.re.test(n));if(!m)return null;const two=/^(coupe|smooth2|cabf2)$/.test(d)||/^bmw \d{3}c/.test(n),pony=/^(pn05|chl)$/.test(m.d);let e=m.d;if(two&&!pony)e=m.d==='rwb'?'rwbc':'fmtc';return{d:e,f:m.f,t:m.t,ft:m.ft}};
const mdn=(s,n,d,wheels)=>{if(d==='convert'){const m=MDC.find(r=>s.y>=r.a&&s.y<=r.b&&r.re.test(n));return m?{d:m.d,f:'-',t:'-',ft:''}:null}if(d==='wagon'&&s.y>2010)return{d:'wge',f:'-',t:'-',ft:''};if(s.y<2011)return s.y>1996?mdo(s,n,d):null;const ty=mdT(d);if(!ty)return null;const rt=m=>{if(m.d==='-')return ty==='x'||ty==='s'?ty:'';const e=D[m.d]||{};return e.bed?'t':e.as==='hatch'?'h':e.as==='cross'?'x':'s'},m=MDN.find(r=>s.y>=r.y[0]&&s.y<=r.y[1]&&rt(r)===ty&&r.re.test(n));if(!m)return null;
  if(ty==='t')d=m.d+d.slice(3);else if(m.d!=='-'){if(d!=='coupe'&&d!=='suvc')d=m.d;else if(d==='coupe'&&D[m.d+'c'])d=m.d+'c'}
  /* a work truck has plain black bumpers */
  let ft=m.ft;if(ty==='t'&&window.CFLINE&&s.pk!=null&&CFLINE.lev(s)===0)ft='blk';return{d,f:m.f,t:m.t,ft:wheels?ft.replace(/\.?\bw\d\b/,''):ft}};
const genOf=(s,n)=>{const k=n+s.y;return T6[k]!==undefined?T6[k]:T6[k]=GN.find(r=>s.y>=r.y[0]&&s.y<=r.y[1]&&r.re.test(n))||null};
/* which cab an older pickup has: '' short, x stretched, c with four doors. Back then most were short */
const cabOf=(s,kind,g)=>{if(!g||!window.CFGENS.TRUCK.test(g.d)||kind!=='pickup'&&kind!=='truck')return null;if(kind==='truck')return'';if(s.pk==null)return'c';const p=s.pk%20,big=g.s[0]>500,a=s.y<1990?15:s.y<1998?10:5,b=big?s.y<1998?18:12:s.y<2000?20:13;return p<a?'':p<b?'x':'c'};
/* the look of one car as a short text. '' when there is nothing special about it. kind: the general kind the game worked out */
function of(s,kind){if(s.bike||s.trl||!s.make)return'';const n=nameOf(s),LN=window.CFLINE,rw=LN?LN.pick(s,kind):null,ge=genOf(s,n),cab=rw?null:cabOf(s,kind,ge),lv=LN&&s.pk!=null?LN.lev(s):1,k=n+'|'+s.y+kind+(rw?rw.s:'')+(cab||'')+(lv?'':'0')+((s.pk||0)%2?'b':'');if(T5[k]!=null)return T5[k];
  if(rw){if(rw.b==='c'&&kind==='sedan')kind='coupe';else if(rw.b==='p')kind=/Regular/.test(rw.cab)?'truck':'pickup'}let rs=rw?LN.sizeOf(rw).join('-'):'';const raw=!ge||ge.f==='*'?RAW.find(r=>s.y>=r.y[0]&&s.y<=r.y[1]&&r.re.test(n)):null,hit=ge||raw,conv=kind==='convert';let o='',ft=(ge&&ge.ft||'').replace(/ +/g,'.');const plain=lv===0&&s.y>=1990&&s.y<2014&&!/^(bmw|mercedes|audi|lexus|acura|infiniti|cadillac|lincoln|jaguar|porsche|land rover|volvo|genesis|mini|bentley|rolls|maserati|tesla|saab)/.test(n)&&!/^(sports|muscle|convert|large)$/.test(kind);
  const FT=()=>{const a=ft?ft.split('.'):[];if(plain)a.push('w0');return a.length?'//'+a.join('.'):''};
  if(hit){let d=hit.d,L=hit.s;/* a model line often has an open car, a wagon and a two-door too */const as=D[d]?D[d].as:d,f=ge&&ge.f==='*'?(raw?raw.f:FACE[s.make.toLowerCase()]||''):hit.f;
    if(conv&&as!=='convert'){d='convert'}else if(kind==='wagon'&&(as==='sedan'||as==='large')){d=d==='brick'?'brickw':'wagon';L=[L[0]+8,L[1],L[2]+4,L[3]]}else if(d==='sedan'&&kind==='coupe')d='coupe';else if(kind==='coupe'&&D[d+'2'])d+='2';else if(d==='econ'&&kind==='pvan')d='econw';else if(d==='econw'&&kind==='van')d='econ';else if((d==='ludov'||d==='cabk')&&kind!=='van'&&kind!=='hatch')d='ludo';
    else if(kind==='truck'&&d==='pickup'){d='truck';L=[L[0]-25,L[1],L[2]-3,L[3]-20]}
    else if(ge&&window.CFGENS.TRUCK.test(d)){if(rw)d+=/Regular/.test(rw.cab)?'':/Crew|Mega|Double|Unlimited|^$/.test(rw.cab)?'c':'x';else if(d==='mod'){if(cab==='')L=[L[0]-25,L[1],L[2]-3,L[3]-20];d+=cab||''}else if(cab||L[0]>=550){/* the big ones of the late nineties are written down with the longer cab */d+=cab||'';const l=L[0],e=cab==='c'?l>=550?14:l>=500?65:45:cab?l>=550?0:45:-42;L=[L[0]+e,L[1],L[2]+2,L[3]+e]}}
    /* the measured body has the last word on what kind of car it is: an SUV of a sedan maker is no sedan, and a car with a trunk is no hatchback */
    {const SD=/^(sedan|large|smooth2?|cabf2?|aero|coupe)$/.test(d),HB=/^(golf|hatch)$/.test(d),b=rw?rw.b:'',z=rw?LN.sizeOf(rw):[],H=z[2]||L[2],M=' '+n+' ',five=/hatch|5-? ?d(oo)?r| 5 |type r| (st|rs|gt|im|speed ?3|speed3|sport) |mazdaspeed/.test(M);
     const cl=s.cls||'',wag=/Wagon/.test(cl)&&/ (avant|sportcombi|sportwagen|alltrack|cruiser|skyhawk|allroad) /.test(M);
     if(/ (suburban|tahoe|yukon|expedition|navigator|escalade|sequoia|armada) /.test(M)&&/^(pickup|truck|modc?|cross2?|sedan|large)$/.test(d))d='suv';
     else if(wag&&/^(coupe|convert|notch|golf|sedan|cabf|cabf2|fast)$/.test(d))d='wagon';
     else if(d==='coupe'&&/^audi (a4|s4|rs4|a6|s6|rs6|a8|s8|a3|s3) /.test(n+' ')&&!/coupe|2 ?dr/.test(M))d='sedan';
     else if(d==='coupe'&&/ (quattroporte|ghibli|cls\d*) /.test(M))d='sedan';else if(/^cadillac xts/.test(n))d='large';else if(/ (cla|a) ?\d{2,3}/.test(M)&&/^mercedes/.test(n)&&HB)d='sedan';
     else if(/^mazda b?\d{4} /.test(n+' ')&&HB)d='rnd';else if(/x1\/?9/.test(M))d='sports';
     else if(!conv&&(SD||HB)&&(b==='u'||!b&&/^(suv|cross)$/.test(kind)))d=/ (x2|x4|x6|fx\d*|qx70) |gl[ce].*coupe/.test(M)?'suvc':H>=183||kind==='suv'&&H>=177?'suv':H<=160?'cross2':'cross';
     else if((SD||HB)&&(b==='n'||b==='m'||kind==='minivan'))d='minivan';
     else if(SD&&d!=='coupe'&&b==='h'&&z[0]<=456&&!/ (s80|rs ?7|a7) /.test(M))d='golf';
     else if(HB&&(b==='s'||b==='c')&&z[6]>=25){if(five||kind==='hatch'&&!/^(bmw|audi|mercedes|saab|honda)/.test(n)&&(s.pk||0)%2===0){z[0]=Math.max(400,z[0]-10);z[6]=0;rs=z.join('-')}else d=/2 ?dr|2-door| 1[23]\d ?i? /.test(M)||b==='c'&&!/ cla/.test(M)?'coupe':'sedan'}
     else if(d==='large'&&(b==='c'||/ (continental gt|wraith) /.test(M)&&!conv))d='coupe';else if(SD&&d!=='coupe'&&z[2]>=158&&b==='h')d='golf';
     if(d==='wedge'&&z[6]||/^cross2?$/.test(d)&&z[6]>=25&&/ sx4 /.test(M)){if(/sedan/.test(M))d='sedan';else{z[6]=0;rs=z.join('-')}}}
    const mo=mdn(s,n,d,plain||/w\d/.test(ft));let f1=f,t1=hit.t;if(mo){d=mo.d;if(mo.f!=='-')f1=mo.f;if(mo.t!=='-')t1=mo.t;if(mo.ft)ft=(ft?ft+'.':'')+mo.ft}
    const y=s.wm?[s.wm[0],s.wm[1],s.wm[2]||L[2],s.wm[3]||L[3]]:L;o='d:'+d+'/'+(rs||y.map(r5).join('-'))+'/'+f1+'/'+t1+FT()}
  else{const f=FACE[s.make.toLowerCase()],zz=rw&&LN.sizeOf(rw);if(zz&&rw.b==='h'&&/^(sedan|large)$/.test(kind)&&zz[0]<=456)kind='golf';else if(zz&&rw.b==='s'&&kind==='hatch'&&zz[6]>=25)kind='sedan';const mo=mdn(s,n,kind,plain);if(mo&&mo.ft)ft=mo.ft;if(mo||f||s.wm||rs)o='d:'+(mo?mo.d:kind)+'/'+(rs||(s.wm?s.wm.map(r5).join('-'):mo&&D[mo.d]?/^cross/.test(D[mo.d].as||mo.d)?'470-189-169-280':D[mo.d].as==='coupe'?'460-184-139-275':'470-184-143-280':''))+'/'+(mo&&mo.f!=='-'?mo.f:f||'')+'/'+(mo&&mo.t!=='-'?mo.t:'')+FT()}
  return T5[k]=o}
const cabWord=(s,kind)=>{const c=cabOf(s,kind,genOf(s,nameOf(s)));return c==null?'':c==='c'?'Crew Cab':c==='x'?'Extended Cab':'Regular Cab'};
/* what strangers drive, so that a street has different cars on it. Only a few, because each one is a model to build */
const ROAD={us:[['d:pickup/590-205-195-370/fordt/vert',.09],['d:pickup/590-205-195-370/fordt/vert//L40.T30.Ym.w3.K25',.03],['d:pickup/585-205-190-365/chevy/vert',.08],['d:pickup/580-200-190-355/dodge/vert',.04],['d:sedan/485-185-145-280/toyota/slim',.12],['d:sedan/485-185-145-280/honda/slim',.09],['d:cross/460-185-170-270/toyota/slim',.12],['d:cross/455-185-170-260/honda/vert',.08],['d:suv/500-200-180-300/ford/vert',.09],['d:suv/520-205-190-295/chevy/vert',.06],['d:suvc/475-190-160-290/slot/slim',.05],['d:muscle/480-190-140-270/pony/tri',.03],['d:sedan/465-180-145-280/bmw/ell',.03],['d:minivan/510-200-175-305/honda/vert',.05],['d:golf/425-180-145-260/vw/std',.04]],
 eu:[['d:golf/425-180-145-260/vw/std',.16],['d:golf/405-175-145-260/renault/slim',.12],['d:golf/405-175-145-255/peugeot/slim',.1],['d:golf/410-175-145-255/opel/slim',.09],['d:wagon/470-185-145-270/skoda/ell',.1],['d:sedan/465-180-145-280/bmw/ell',.06],['d:wagon/485-185-145-285/audi/slim',.06],['d:mini/355-165-150-230/round/vert',.06],['d:ludov/440-185-180-280/peugeot/vert',.07],['d:cross/445-185-165-265/nissan/ell',.09],['d:cross/435-180-170-265/slim/vert',.05],['d:fast/470-185-145-290/slot/slim',.04]],
 jp:[['d:kei/340-150-170-250/slim/vert',.3],['d:golf/395-170-150-250/toyota/slim',.14],['d:wedge/450-175-150-270/toyota/vert',.1],['d:ludo/485-180-190-300/lexus/vert',.13],['d:keit/340-150-175-200/slim/dot',.07],['d:cabv/470-170-200-255/slim/vert',.08],['d:kei/400-170-150-255/honda/vert',.08],['d:sedan/485-185-145-280/toyota/slim',.1]]};
const road=(region,h)=>{const l=ROAD[region]||ROAD.us;let t=0;for(const q of l)t+=q[1];h=(h%1)*t;for(const q of l){h-=q[1];if(h<=0)return q[0]}return l[0][0]};
const rowFor=s=>genOf(s,nameOf(s))||RAW.find(r=>s.y>=r.y[0]&&s.y<=r.y[1]&&r.re.test(nameOf(s)))||null;
window.CFLOOK={D,of,cabWord,rowFor,road,ROAD,n:RAW.length,rows:RAW};
})();

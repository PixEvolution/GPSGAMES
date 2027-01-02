/* CARPG — Redline Digital. Older generations: what each company built from 1984 until the measured cars of cf-lineup.js begin.
   Outlines of their own for the shapes of those years, and one line for each generation: which outline, its size, its face, its tail lamps and what stands out on it.
   Sizes are the ones the makers gave, rounded; a few are estimates. No badges or logos. The game runs without this file. */
(()=>{'use strict';
const T0=(b,w,k,x,r)=>({x:x||[25,95.5],r:r||7.9,b,w,p:[],k});
/* a pickup drawn once with a short cab. The longer cabs come from it: the back of the cab moves toward the tail */
const D={
 kbox:{as:'sedan',l:[21.4,4.4,5],a:[{x:[26.4,92.4],r:7.4,b:'4.4,37.4,1.2/3,31,1/3,26.6,1/4.2,20,1.1,.1/26.5,19,1.2,.1/32.5,8.6,2.2,.1/61,8.4,2.4,.2/73,18.8,1.2,.1/111.6,21.2,1.4,.2/115.8,22.6,.9/116.8,27,.7/116.8,34,1/114.8,37.4,1.2',w:'28.8,18.4,.8/34,10.4,1.6/59.8,10.2,1.4/68.8,19.2,.7',p:[50.8,36],k:[26.5,32.5,61,73]},null,null]},
 lbox:{as:'large',l:[22.4,4.8,4],a:[{x:[29.6,93.4],r:7.2,b:'4,37.2,1.2/2.8,31,1/2.8,27.4,1/4,21.4,1.2,.1/28,20.4,1.4,.1/34.6,10.6,2.4,.1/62,10.4,2.6,.2/73,20.2,1.3,.1/112,22.6,1.4,.2/116.2,24,.9/117.2,28,.7/117.2,34.4,1/115.2,37.2,1.2',w:'30.4,19.8,.8/36.2,12.4,1.7/60.8,12.2,1.6/69,20.6,.7',p:[51.6,37.6],k:[28,34.6,62,73]},null,null]},
 aero:{as:'sedan',l:[20.8,5,6.4],a:[{x:[26,92.6],r:7.6,b:'5,38,2/3.4,32,2/3.6,26,2/5.4,19.6,2.2,.4/21,17.8,4,.4/36.5,9.2,7,.9/61,8.6,6,.4/80.5,19.2,3.4,.3/108,23.4,5,.8/115,27.2,2.6/116.8,32.4,2/114.8,38,2',w:'21.6,18.2,1.4/37.2,10.8,5,.4/60.4,10.4,3.4,.3/75.6,19.8,.9',p:[52,32.6],k:[21,36.5,61,80.5]},null,null]},
 smooth:{as:'sedan',l:[20.6,4.8,6.4],a:[{x:[26,93],r:7.7,b:'5,38,1.8/3.5,31.6,1.6/3.7,26,1.6/5.2,19.4,1.8,.3/22,17.9,3,.3/36.2,9.1,6.5,.7/62.4,8.6,6,.4/82,19,3,.3/109,23.2,4.4,.6/115.4,26.6,2/116.8,31.6,1.6/114.8,38,1.8',w:'24.4,18.2,1.1/37.6,10.6,4,.3/61.2,10.3,3,.2/77.4,19.6,.9',p:[52.4,33.6],k:[22,36.2,62.4,82]},null,null]},
 wdg:{as:'sports',n:2,l:[21.4,4,8],a:[{x:[28,91.6],r:8.8,b:'6,38.2,1.6/4,31,1.4/5,22.4,1.2/8,20.4,1.4,.2/27,18.4,2,.3/43,13.3,3,.3/58,13,3,.2/85,22.8,2.5,.3/106,28,4,.6/116.2,33.2,1.4/116.8,35.4,1/114.6,38.4,1.4',w:'39,19.4,1.5/46,15,2,.2/57,14.8,2,.2/78.4,22.6,.8',p:[],k:[25,43,58,85]},null,null]},
 cabf:{as:'sedan',l:[21,5,7],a:[{x:[25.4,94.4],r:7.9,b:'5.4,38.4,2/3.4,32,2/3.8,25.6,2/5.8,19,2,.4/17.4,17.6,3.6,.4/34,8.9,9,1/60.5,8.4,8,.5/88.4,20.6,3.4,.5/108.6,24.6,5,.8/115.2,28.4,3/116.8,33.4,2/114.8,38.4,2',w:'20.4,18.2,1.3/36,10.5,6,.4/59,10.2,4,.3/83,21,1',p:[52.6,31.6],k:[17.4,34,60.5,88.4]},null,null]},
 cvic:{as:'large',l:[22,5,5.6],a:[{x:[28.4,93.4],r:7.6,b:'4.6,37.8,1.8/3,31.6,1.6/3.2,26.4,1.6/4.8,20.6,1.8,.3/24.6,19.2,3,.3/38,10.8,6,.7/62,10.4,5,.4/79.4,20.6,2.8,.3/110,23.6,4,.5/115.8,26.4,1.8/117,31,1.6/115,37.8,1.8',w:'27.2,19.8,1/39.4,12.3,3.6,.3/60.8,12,3,.2/75,21,.9',p:[53.4,35.4],k:[24.6,38,62,79.4]},null,null]},
 notch:{as:'muscle',n:2,l:[22.4,4.4,3],a:[{x:[28,94],r:7.6,b:'4.6,37.2,1.4/3,30.4,1/3,26.4,1/4.4,21,1.3,.1/29.6,20,1.6,.1/36.4,11.2,3,.2/58,10.8,3,.2/70.6,20.4,1.4,.1/112,22.6,1.6,.2/116.2,24.4,1/117,29,.9/117,34.6,1.2/115,37.2,1.4',w:'34.6,19.8,.9/38.4,12.8,1.8/56.8,12.5,1.8/66.6,20.8,.8',p:[43.4],k:[29.6,36.4,58,70.6]},null,null]},
 cpe90:{as:'coupe',n:2,l:[21.4,4.2,7],a:[{x:[25.6,93],r:7.9,b:'6,37.8,1.8/3.8,31.4,1.8/4.4,25.4,1.8/7.4,20,1.8,.3/18,18.4,4,.6/41,9.9,8,.9/57.4,9.5,6,.4/78.6,20,3,.3/107,25,6.5,1/115,29.4,2.4/116.4,33.6,1.6/114.2,37.8,1.8',w:'29,18.9,1.2/43.4,11.7,4.4,.3/55.8,11.5,3,.2/73.4,20.7,.8',p:[45.6],k:[18,41,57.4,78.6]},null,null]},
 fox:{as:'muscle',n:2,l:[21.6,5.4,3],a:[{x:[27,94],r:7.8,b:'5,37,1.3/3.6,30.6,1/3.6,26.6,1/5,20.6,1.4,.1/19.6,19.2,2.6,.4/40.6,10.4,4,.3/57,10,3,.2/70.4,20.2,1.6,.2/110.6,23,2,.4/115.6,25.6,1.3/116.6,30,1/116.4,34.4,1.2/114.2,37,1.4',w:'31,19.4,1/41.4,12,2.4,.1/55.6,11.7,2,.1/66.4,20.6,.8',p:[45.4],k:[19.6,40.6,57,70.4]},null,null]},
 sn95:{as:'muscle',n:2,l:[21.4,4.6,4],a:[{x:[27,94.4],r:8.2,b:'5.2,38,1.8/3.4,31.6,1.8/3.8,25.4,1.8/5.8,19.8,1.8,.3/21,18.6,3,.4/37.6,10.8,6,.6/56,10.4,5,.4/73,20.8,2.6,.3/108,24,5,.8/115.4,28,2.4/116.8,32.6,1.8/114.6,38,1.8',w:'31.4,19.6,1.1/40.6,12.6,3,.2/54.4,12.3,2.6,.2/68.6,21.2,.9',p:[44.6],k:[21,37.6,56,73]},null,null]},
 retro:{as:'muscle',n:2,l:[20.8,4.4,3],a:[null,...[1,2].map(()=>({x:[26.4,94.6],r:8.6,b:'4.8,38,1.6/3.3,31.6,1.2/3.1,25.4,1.2/4.7,19.6,1.3,.1/21,17.9,3,.3/39.6,10.4,6,.6/56.4,9.8,5,.4/73,19.2,2,.2/110,20.9,2,.2/115.4,22.8,1/116.5,26.8,.9/116.8,32.6,1.2/114.8,38,1.6',w:'32.6,18.8,1.1/42,12.3,3.4,.2/54.6,11.9,3,.2/68.6,19.8,.9',p:[45.4],k:[21,39.6,56.4,73]}))]},
 /* the Mustang from 2015 on and the Camaro from 2010 on: long flat hood, a low roof, a short square tail */
 pn15:{as:'muscle',n:2,l:[20.2,4.8,3],a:[null,null,{x:[26.4,95],r:8.9,b:'5,38.2,1.6/3.2,32.4,1.4/3.3,26,1/4,18.9,1/13.4,18.4,2,.2/38,10.8,8,.7/57,10.2,6,.4/75,19.6,2.4,.2/108,21.4,3,.3/115.2,23.6,1.3/116.8,28,1/117,33,1.6/115,38.2,1.8',w:'28,18.4,1.1/42.4,12.6,4,.2/55,12,3.4,.2/70.8,20.2,.9',p:[45.8],k:[13.4,38.4,57,75]}]},
 cm10:{as:'muscle',n:2,l:[19.8,5,3],a:[null,null,{x:[26.2,94.6],r:9.2,b:'4.8,38,1.6/3,32,1.4/3,25.6,1/4.4,18,1/17,17.2,2.4,.2/38.6,10.9,6,.5/58,10.2,5,.3/74.6,18.6,2,.2/110,20,2.2,.3/116,22.2,1/117.2,28,1/117.2,33,1.4/115,38,1.6',w:'33,17.6,1/42,13,3,.2/55.6,12.3,3,.2/70.2,19,.8',p:[46],k:[17,38.6,58,74.6]}]},
 /* the body styles of the years since about 2011. One outline for every sedan made them all look like one car.
    rws: rear drive, a long hood, the front wheels far forward, an upright nose. fws: a family sedan with the cabin far forward and a real trunk lid.
    cvf: the roof runs down to a short high tail. chg: high shoulders, small windows, square corners. bxs: an upright crossover with a flat hood */
 /* the roof is what tells sedans apart from the side. rws: a flat roof, steep back glass, the window kinks up at the back. fws: an even arch in the middle.
    cvf: the roof keeps falling to the tail, with a long pointed back window. chg: low flat roof with a wide post behind small windows. tre: a tall square cabin like a 300 */
 rws:{as:'sedan',l:[20.4,5.2,7],a:[null,null,{x:[26.5,96.2],r:8.6,b:'5.2,38.5,2/3.2,33,1.8/3.4,26,1.4/4.8,18.2,1.2,.2/19.5,17.2,1.8,.2/35,10.3,4.4,.2/49,8.9,5,.1/62,9.6,4,.2/80,19.4,2.6,.2/109,22.4,3.4,.4/115.6,25,1.8/117,30,1.4/116.8,34,1.6/115,38.5,1.6',w:'29.4,18.2,.8/28.2,15.6,1/36.6,11.9,2.4,.1/49,10.8,4/60.6,11.4,2.6,.2/76.6,20.3,1',p:[52.4,33.6],k:[19.5,35,62,80]}]},
 rwsc:{as:'coupe',n:2,l:[20.6,5,7],a:[null,null,{x:[26.5,96.2],r:8.8,b:'5.2,38.5,2/3.2,33,1.8/3.4,26,1.4/5,18.6,1.2,.2/17,17.5,2,.2/37,10.9,6,.4/48,9.4,5,.1/58.5,10,4,.2/79,19.6,2.6,.2/109,22.6,3.4,.4/115.6,25.2,1.8/117,30,1.4/116.8,34,1.6/115,38.5,1.6',w:'32,18.6,.8/30.6,16.2,1/39.6,12.5,3,.2/48,11.3,4/57,11.9,2.6,.2/75.4,20.5,1',p:[46],k:[17,37,58.5,79]}]},
 fws:{as:'sedan',l:[21.4,5.2,6.6],a:[null,null,{x:[25.6,94],r:8.2,b:'5,38.4,1.8/3.2,33,1.8/3.4,26,1.6/5,19,1.4,.2/20.5,18,2,.2/36,9.9,6,.5/50,8.6,6,.2/66,9.6,6,.4/87.5,19.8,4,.5/108.4,24.6,5.5,.7/115.4,28.4,2.6/117,33.4,1.8/115,38.4,1.6',w:'25.4,18.5,1.1/37.6,11.6,4,.4/50,10.5,5,.1/64,11.3,4,.3/83,20.4,1.2',p:[54.4,35.4],k:[20.5,36,66,87.5]}]},
 cvf:{as:'sedan',l:[20.4,5.6,7],a:[null,null,{x:[26,95],r:8.5,b:'5.4,38.5,1.8/3.2,32.6,1.6/3.6,25.6,1.4/6.2,18,1,.1/12.5,17,1.4,.1/33,11.8,12,.3/50,9,7,.2/64,9.5,6,.4/86,20,4,.5/108,24.2,5,.6/115.6,27.6,2/117,32.8,1.6/115,38.5,1.6',w:'18.4,17.6,.8/34,13.4,8,.2/50,10.9,6,.2/62,11.3,4,.3/82,20.6,1.2',p:[54.6,34.6],k:[12.5,42,64,86]}]},
 chg:{as:'large',l:[19.6,4.8,5],a:[null,null,{x:[26.6,95.4],r:8.8,b:'5,38.4,1.6/3,32.6,1.4/3,25.6,1.2/4.2,17.6,1.1,.1/17.6,16.8,1.8,.2/36,9.8,4,.2/50,8.9,4/61,9.3,4,.2/80.6,18.2,2.2,.2/110,20.4,2.6,.3/116,22.6,1.2/117.2,28,1/117.2,33.4,1.4/115.2,38.4,1.6',w:'32.4,17.2,1/40,11.9,2.6,.1/50,11.3,3/59.6,11.6,2.4,.2/76.6,18.8,1',p:[53.6],k:[17.6,36,61,80.6]}]},
 tre:{as:'large',l:[19.6,5.4,5],a:[null,null,{x:[26.6,95.6],r:9,b:'5,38.4,1.6/3,32.6,1.4/3,25.6,1.2/4,17.4,1,.1/18.6,16.8,1.4,.1/29.6,9.4,3,.1/48,8.6,3/63,8.9,3.4,.1/79.6,17.6,1.8,.1/111,19,2,.2/116.6,20.8,1/117.4,27,.8/117.4,33.4,1.3/115.4,38.4,1.6',w:'27.4,17,.8/32.6,11.8,1.8/48,11.2,3/61.6,11.4,2.4,.1/75.6,18,.9',p:[53.4,35],k:[18.6,29.6,63,79.6]}]},
 /* hatchbacks. hgf: upright with a thick post, like a Golf. hsp: the back window lies almost flat */
 hgf:{as:'hatch',l:[17.6,6.2,5.4],a:[null,null,{x:[26.4,95.8],r:8.5,b:'6.4,38.4,1.8/4.2,32,1.6/4.2,24.6,1.6/5.4,16.8,1.4,.1/12,6.4,2,.2/17,4.8,1.4/61,4.7,5,.3/84,17.2,2.4,.2/108.6,21.6,3.6,.5/115.2,25.6,2.2/116.8,32,1.6/114.6,38.4,1.6',w:'25,16,1/28.6,7.5,1.6/59.6,7.3,3,.2/79,18,1',p:[52.4,33.6],k:[5.6,12,61,84]}]},
 hsp:{as:'hatch',l:[18.2,5.6,7],a:[null,null,{x:[26.4,95.4],r:8.6,b:'6,38.4,1.8/3.8,32.4,1.8/4,25.6,1.4/5.6,17.6,1.1,.1/9.6,14.6,1.4,.1/26,6.8,4,.2/46,4.9,6,.2/62,5.6,6,.4/86,18,3,.3/108.4,23.6,5,.6/115,27.6,2.4/117,33,1.6/114.6,38.4,1.6',w:'21,16,1/31,9.3,3,.2/47,7.5,6,.1/60.5,7.9,4,.3/80.6,18.8,1',p:[53,34],k:[9.6,26,62,86]}]},
 bxs:{as:'cross',l:[15.6,7,5],a:[null,null,{x:[25,94.4],r:9.5,b:'5.6,37.4,1.6/3.6,31.6,1.4/3.6,24,1.4/4.6,14.4,1.4,.1/8.4,4.4,2.4,.2/12.6,3,1.6/62,2.6,5,.3/79,15.6,2.2,.2/110,17,2.6,.3/115.8,19.4,1.6/117,26,1.4/117,32,1.5/115,37.4,1.5',w:'8.8,14,1.1/13.4,5.4,2,.2/60,5.2,3,.3/74.6,16,1',p:[53.4,31],k:[4.8,9,62,79]}]},
 fbod:{as:'sports',n:2,l:[21.6,4,6],a:[{x:[27,94],r:8.3,b:'5.6,37.8,2/3.6,32,2/4.2,25.4,2/7,20,2,.3/19,18.6,5,.7/42,10.8,9,.8/56.4,10.6,5,.3/81,22.2,3,.4/106,26.6,7,1/114.8,31,2.6/116.6,34.6,1.6/114.2,37.8,1.8',w:'32,19.4,1.3/44.4,12.6,4,.3/55,12.5,3,.2/75.4,22.6,.9',p:[45],k:[19,42,56.4,81]},null,null]},
 sq:{as:'truck',bed:1,n:2,l:[20,6.4,2],a:[T0('3.6,35.6,.9/2.6,31,.7/2.6,28.4,.5/3,18.6,.6/52,18.4,.4/52.6,8.4,1.6/54.6,6.6,1.4/69,6.4,2,.1/77.4,17.8,1,.1/111.8,19,1.2,.1/115.6,20.2,.8/116.8,24,.6/117,33,.8/115,35.6,.9','55,17.2,.6/55.4,8.6,1/67.4,8.4,1.2/73.4,18,.6',[52,53,69,77.4]),null,null]},
 obs:{as:'truck',bed:1,n:2,l:[19.6,6.8,2.6],a:[T0('3.8,35.7,1/2.6,31,.8/2.6,28.4,.5/3,18.4,.7/51.6,18.2,.4/52.2,8.2,2/54.6,6.2,1.6/68.8,6,2.6,.2/79.6,17.9,1.4,.1/111.4,19.8,1.8,.2/115.6,21.4,1/116.8,25.4,.8/117,33.4,1/115,35.7,1','54.8,17.2,.7/55.2,8.4,1.2/67,8.2,1.6/75.4,18.2,.7',[51.6,52.8,68.8,79.6]),null,null]},
 rig:{as:'truck',bed:1,n:2,l:[19,7,2.8],a:[T0('4,36.2,1/2.6,31.4,.8/2.6,28.6,.5/3,17.4,.8/50,17.4,.4/50.6,7.8,2.6/53,5.6,2/67.6,5.4,4,.2/80.6,16,1.6,.1/104,16.2,2.6,.2/112.6,17.2,2,.1/116,19.4,1.4,.1/117,25,1.2/117.2,32.6,1.2/115.2,36.2,1.1','53,16.6,.8/53.6,7.8,1.4/65.8,7.6,2,.1/76.4,16.8,.8',[50,51.2,67.6,80.6],[25,95.4],8.2),null,null]},
 mod:{as:'truck',bed:1,n:2,l:[17.4,7.6,3],a:[null,null,T0('4,36.4,1/2.6,31.4,.8/2.6,28.6,.5/3,16.4,.9/48.4,16.4,.4/49,7.6,2.4/51.6,5.2,2.2/66.8,5,5,.3/81.6,16.2,2,.2/109.8,17.2,2,.2/115.4,18.4,1.6/117,22.6,1.2/117.2,31.6,1.2/115.4,36.4,1.2','51.6,15.8,.9/52.2,7.2,1.4/65.2,6.9,2.4,.2/77.4,16.6,.8',[48.4,49.6,66.8,81.6],[25,95.6],8.5)]},
 /* mof: the front window dips down ahead of the mirror. mor: softer, the hood falls toward the nose. mot: a smaller truck with a raked cab and a window line that climbs */
 mof:{as:'truck',bed:1,n:2,l:[17,7.8,3],a:[null,null,T0('4,36.4,1/2.6,31.4,.8/2.6,28.6,.5/3,16,.8/48.4,16,.4/49,7.4,2/51.2,5.1,1.8/67,5,4,.2/81.6,15.8,1.6,.1/111,16.4,1.4,.1/116,17.4,1.1/117.2,21.6,1/117.3,31.6,1.2/115.6,36.4,1.2','51.6,15.2,.8/52.2,7.2,1.3/65.4,6.9,2,.2/77.8,17.3,.7/70.8,17.3,1.6/67.6,15.2,1.6',[48.4,49.6,67,81.6],[25,95.6],8.6)]},
 mor:{as:'truck',bed:1,n:2,l:[17.6,7.6,3],a:[null,null,T0('4,36.4,1/2.6,31.4,.8/2.6,28.6,.5/3.2,16.8,1.2/48.4,16.8,.5/49.4,7.8,3/52.6,5.2,3/66,5,6,.4/82.4,16.6,2.6,.3/104,17.6,6,.5/114,20.4,3,.3/116.8,25,1.6/117.2,31.6,1.3/115.2,36.4,1.3','51.8,16.1,1/53,7.4,2/64.4,7,3.2,.3/78,17,.9',[48.4,50,66,82.4],[25,95.4],8.7)]},
 mot:{as:'truck',bed:1,n:2,l:[17,7.4,3],a:[null,null,T0('4.2,36.2,1/2.8,31.4,.8/2.8,28.4,.5/3.2,15.8,1/48.4,15.8,.4/49.2,7.8,2.4/52,5.2,2.2/64.8,5,4.6,.3/82.6,15.8,2.2,.2/107,17.6,4.4,.5/114.6,20.2,2.2/117,26,1.4/117,31.4,1.3/115,36.2,1.2','51.6,14.9,.9/52.4,7.3,1.4/63.4,6.9,2.6,.2/78.2,16.5,.8',[48.4,49.8,64.8,82.6],[25,95],9)]},
 rnd:{as:'truck',bed:1,n:2,l:[18.8,6.8,2.8],a:[null,T0('4.4,36.4,1/2.6,31.6,.8/2.6,28.8,.5/3.2,17.4,1/48.4,17.4,.5/49.2,8,3/52,5.8,3/66.4,5.6,6,.3/82,17.6,2.5,.3/109.6,20.4,3,.4/115,23.4,1.8/116.4,31,1.2/114.8,36.4,1.4','51.8,16.8,1/52.6,8.4,1.6/64.6,8,3,.2/77.6,18,1',[48.4,50,66.4,82],[25,95],8.2),null]},
 sqs:{as:'suv',l:[17,7.4,2],a:[{x:[25.6,95],r:8.7,b:'4.6,36.6,1/3.2,30.6,.8/3.2,25.6,.8/3.6,16.6,.6/4.4,4.4,1.6/7,3,1.2/63,2.8,2,.1/72.6,15.6,1,.1/110.6,17.2,1.2,.1/115.2,18.6,.8/116.6,23,.7/116.8,33,.9/114.8,36.6,1',w:'7,15.4,.7/7.8,5.4,1/61.2,5.2,1.2/68.4,15.8,.6',p:[50,29],k:[3.8,4.8,63,72.6]},null,null]},
 xj:{as:'suv',l:[17.4,6.6,2.6],a:[{x:[25.4,93],r:8.9,b:'5,36.4,1/3.6,30.6,.8/3.6,26,.7/4,17,.7/7.4,4.8,1.6,.1/10,3.4,1.4/61.6,3.2,2,.1/74,16.6,1,.1/111,18.4,1.2,.1/115.4,19.8,.8/116.4,24,.7/116.4,33,.9/114.6,36.4,1',w:'8,15.8,.7/10.8,5.8,1.2/60,5.6,1.4/69.6,16.8,.6',p:[52,31],k:[4.4,8,61.6,74]},null,null]},
 cvan:{as:'minivan',sl:1,l:[17,7.4,2.6],a:[{x:[26,93],r:7.2,b:'5.6,37.4,1.3/4.2,31,1/4.2,26,1/4.8,16,1.3/7,5.8,2.2,.1/10.6,4.4,1.6/65.4,4.2,3,.2/84,17.6,1.6,.1/110.4,21.4,2,.3/115.2,23.4,1.1/116.4,28,.9/116.4,34,1.2/114.2,37.4,1.3',w:'8,16.6,.8/10,6.8,1.4/63.8,6.6,2,.1/78.4,18,.7',p:[54,32],k:[4.6,7.6,65.4,84]},null,null]},
 astro:{as:'minivan',sl:1,l:[16.6,8,2.2],a:[{x:[26.4,95],r:7.6,b:'5,37,1.2/3.6,31,1/3.6,26,1/4,5,1.8/6.4,3.2,1.4/70,3,3,.2/87.6,17,1.6,.1/110.6,20.4,1.8,.2/115.4,22.4,1/116.6,27,.9/116.6,33.6,1.1/114.4,37,1.2',w:'7,16,.8/7.4,6,1.2/68.4,5.8,1.8,.1/82.4,17.2,.7',p:[57,31],k:[3.9,4.8,70,87.6]},null,null]},
 econ:{as:'van',n:2,sl:1,l:[16.4,8.4,2.4],a:[{x:[25.5,97],r:7.4,b:'4.4,37,1.3/3,31,1/3,27,1/3.4,4.4,2/6,2.4,1.5/79,2.2,4,.2/92.4,15.8,1.6,.1/110.6,19.4,2,.3/115.6,21.8,1.2/116.8,27,.9/116.8,34,1.2/114.6,37,1.3',w:'69.6,15.2,.8/70,5.4,1.2/77.4,5.4,2/87.4,15.6,.7',p:[],k:[3.4,4.4,79,92.4]},null,null]},
 cross2:{as:'cross',l:[16.4,6.4,6],a:[null,null,{x:[25,94],r:9.3,b:'6,37.4,1.8/4,31.6,1.6/4,24,1.6/5.6,14.6,1.6,.2/11,4.2,2.6,.2/15.6,2.8,1.8/60,2.4,8,.5/80,15.4,2.6,.3/108.6,17.4,3.4,.4/115,20.4,2.2/116.8,27,1.6/116.8,32,1.6/115,37.2,1.6',w:'11.4,14,1.3/16.6,5.6,2.2,.2/57.8,5.2,4,.3/75.4,16,1',p:[52.4,31.4],k:[5.8,11.6,60,80]}]}};
D.econw=Object.assign({},D.econ,{as:'pvan',a:D.econ.a.map(q=>q&&Object.assign({},q,{w:'7,14.8,.9/7.4,5.4,1.3/77.4,5.4,2/87.4,15.6,.7',p:[67.6,47,27]}))});
/* the longer cabs */
for(const n of['sq','obs','rig','mod','mof','mor','mot','rnd']){const S=D[n],mv=(s,k0,d)=>s.split('/').map(c=>{const v=c.split(',');if(+v[0]>=k0-.1&&+v[0]<k0+5)v[0]=(+v[0]-d).toFixed(1);return v.join(',')}).join('/');for(const[t,d,p,nn]of[['x',7,1,2],['c',13,0,4]])D[n+t]=Object.assign({},S,{as:'pickup',n:nn,a:S.a.map(q=>q&&Object.assign({},q,{b:mv(q.b,q.k[0],d),w:mv(q.w,q.k[0],d),p:[p?54.6:56],k:[q.k[0]-d,q.k[1]-d,q.k[2],q.k[3]]}))})}
/* a pickup name in the lines below may get x (extended cab) or c (crew cab) at the end */
const TRUCK=/^(sq|obs|rig|mod|mof|mor|mot|rnd)$/;
/* name | years | outline | length, width, height, wheelbase in cm | face | tail lamps | what stands out.
   e0 e1 e2: looks like the years to 1996, to 2009, newer. sp1 sp2 wing: spoilers. sc: hood scoop. fl: flares. cl: cladding. tt: two colors. wd: wood sides. rk: roof rack. tire: spare on the back. w0..w6: wheels */
const RAW=`acura integra.*|1986-1989|cpe90|435 171 135 245|pop|std|w1
acura integra.*|1990-1993|cpe90|439 171 133 255|h90|bar|e1
acura integra.*|1994-2001|cpe90|438 171 134 257|bug4|slim|e1
acura legend.*|1986-1990|smooth|481 173 139 276|h90|bar|
acura legend.*|1991-1995|smooth|495 181 140 291|h90|bar|e1
acura vigor.*|1992-1994|smooth|483 178 137 281|h90|bar|e1
acura.*(2\\.5tl|3\\.2tl|3\\.2 tl)|1995-1998|smooth|487 179 140 284|h90|bar|e1
acura.*tl|1999-2003|sedan|490 179 143 275|acu|slim|
acura.*tl|2004-2008|sedan|473 184 144 274|acu|slim|
acura tsx.*|2004-2008|sedan|466 176 146 267|acu|slim|
acura.*(rl)|1996-2004|large|499 182 143 291|acu|bar|e1
acura.*(rl)|2005-2008|sedan|492 185 145 280|acu|slim|
acura.*(cl)|1997-2003|coupe|483 178 139 272|acu|slim|e1
acura rsx.*|2002-2006|coupe|438 173 139 257|acu|dot|sp1
acura slx.*|1996-1999|suv|466 184 184 276|acu|vert|e1 cl
acura mdx.*|2001-2006|suv|479 196 174 270|acu|vert|
acura mdx.*|2007-2009|suv|484 199 173 275|acu|slim|
acura rdx.*|2007-2009|cross|459 187 166 265|acu|vert|
audi.*(4000|80|90)|1984-1994|brick|443 169 139 254|h90|bar|
audi.*(5000|100|200|a6)|1984-1997|aero|479 181 142 269|h90|bar|
buick century.*|1984-1996|kbox|480 176 137 266|bui|bar|chr
buick century.*|1997-2005|sedan|494 185 144 277|bui|bar|
buick regal.*|1984-1987|notch|509 182 139 275|bui|bar|chr
buick regal.*|1988-1996|smooth|493 184 138 273|bui|bar|e1
buick regal.*|1997-2004|sedan|498 185 144 277|bui|std|
buick (lesabre|electra|park avenue).*|1984-1991|lbox|499 184 139 281|bui|bar|chr
buick (lesabre|park avenue).*|1992-1999|aero|508 189 141 281|bui|bar|e1 chr
buick (lesabre|park avenue).*|2000-2005|large|508 187 145 285|bui|bar|chr
buick roadmaster.*(wagon)|1991-1996|wagon|553 203 153 294|bui|vert|e1 wd rk
buick roadmaster.*|1991-1996|cvic|548 199 142 294|bui|bar|e1 chr
buick (skylark|somerset).*|1984-1991|kbox|460 169 135 263|bui|bar|
buick skylark.*|1992-1998|smooth|480 174 135 263|bui|bar|e1
buick skyhawk.*|1984-1989|kbox|445 165 137 257|bui|std|
buick riviera.*|1984-1985|notch|524 185 138 290|bui|bar|chr
buick riviera.*|1986-1993|notch|477 182 136 274|bui|bar|chr
buick riviera.*|1995-1999|cpe90|526 190 139 289|bui|bar|e1
buick reatta.*|1988-1991|cpe90|466 185 130 250|pop|bar|e1
buick estate.*|1984-1990|wagon|559 201 150 294|bui|vert|wd rk
buick lacrosse.*|2005-2009|sedan|503 185 146 281|bui|std|
buick lucerne.*|2006-2011|large|516 187 147 294|bui|std|
buick rendezvous.*|2002-2007|cross|474 187 175 285|bui|vert|cl
buick rainier.*|2004-2007|suv|491 191 183 287|bui|vert|
buick terraza.*|2005-2007|minivan|521 183 183 307|bui|vert|
cadillac.*(cimarron)|1984-1988|kbox|451 165 132 257|cad80|vert|chr
cadillac.*(deville|fleetwood|sixty special|brougham|funeral|limousine|commercial)|1984-1988|lbox|546 192 144 300|cad80|vert|chr
cadillac.*(deville|fleetwood|sixty special|brougham|funeral|limousine|commercial)|1989-1993|lbox|523 186 139 289|cad80|vert|chr
cadillac.*(deville|fleetwood|concours|brougham|funeral|limousine|commercial)|1994-1999|cvic|533 195 143 289|cad80|vert|chr e1
cadillac.*(deville|dts|funeral|limousine|commercial)|2000-2011|large|526 189 144 293|cadi|vert|chr
cadillac.*seville|1984-1991|lbox|484 181 136 274|cad80|bar|chr
cadillac.*seville|1992-2004|smooth|514 189 139 282|cadi|bar|e1
cadillac.*(eldorado|allante)|1984-1991|notch|486 183 135 274|cad80|vert|chr
cadillac.*(eldorado)|1992-2002|cpe90|514 192 137 274|cadi|vert|e1
cadillac.*(catera)|1997-2001|sedan|493 179 143 273|cadi|std|
cadillac.*(cts)|2003-2007|sedan|483 179 144 288|cadi|vert|
cadillac.*(xlr)|2004-2009|convert|451 184 128 269|cadi|vert|
cadillac.*(srx)|2004-2009|cross|495 184 172 296|cadi|vert|
cadillac.*(escalade)|1999-2000|suv|511 196 189 298|cadi|vert|cl
cadillac.*(escalade)|2002-2006|suv|505 201 193 295|cadi|vert|cl chr
chevrolet celebrity.*wagon|1984-1990|wagon|486 176 138 266|q80|vert|
chevrolet celebrity.*|1984-1990|kbox|478 176 137 266|q80|bar|
chevrolet citation.*|1984-1985|hatch|449 173 135 266|q80|std|
chevrolet chevette.*|1984-1987|golf|419 157 134 247|s80|std|
chevrolet cavalier.*wagon|1984-1994|wagon|450 167 139 257|s80|std|
chevrolet cavalier.*|1984-1987|kbox|442 165 136 257|q80|std|
chevrolet cavalier.*|1988-1994|kbox|452 168 135 257|slotc|bar|
chevrolet cavalier.*|1995-2005|cabf|458 172 139 264|slotc|bar|e1
chevrolet (corsica).*|1987-1996|aero|466 173 143 263|slotc|bar|
chevrolet (beretta).*|1987-1996|cpe90|475 173 134 263|slotc|bar|e1 sp1
chevrolet lumina.*(minivan|apv)|1990-1996|minivan|494 188 167 279|slotc|vert|e1
chevrolet lumina.*|1990-1994|smooth|504 182 135 273|slotc|bar|
chevrolet lumina.*|1995-2001|cabf|510 184 140 273|slotc|bar|e1
chevrolet malibu.*|1997-2003|cabf|484 176 143 272|chv90|std|e1
chevrolet malibu.*maxx|2004-2007|wagon|477 177 147 285|chevy|round|
chevrolet malibu.*|2004-2007|sedan|478 178 146 270|chevy|std|
chevrolet impala.*|1994-1996|cvic|545 199 139 294|chv90|std|e1 blk
chevrolet impala.*|2000-2005|large|508 185 146 281|chevy|round|
chevrolet caprice.*wagon|1984-1990|wagon|559 201 148 294|q80|vert|wd rk
chevrolet caprice.*|1984-1990|lbox|539 192 143 294|q80|tri|chr
chevrolet caprice.*wagon|1991-1996|wagon|553 202 155 294|chv90|vert|e1 rk
chevrolet caprice.*|1991-1996|cvic|544 196 142 294|chv90|std|e1
chevrolet monte carlo.*|1984-1988|notch|509 182 138 274|q80|bar|
chevrolet monte carlo.*|1995-1999|cpe90|510 184 137 273|slotc|bar|e1
chevrolet monte carlo.*|2000-2007|coupe|502 185 140 281|chevy|round|sp1
chevrolet camaro.*|1984-1992|fox|488 185 127 256|cam82|bar|sp1
chevrolet camaro.*|1993-2002|fbod|491 188 130 257|low|bar|e1 sp1
chevrolet corvette.*|1984-1996|vette|448 180 119 244|pop|round|
chevrolet corvette.*|1997-2004|vette|456 187 121 265|pop|round|e1
chevrolet cobalt.*|2005-2010|sedan|458 172 145 262|chevy|dot|
chevrolet (prizm|nova).*|1984-1992|kbox|422 164 134 243|s80|std|
chevrolet (prizm|nova).*|1993-2002|smooth|442 169 135 246|h90|std|e1
chevrolet (metro|sprint).*|1985-1994|micro|375 159 134 227|s80|std|
chevrolet metro.*|1995-2001|micro|379 159 139 237|slim|std|e1
chevrolet spectrum.*|1985-1988|golf|402 161 134 240|s80|std|
chevrolet aveo.*|2004-2008|sedan|431 171 150 248|chevy|std|
chevrolet (c1500|k1500|c10|k10|c15|k15|r10|v10|c20|k20|r1500|v1500|r25|v25|c25|k25|r2500|v2500|pickup|c2500|k2500|c\\/k|r15|v15).*|1984-1987|sq|539 203 178 334|bt80|vert|chr
chevrolet (c1500|k1500|c10|k10|c15|k15|c20|k20|c25|k25|pickup|c2500|k2500|silverado|c\\/k).*|1988-1998|obs|541 195 179 334|ch88|vert|chr
chevrolet (c1500|k1500|silverado|c2500|k2500|c15|k15).*|1999-2002|rnd|579 199 181 364|ch99|vert|chr
chevrolet (c1500|k1500|silverado|c2500|k2500|c15|k15|ss).*|2003-2007|rnd|579 199 181 364|ch03|vert|
chevrolet s10.*(blazer)|1984-1994|xj|432 166 163 255|bt80|vert|
chevrolet s10.*|1984-1993|sq|452 164 155 275|bt80|vert|
chevrolet s10.*|1994-2004|rnd|484 172 160 276|ch88|vert|e1
chevrolet colorado.*|2004-2012|rnd|526 172 165 320|ch03|vert|
chevrolet (blazer|k5|k10 blazer).*|1984-1991|sqs|469 202 187 271|bt80|vert|chr
chevrolet blazer.*1500|1992-1994|suv|477 197 181 283|ch88|vert|chr
chevrolet blazer.*|1995-2005|suv|460 172 163 272|ch88|vert|e1
chevrolet tahoe.*|1995-1999|suv|506 196 184 298|ch88|vert|chr
chevrolet tahoe.*|2000-2006|suv|500 200 190 295|ch99|vert|
chevrolet suburban.*|1984-1991|sqs|556 202 183 329|bt80|vert|chr
chevrolet suburban.*|1992-1999|suv|558 196 180 334|ch88|vert|chr
chevrolet suburban.*|2000-2006|suv|557 200 190 330|ch99|vert|
chevrolet avalanche.*|2002-2006|suv|563 203 187 330|ch03|vert|cl
chevrolet trailblazer.*|2002-2009|suv|487 190 183 287|ch03|vert|
chevrolet (tracker).*|1989-1998|jeep|362 163 167 220|s80|vert|tire e0
chevrolet (tracker).*|1999-2004|cross|413 171 169 248|slim|vert|tire cl
chevrolet equinox.*|2005-2009|cross|480 181 170 286|chevy|vert|
chevrolet hhr.*|2006-2011|box|448 176 160 263|chevy|round|
chevrolet ssr.*|2003-2006|truck|486 199 163 295|chevy|round|
chevrolet uplander.*|2005-2009|minivan|519 183 183 307|chevy|vert|
chevrolet venture.*|1997-2005|minivan|475 183 171 284|slotc|vert|e1
chevrolet astro.*|1985-1994|astro|449 196 187 282|bt80|vert|
chevrolet astro.*|1995-2005|astro|481 197 190 282|ch88|vert|e1
chevrolet (g10|g20|g30|g1500|g2500|g3500|g15|g25|g35|chevy van|sportvan|van|sport van).*(passenger|sport|wagon)|1984-1995|econw|513 201 204 318|bt80|vert|chr
chevrolet (g10|g20|g30|g1500|g2500|g3500|g15|g25|g35|chevy van|sportvan|van|sport van).*|1984-1995|econ|513 201 204 318|bt80|vert|chr
chevrolet (express|van|g1500|g2500|g3500|g15|g25|g35).*passenger|1996-2026|econw|569 201 207 343|ch03|vert|e1
chevrolet (express|van|g1500|g2500|g3500|g15|g25|g35).*|1996-2026|econ|569 201 207 343|ch03|vert|e1
chrysler (lebaron).*(convertible)|1984-1986|convert|456 173 133 255|q80|bar|chr
chrysler (lebaron).*(convertible)|1987-1995|convert|470 174 133 255|pop|bar|e1
chrysler (lebaron|e class|new yorker|executive).*|1984-1995|kbox|455 173 135 255|q80|bar|chr
chrysler (laser).*|1984-1986|fox|440 176 128 246|cam82|bar|
chrysler (fifth avenue|new yorker fifth|imperial).*|1984-1993|lbox|523 184 140 286|q80|bar|chr
chrysler (lhs|300m|300 m|new yorker|concorde).*|1994-1997|cabf|527 189 142 287|slotc|bar|e1
chrysler (concorde|lhs|300m|300 m).*|1998-2004|cabf|512 189 142 287|chry|std|e1
chrysler (cirrus).*|1995-2000|cabf|475 182 138 274|chry|std|e1
chrysler sebring.*convertible|1996-2006|convert|492 176 139 269|chry|std|e1
chrysler sebring.*|1995-2000|cpe90|487 178 135 263|chry|std|e1
chrysler sebring.*|2001-2006|cabf|484 179 139 274|chry|std|e1
chrysler sebring.*|2007-2010|sedan|485 181 150 277|chry|std|
chrysler pt cruiser.*|2001-2010|box|429 170 160 262|ptc|dot|
chrysler crossfire.*|2004-2008|coupe|406 177 131 240|chry|slim|
chrysler prowler.*|2001-2002|convert|420 194 129 288|low|dot|
chrysler pacifica.*|2004-2008|cross|505 201 169 295|chry|vert|
chrysler aspen.*|2007-2009|suv|510 193 188 303|chry|vert|chr
chrysler (town|voyager|grand voyager).*|1984-1990|cvan|483 183 165 303|q80|vert|wd rk
chrysler (town|voyager|grand voyager).*|1991-1995|cvan|490 183 169 303|cara|vert|e1 rk
chrysler (town|voyager|grand voyager).*|1996-2007|minivan|509 200 175 303|chry|vert|e1
(daewoo|suzuki) (lanos|nubira|leganza|forenza|reno|verona).*|1998-2008|sedan|450 172 143 260|slim|std|
dodge (omni|charger|024).*|1984-1990|golf|414 167 135 252|q80|std|
dodge (aries|600|400|lancer|dynasty).*|1984-1993|kbox|454 173 134 255|q80|bar|
dodge (diplomat).*|1984-1989|lbox|522 188 140 286|q80|bar|chr
dodge (shadow).*|1987-1994|aero|436 171 134 246|cross80|bar|n4
dodge (spirit).*|1989-1995|kbox|460 173 135 263|cross80|bar|
dodge (daytona).*|1984-1993|fox|455 176 128 246|pop|bar|sp1
dodge (stealth).*|1991-1996|cpe90|455 184 128 247|pop|bar|e1 sp2
dodge (neon).*|1995-1999|cabf|436 171 134 264|neon|dot|e1
dodge (neon).*|2000-2005|cabf|443 171 142 267|crossn|std|e1
dodge (avenger).*|1995-2000|cpe90|476 175 135 264|low|bar|e1 sp1
dodge (avenger).*|2007-2014|sedan|485 182 150 277|dodge|std|
dodge (intrepid|monaco).*|1990-1997|cabf|513 189 143 287|cross80|bar|e1
dodge (intrepid).*|1998-2004|cabf|518 190 142 287|crossn|bar|e1
dodge (stratus).*|1995-2000|cabf|473 182 138 274|crossn|std|e1
dodge (stratus).*|2001-2006|cabf|486 179 139 274|crossn|std|e1
dodge (charger).*|2006-2010|large|508 189 148 305|dodge|bar|
dodge (magnum).*|2005-2008|wagon|502 188 148 305|dodge|vert|blk
dodge (caliber).*|2007-2012|cross|441 175 153 264|dodge|std|cl
dodge (viper).*|1992-2002|vette|449 192 117 244|low|std|e1
dodge (viper).*|2003-2010|vette|446 191 121 251|crossn|slim|
dodge (colt).*(wagon|vista)|1984-1994|wagon|450 164 158 263|s80|vert|
dodge (colt).*|1984-1995|golf|400 164 132 238|s80|std|
dodge (caravan|grand caravan|mini ram).*|1984-1990|cvan|447 177 165 285|q80|vert|wd
dodge (caravan|grand caravan).*|1991-1995|cvan|489 183 168 303|cara|vert|e1
dodge (caravan|grand caravan).*|1996-2000|minivan|507 195 174 303|crossn|vert|e1
dodge (caravan|grand caravan).*|2001-2007|minivan|509 200 175 303|crossn|vert|
dodge (b150|b250|b350|b1500|b2500|b3500|ram van|ram wagon|van).*(wagon|passenger)|1984-2003|econw|520 203 202 324|bt80|vert|chr e0
dodge (b150|b250|b350|b1500|b2500|b3500|ram van|ram wagon|van).*|1984-2003|econ|520 203 202 324|bt80|vert|chr e0
dodge (ramcharger|aw100|aw150|ad100|ad150).*|1984-1993|sqs|469 202 185 269|cross80t|vert|chr
dodge (ram 50|power ram 50|ram50).*|1984-1993|sq|470 165 156 279|s80|vert|
dodge (d100|d150|d250|w100|w150|w250|power ram|ram|d\\/w|cab).*|1984-1993|sq|532 202 177 333|cross80t|vert|chr
dodge (rampage).*|1984-1984|truck|467 170 132 264|q80|vert|
dodge ram.*|1994-2001|rig|570 202 183 352|ram94|vert|chr
dodge ram.*|2002-2008|rig|578 202 190 357|ram02|vert|chr e1
dodge dakota.*|1987-1996|sq|480 173 163 284|cross80t|vert|
dodge dakota.*|1997-2004|rig|497 182 168 284|ram94|vert|e1
dodge dakota.*|2005-2011|mod|555 189 174 333|ram02|vert|e1
dodge durango.*|1998-2003|suv|491 182 185 294|ram94|vert|e1
dodge durango.*|2004-2009|suv|510 193 189 303|ram02|vert|
dodge nitro.*|2007-2011|gbox|454 186 178 276|dodge|vert|e2
dodge raider.*|1987-1989|jeep|399 168 184 235|s80|vert|tire
eagle (talon).*|1990-1998|cpe90|438 170 131 247|low|bar|e1 sp1
eagle (vision).*|1993-1997|cabf|512 189 143 287|slotc|bar|e1
eagle (premier).*|1988-1992|aero|490 178 139 269|h90|bar|
eagle (summit).*|1989-1996|smooth|432 167 135 250|h90|std|
eagle (medallion).*|1988-1989|aero|468 175 141 260|h90|bar|
(american motors corporation|eagle) eagle.*|1984-1988|wagon|457 184 140 278|q80|vert|wd fl
american motors corporation.*|1984-1988|kbox|442 165 137 247|round|bar|
ford (escort|exp|lynx).*wagon|1984-1999|wagon|434 170 136 250|fo90|vert|
ford (escort|exp).*|1984-1990|golf|422 167 136 239|fo80|bar|
ford (escort).*|1991-1996|smooth|432 169 133 250|fo90|bar|
ford (escort).*|1997-2003|cabf|443 170 135 250|oval|std|e1
ford tempo.*|1984-1994|aero|448 173 134 254|fo80|bar|
ford ltd crown.*wagon|1984-1991|wagon|550 201 145 290|q80|vert|wd rk
ford (ltd crown|crown|country squire).*|1984-1991|lbox|536 197 141 290|q80|bar|chr
ford (ltd).*|1984-1986|kbox|499 180 136 268|q80|bar|chr
ford crown.*|1992-1997|cvic|538 198 144 290|fo90|bar|e1
ford crown.*|1998-2011|cvic|538 199 144 291|fo98|std|e1
ford taurus.*wagon|1986-1995|wagon|487 180 140 269|aero|vert|rk
ford taurus.*wagon|1996-2005|wagon|507 185 146 276|oval|vert|e1 rk
ford taurus x.*|2008-2009|cross|509 189 171 287|bar3|vert|
ford taurus.*|1986-1991|aero|478 180 138 269|aero|bar|
ford taurus.*|1992-1995|aero|488 180 138 269|aero|bar|e1
ford taurus.*|1996-1999|cabf|502 185 140 276|oval|ell|e1
ford taurus.*|2000-2007|cabf|502 185 142 276|fo98|std|e1
ford taurus.*|2008-2009|large|513 189 156 287|bar3|std|
ford (five hundred|500|freestyle).*|2005-2007|large|510 189 156 287|fo98|std|
ford contour.*|1995-2000|cabf|468 175 138 270|oval|std|e1
ford fusion.*|2006-2009|sedan|483 183 142 273|bar3|std|
ford focus.*wagon|2000-2007|wagon|454 170 145 261|fo98|vert|
ford focus.*|2000-2007|sedan|443 170 143 261|fo98|tri|
ford (thunderbird).*|1984-1986|notch|502 181 135 264|q80|bar|
ford (thunderbird).*|1987-1988|cpe90|513 181 136 265|fo90|bar|e1
ford (thunderbird).*|1989-1997|cpe90|505 185 133 287|fo90|bar|e1
ford (thunderbird).*|2002-2005|convert|473 183 132 272|oval|round|
ford mustang.*|1984-1986|fox|455 175 132 255|quad84|tri|
ford mustang.*|1987-1993|fox|456 175 132 255|fo90|tri|
ford mustang.*|1994-1998|sn95|461 182 135 257|horse|tri|e1
ford mustang.*|1999-2004|sn95|465 186 135 257|horse|tri|e1 sc
ford mustang.*|2015-2026|pn15|479 192 138 272|mus15|tri|e2 w3
chevrolet camaro.*|2010-2026|cm10|478 190 135 281|cam16|quad|e2 w3
ford mustang.*|2005-2009|muscle|477 188 138 272|ponyr|tri|
ford probe.*|1989-1992|cpe90|450 172 132 251|pop|bar|e1
ford probe.*|1993-1997|cpe90|454 177 131 261|pop|bar|e1 sp1
ford (festiva|aspire).*|1988-1997|micro|361 160 141 230|s80|std|
ford (aerostar).*|1986-1997|astro|444 182 185 302|fo90|vert|
ford windstar.*|1995-1998|minivan|511 191 173 307|oval|vert|e1
ford (windstar|freestar).*|1999-2007|minivan|510 194 175 307|fo98|vert|
ford (bronco ii).*|1984-1990|xj|402 173 174 239|fo80t|vert|n2
ford bronco.*|1984-1986|sqs|451 197 189 266|fo80t|vert|n2 chr
ford bronco.*|1987-1996|sqs|466 201 189 266|fo87|vert|n2 chr tire
ford explorer.*trac.*|2001-2010|pickup|535 187 183 332|bar3|vert|cl
ford explorer.*|1991-1994|suv|468 178 171 284|fo87|vert|e0
ford explorer.*|1995-2001|suv|484 178 172 284|oval|vert|e1
ford explorer.*|2002-2005|suv|481 183 183 289|fo98|vert|
ford explorer.*|2006-2010|suv|491 187 185 289|bar3|vert|chr
ford expedition.*|1997-2002|suv|520 200 194 302|fo97|vert|cl
ford expedition.*|2003-2006|suv|522 200 197 302|fo97|vert|cl
ford excursion.*|2000-2005|suv|576 203 196 348|sd99|vert|chr
ford escape.*|2001-2007|cross|442 178 170 262|fo98|vert|
ford freestyle.*|2005-2007|cross|508 189 165 287|fo98|vert|cl
ford ranger.*|1984-1988|sq|446 170 163 274|fo80t|vert|
ford ranger.*|1989-1992|obs|446 170 163 274|fo87|vert|
ford ranger.*|1993-1997|rnd|468 176 164 274|fo87|vert|e1
ford ranger.*|1998-2011|rnd|479 176 168 283|fo98|vert|e1
ford (f100|f150|f250|f350|f-150).*|1984-1986|sq|533 200 178 338|fo80t|vert|chr
ford (f150|f250|f350|f-150).*|1987-1991|obs|533 201 180 338|fo87|vert|chr
ford (f150|f250|f350|f-150).*|1992-1996|obs|540 201 180 338|fo87|vert|chr
ford (f150|f-150|f250|heritage).*|1997-2003|rnd|559 201 185 352|fo97|vert|e1 chr
ford (f150|f-150).*|2004-2008|mod|583 200 189 367|fo04|vert|e1 chr
ford (e150|e250|e350|e100|econoline|club).*(wagon|club|passenger)|1984-1991|econw|523 203 205 351|fo80t|vert|chr
ford (e150|e250|e350|e100|econoline).*|1984-1991|econ|523 203 205 351|fo80t|vert|chr
ford (e150|e250|e350|econoline|club).*(wagon|club|passenger)|1992-2014|econw|538 201 208 351|fo97|vert|e1
ford (e150|e250|e350|econoline).*|1992-2014|econ|538 201 208 351|fo97|vert|e1
ford (gt)$|2005-2006|mid|464 195 113 271|low|round|
geo metro.*|1989-1994|micro|374 158 132 227|slim|std|e0
geo metro.*|1995-1997|micro|379 159 139 237|slim|std|e1
geo prizm.*|1989-1992|smooth|433 166 133 243|h90|std|
geo prizm.*|1993-1997|smooth|439 169 135 246|h90|std|e1
geo storm.*|1990-1993|cpe90|415 169 131 245|slim|bar|e1
geo spectrum.*|1989-1989|golf|402 161 134 240|s80|std|
geo tracker.*|1989-1997|jeep|362 163 167 220|s80|vert|tire
gmc (s15|sonoma|syclone).*(jimmy)|1984-1994|xj|432 166 163 255|bt80|vert|
gmc (s15|syclone).*|1984-1991|sq|452 164 155 275|bt80|vert|
gmc sonoma.*|1991-1993|sq|452 164 155 275|bt80|vert|
gmc sonoma.*|1994-2004|rnd|484 172 160 276|gm99|vert|e1
gmc (jimmy).*|1984-1991|sqs|469 202 187 271|bt80|vert|chr
gmc (jimmy|envoy).*|1992-2001|suv|460 172 163 272|gm99|vert|e1
gmc envoy.*|2002-2009|suv|486 190 183 287|gm99|vert|
gmc (safari).*|1985-1994|astro|449 196 187 282|bt80|vert|
gmc (safari).*|1995-2005|astro|481 197 190 282|gm99|vert|e1
gmc (c15|k15|c10|k10|c1500|k1500|c25|k25|c2500|k2500|r15|v15|r1500|v1500|r25|v25|r2500|v2500|pickup).*(suburban)|1984-1991|sqs|556 202 183 329|bt80|vert|chr
gmc suburban.*|1984-1991|sqs|556 202 183 329|bt80|vert|chr
gmc suburban.*|1992-1999|suv|558 196 180 334|gm88|vert|chr
gmc (c1500|k1500|c10|k10|c15|k15|c20|k20|c25|k25|c2500|k2500|r15|v15|r1500|v1500|r25|v25|r2500|v2500|pickup).*|1984-1987|sq|539 203 178 334|bt80|vert|chr
gmc (c1500|k1500|c10|k10|c15|k15|c20|k20|c25|k25|sierra|c2500|k2500|pickup).*|1988-1998|obs|541 195 179 334|gm88|vert|chr
gmc (c1500|k1500|sierra|c15|k15|c25|k25|c2500|k2500).*|1999-2007|rnd|579 199 181 364|gm99|vert|chr
gmc yukon.*|1992-1999|suv|506 196 184 298|gm88|vert|chr
gmc yukon.*xl.*|2000-2006|suv|557 200 190 330|gm99|vert|
gmc yukon.*|2000-2006|suv|505 200 190 295|gm99|vert|
gmc canyon.*|2004-2012|rnd|526 172 165 320|gm99|vert|
gmc (g15|g25|g35|g1500|g2500|g3500|g10|g20|g30|rally|vandura).*(passenger|rally|wagon)|1984-1995|econw|513 201 204 318|bt80|vert|chr
gmc (g15|g25|g35|g1500|g2500|g3500|g10|g20|g30|vandura).*|1984-1995|econ|513 201 204 318|bt80|vert|chr
gmc (savana|g1500|g2500|g3500|g15|g25|g35).*passenger|1996-2026|econw|569 201 207 343|gm99|vert|e1
gmc (savana|g1500|g2500|g3500|g15|g25|g35).*|1996-2026|econ|569 201 207 343|gm99|vert|e1
honda accord.*wagon|1991-1997|wagon|472 171 140 272|h90|vert|e1 rk
honda accord.*coupe|1988-1997|cpe90|467 173 136 272|h90|bar|e1
honda accord.*|1984-1985|kbox|441 165 137 245|q80|bar|
honda accord.*|1986-1989|smooth|454 171 135 260|pop|bar|
honda accord.*|1990-1993|smooth|470 170 137 272|h90|bar|
honda accord.*|1994-1997|smooth|467 178 140 272|h90|bar|e1
honda accord.*|1998-2002|sedan|480 179 145 271|h98|std|
honda accord.*|2003-2007|sedan|481 182 145 274|honda|slim|
honda civic.*(crx|cr-x)|1984-1987|cpe90|367 162 129 220|s80|bar|
honda (civic crx|crx).*|1988-1991|cpe90|375 167 127 230|h90|bar|
honda civic.*(del sol)|1993-1997|convert|399 169 125 237|h90|std|e1
honda civic.*(wagon)|1984-1991|wagon|411 169 147 250|s80|vert|
honda civic.*(hatch|3dr)|1984-1987|golf|381 163 134 238|s80|std|
honda civic.*(hatch|3dr|hb).*|1988-1991|golf|397 167 133 250|h90|std|
honda civic.*(hatch|3dr|hb).*|1992-2000|golf|408 170 134 257|h90|std|e1
honda civic.*|1984-1987|kbox|414 163 138 245|s80|std|
honda civic.*|1988-1991|smooth|423 168 136 250|h90|std|
honda civic.*|1992-1995|smooth|440 169 138 262|h90|std|e1
honda civic.*|1996-2000|smooth|444 171 139 262|h98|std|e1
honda civic.*|2001-2005|sedan|444 171 144 262|h98|std|
honda prelude.*|1984-1987|cpe90|430 169 130 245|pop|bar|
honda prelude.*|1988-1991|cpe90|446 171 130 257|pop|bar|e1
honda prelude.*|1992-1996|cpe90|444 177 129 255|h90|bar|e1
honda prelude.*|1997-2001|cpe90|452 175 132 259|h98|std|e1
honda s2000.*|2000-2009|convert|412 175 127 240|low|round|
honda insight.*|2000-2006|coupe|395 170 136 240|low|std|
honda odyssey.*|1995-1998|minivan|475 179 164 283|h98|std|e1
honda odyssey.*|1999-2004|minivan|511 192 174 300|h98|vert|e1
honda odyssey.*|2005-2010|minivan|511 196 175 300|honda|vert|
honda passport.*|1994-1997|suv|447 169 166 276|rod|vert|e1 tire
honda passport.*|1998-2002|suv|451 179 169 270|rod|vert|e1
honda (cr-v|crv).*|1997-2001|cross|447 175 167 262|h98|vert|tire cl
honda (cr-v|crv).*|2002-2006|cross|454 178 168 262|honda|vert|tire
honda element.*|2003-2011|box|430 182 179 258|elem|vert|cl
honda pilot.*|2003-2008|suv|478 197 179 270|honda|vert|
honda ridgeline.*|2006-2014|pickup|525 198 179 310|honda|vert|
hummer h2.*|2003-2009|gbox|482 206 198 312|hum|dot|e2 cl rk
hummer h3.*|2006-2010|gbox|474 190 189 284|hum|vert|e2 cl
(am general|hummer) (hummer|h1).*|1984-2006|gbox|469 220 190 330|hum|dot|fl
hyundai (excel|precis).*|1986-1994|golf|410 160 138 238|s80|std|
hyundai accent.*|1995-1999|cabf|412 162 139 240|slim|std|e1
hyundai accent.*|2000-2005|sedan|423 167 140 244|slim|std|
hyundai (elantra).*|1992-2000|smooth|442 170 139 255|slim|std|e1
hyundai (elantra).*|2001-2006|sedan|450 172 143 261|hyun0|std|
hyundai (elantra).*|2007-2010|sedan|451 177 148 265|hyun0|std|
hyundai (sonata).*|1989-1998|smooth|469 177 140 270|h90|bar|e1
hyundai (sonata).*|1999-2005|sedan|472 182 141 270|hyun0|dot|
hyundai (sonata).*|2006-2009|sedan|480 183 147 273|hyun0|slim|
hyundai scoupe.*|1991-1995|cpe90|421 163 130 238|slim|bar|e1
hyundai tiburon.*|1997-2008|cpe90|440 176 133 253|low|std|e1
hyundai (santa fe).*|2001-2006|cross|450 184 168 262|hyun0|vert|cl
hyundai (tucson).*|2005-2009|cross|433 180 168 263|hyun0|vert|cl
hyundai (azera|xg).*|2001-2011|large|490 186 149 278|hyun0|std|chr
hyundai (entourage).*|2007-2009|minivan|513 198 176 302|hyun0|vert|
hyundai veracruz.*|2007-2012|suv|484 194 175 280|hyun0|slim|
infiniti (g20).*|1991-2002|smooth|444 170 139 255|h90|bar|e1
infiniti (j30).*|1993-1997|aero|486 177 139 276|inf|bar|e1
infiniti (q45).*|1990-1996|smooth|507 183 143 288|slim|bar|e1
infiniti (q45).*|1997-2006|large|507 184 145 283|inf|std|
infiniti (i30|i35).*|1996-2004|sedan|482 177 141 270|inf|bar|
infiniti (m30).*|1990-1992|notch|480 169 137 262|h90|bar|
infiniti (m45|m35).*|2003-2010|sedan|493 180 151 290|inf|slim|
infiniti (g35|g37).*coupe|2003-2007|coupe|463 182 139 285|inf|ell|
infiniti (g35).*|2003-2006|sedan|474 175 147 285|inf|slim|
infiniti (qx4).*|1997-2003|suv|467 184 180 270|inf|vert|cl
infiniti (qx56).*|2004-2010|suv|526 200 200 313|inf|vert|chr
infiniti (fx35|fx45).*|2003-2008|suvc|480 192 165 285|inf|slim|
infiniti (g|m|q|ex|fx|qx|jx).*|2008-2026|sedan|478 182 145 285|inf|slim|
isuzu (i-mark|stylus|impulse).*|1984-1993|cpe90|428 168 133 244|s80|std|
isuzu (rodeo|axiom).*|1991-1997|suv|447 169 168 276|rod|vert|e1 tire
isuzu (rodeo|axiom).*|1998-2004|suv|451 179 169 270|rod|vert|e1
isuzu amigo.*|1989-2000|jeep|425 170 169 233|rod|vert|tire
isuzu (trooper).*|1984-1991|sqs|438 165 180 265|s80|vert|tire
isuzu (trooper).*|1992-2002|suv|466 184 184 276|rod|vert|e1 cl
isuzu ascender.*|2003-2008|suv|527 190 193 328|rod|vert|
isuzu (vehicross).*|1999-2001|cross|413 179 169 233|rod|dot|cl tire
isuzu (oasis).*|1996-1999|minivan|475 179 164 283|h98|std|e1
isuzu (pickup|hombre|truck|i-).*|1984-1995|sq|450 164 154 262|s80|vert|
isuzu (hombre|i-).*|1996-2008|rnd|484 172 160 276|ch88|vert|e1
jeep (cherokee).*|1984-1996|xj|424 179 162 258|jeepb|vert|
jeep (cherokee).*|1997-2001|xj|425 176 162 258|jeepb|vert|e1
jeep (grand wagoneer|wagoneer|j-10|j-20).*|1984-1991|sqs|473 190 169 276|jeepw|vert|wd rk chr
jeep (comanche).*|1986-1992|sq|455 182 164 287|jeepb|vert|
jeep (grand cherokee|grand wagoneer).*|1993-1998|suv|449 176 165 269|jeepb|vert|e1 cl
jeep (grand cherokee).*|1999-2004|suv|461 184 176 269|jeep|vert|
jeep (grand cherokee).*|2005-2010|suv|474 186 172 278|jeepr|vert|
jeep (liberty).*|2002-2007|suv|444 182 180 265|jeepr|vert|cl tire
jeep (commander).*|2006-2010|gbox|479 190 183 278|jeepr|vert|e2 rk
jeep (compass|patriot).*|2007-2016|gbox|441 176 164 263|jeepr|vert|e2
jeep (cj|scrambler).*|1984-1986|jeep|389 173 177 237|jeepr|vert|tire
jeep wrangler.*|1987-1995|jeep|388 168 183 237|jeeps|vert|tire
jeep wrangler.*|1997-2006|jeep|387 169 180 237|jeepr|vert|tire
jeep wrangler.*|2007-2026|jeep|440 188 180 295|jeepr|vert|tire
kia (sephia|spectra).*|1994-2009|sedan|443 172 141 256|slim|std|
kia (rio).*|2001-2005|sedan|422 167 144 241|slim|std|
kia (optima).*|2001-2010|sedan|474 182 141 270|slim|std|
kia (amanti).*|2004-2009|large|498 185 149 280|mb|std|chr
kia (sportage).*|1995-2002|cross|432 173 165 265|slim|vert|tire cl
kia (sportage).*|2005-2010|cross|435 184 170 263|slim|vert|cl
kia (sorento).*|2003-2009|suv|457 186 173 271|slim|vert|cl
kia (sedona).*|2002-2005|minivan|493 190 173 291|slim|vert|
kia (sedona).*|2006-2014|minivan|513 198 176 302|slim|vert|
lexus (es).*|1990-1996|smooth|477 178 135 262|h90|bar|e1
lexus (es).*|1997-2001|sedan|483 179 139 267|lex0|bar|
lexus (es).*|2002-2006|sedan|485 181 146 272|lex0|ell|
lexus (ls).*|1990-2000|cvic|500 182 142 283|lex0|bar|e1
lexus (ls).*|2001-2006|large|500 183 147 293|lex0|std|
lexus (gs).*|1993-1997|aero|495 180 140 278|lex0|bar|e1
lexus (gs).*|1998-2005|sedan|480 180 144 280|round4b|round|
lexus (is).*|2001-2005|sedan|448 172 141 267|lex0|round|
lexus (sc).*|1992-2000|cpe90|489 180 135 269|round4b|dot|e1
lexus (sc).*|2002-2010|convert|451 183 135 262|lex0|std|
lexus (rx).*|1999-2003|cross|458 182 167 262|lex0|ell|
lexus (rx).*|2004-2008|suvc|474 184 168 272|lex0|ell|
lexus (gx|lx).*|1996-2007|suv|489 193 186 283|lex0|vert|cl chr
lincoln (continental).*|1984-1987|lbox|509 187 141 276|lin80|bar|chr
lincoln (continental).*|1988-2002|aero|527 186 142 277|lin80|bar|chr e1
lincoln (town).*|1984-1989|lbox|556 198 142 298|lin80|vert|chr
lincoln (town).*|1990-1997|lbox|556 195 144 298|lin80|bar|chr e1
lincoln (town|limousine|funeral|hearse).*|1998-2011|cvic|547 199 149 299|lin90|bar|chr e1
lincoln (mark vii).*|1984-1992|notch|515 180 138 276|lin80|bar|chr
lincoln (mark viii).*|1993-1998|cpe90|525 190 136 287|lin90|bar|e1
lincoln (ls).*|2000-2006|sedan|493 186 142 291|lin90|std|
lincoln (zephyr|mkz).*|2006-2012|sedan|484 183 142 273|lincoln|bar|
lincoln (navigator).*|1998-2006|suv|521 203 194 302|lin90|vert|chr cl
lincoln (aviator).*|2003-2005|suv|491 195 182 289|lin90|vert|chr
lincoln (blackwood|mark lt).*|2002-2008|modc|583 200 191 367|lin90|vert|e1 chr
mazda (323|protege|glc).*|1984-1994|smooth|431 167 137 250|h90|std|
mazda (protege).*|1995-2003|sedan|442 170 141 261|slim|std|
mazda (626).*|1984-1992|smooth|459 169 138 257|h90|bar|
mazda (626|mx-6).*|1993-2002|smooth|470 176 140 261|slim|std|e1
mazda (929).*|1988-1995|aero|491 179 141 271|h90|bar|
mazda (millenia).*|1995-2002|smooth|482 177 139 275|slim|std|e1
mazda (mx-3).*|1992-1996|cpe90|421 169 131 245|slim|std|e1 sp1
mazda (mx-6).*|1988-1997|cpe90|461 175 131 261|slim|std|e1
mazda (rx-7).*|1984-1985|cpe90|432 167 126 242|pop|bar|
mazda (rx-7).*|1986-1991|cpe90|431 169 127 243|pop|bar|e1
mazda (rx-7).*|1993-1995|vette|429 176 123 243|pop|round|e1
mazda (mx-5).*|1998-2015|convert|395 170 125 227|mx0|oval|
mazda (miata).*|1998-2015|convert|395 170 125 227|mx0|oval|
mazda (rx-8).*|2004-2011|coupe|443 177 134 270|mazda0|dot|
mazda (mpv).*|1989-1998|astro|446 182 173 280|h90|vert|
mazda (mpv).*|2000-2006|minivan|477 183 175 284|mazda0|vert|
mazda (navajo).*|1991-1994|suv|445 178 172 259|fo87|vert|n2
mazda (tribute).*|2001-2006|cross|443 183 171 262|mazda0|vert|cl
mazda (3).*|2004-2009|sedan|449 176 147 264|mazda0|round|
mazda (6).*|2003-2008|sedan|475 178 144 268|mazda0|round|
mazda (5).*|2006-2010|ludo|461 176 163 275|mazda0|vert|
mazda (b2000|b2200|b2600|b1800|b20|b22|b26|pickup|truck).*|1984-1993|sq|452 167 157 276|s80|vert|
mazda (b2300|b2500|b3000|b4000|b23|b25|b30|b40).*|1994-2009|rnd|470 176 164 274|mazda0|vert|e1
mercury (lynx|ln7|tracer).*wagon|1984-1999|wagon|434 170 136 250|slotc|vert|
mercury (lynx|ln7).*|1984-1987|golf|422 167 136 239|fo80|bar|
mercury (tracer).*|1988-1996|smooth|434 169 134 250|merc|bar|
mercury (tracer).*|1997-1999|cabf|443 170 135 250|merc|std|e1
mercury (topaz|marquis)$|1984-1994|aero|450 173 134 254|fo80|bar|
mercury (topaz).*|1984-1994|aero|450 173 134 254|fo80|bar|
mercury (grand marquis|marquis).*wagon|1984-1991|wagon|554 201 145 290|q80|vert|wd rk
mercury (grand marquis|marquis).*|1984-1991|lbox|544 197 141 290|q80|bar|chr
mercury (grand marquis).*|1992-2011|cvic|538 199 144 291|merc|bar|chr e1
mercury (marauder).*|2003-2004|cvic|538 199 144 291|merc|bar|blk e1
mercury (sable).*wagon|1986-2005|wagon|489 180 140 269|merlite|vert|rk
mercury (sable).*|1986-1995|aero|485 180 138 269|merlite|bar|
mercury (sable).*|1996-2009|cabf|507 185 141 276|merc|std|e1
mercury (mystique).*|1995-2000|cabf|468 175 138 270|merc|std|e1
mercury (milan).*|2006-2011|sedan|483 183 142 273|merc|bar|
mercury (montego).*|2005-2007|large|512 189 156 287|merc|bar|
mercury (cougar).*|1984-1988|notch|510 181 137 264|q80|bar|chr
mercury (cougar).*|1989-1997|notch|507 185 134 287|merc|bar|e1
mercury (cougar).*|1999-2002|cpe90|470 177 132 270|low|std|e1
mercury (capri).*|1984-1986|fox|454 175 132 255|quad84|bar|
mercury (capri).*|1991-1994|convert|422 164 128 240|pop|bar|
mercury (villager).*|1993-2002|minivan|476 188 171 285|merc|bar|e1
mercury (monterey).*|2004-2007|minivan|511 195 176 307|merc|vert|
mercury (mountaineer).*|1997-2001|suv|484 178 172 284|merc|vert|e1 cl
mercury (mountaineer).*|2002-2010|suv|483 186 183 289|merc|vert|chr
mercury (mariner).*|2005-2011|cross|444 178 170 262|merc|vert|
merkur.*|1985-1989|aero|453 173 137 261|slim|bar|sp2
mitsubishi (mirage|cordia|tredia|precis|champ).*|1984-1996|smooth|424 167 134 244|h90|std|
mitsubishi (mirage).*|1997-2002|sedan|442 169 136 250|slim|std|
mitsubishi (galant|sigma).*|1984-1993|smooth|466 170 138 260|h90|bar|
mitsubishi (galant|diamante).*|1994-2003|smooth|477 174 141 264|low|bar|e1
mitsubishi (galant).*|2004-2012|sedan|484 184 147 275|mitsu0|slim|
mitsubishi (eclipse).*spyder|1996-2006|convert|449 175 134 256|low|bar|
mitsubishi (eclipse).*|1990-1999|cpe90|438 170 131 247|low|bar|e1 sp1
mitsubishi (eclipse).*|2000-2005|coupe|449 175 131 256|low|std|sp1
mitsubishi (3000).*|1991-1999|cpe90|456 184 128 247|pop|bar|e1 sp2
mitsubishi (starion).*|1984-1989|fox|443 174 132 244|pop|bar|fl
mitsubishi (montero sport|nativa).*|1997-2004|suv|454 170 172 272|mitsu0|vert|cl e1
mitsubishi (montero).*|1984-1991|sqs|399 168 184 235|s80|vert|tire
mitsubishi (montero).*|1992-2006|suv|475 178 187 272|mitsu0|vert|cl tire e1
mitsubishi (van|wagon|expo).*|1984-1995|astro|446 169 164 272|h90|vert|
mitsubishi (truck|mighty|pickup).*|1984-1996|sq|475 165 158 276|s80|vert|
mitsubishi (raider).*|2006-2009|modc|556 183 174 333|mitsu0|vert|e1
mitsubishi (outlander).*|2003-2006|cross|455 175 169 262|mitsu0|vert|cl
mitsubishi (lancer).*evol.*|2003-2006|sedan|454 177 145 262|mitsu0|dot|wing sc
mitsubishi (lancer).*|2002-2006|sedan|451 170 138 260|mitsu0|std|
nissan (sentra|210|pulsar|nx).*(coupe|nx)|1984-1993|cpe90|418 167 131 243|h90|bar|
nissan (sentra).*|1984-1990|kbox|428 164 138 243|s80|std|
nissan (sentra).*|1991-1994|smooth|432 167 137 243|h90|std|
nissan (sentra).*|1995-1999|smooth|434 169 138 254|slim|std|e1
nissan (sentra).*|2000-2006|sedan|451 171 141 254|nis0|dot|
nissan (stanza|altima).*|1984-1992|smooth|457 170 137 255|h90|bar|
nissan (altima).*|1993-2001|smooth|461 171 142 262|slim|std|e1
nissan (altima).*|2002-2006|sedan|486 179 147 280|nis0|round|
nissan (maxima|810).*|1984-1988|kbox|462 169 140 255|q80|bar|chr
nissan (maxima).*|1989-1994|smooth|477 176 140 265|h90|bar|
nissan (maxima).*|1995-2003|sedan|480 177 141 270|nis0|bar|
nissan (maxima).*|2004-2008|sedan|492 182 148 283|nis0|ell|
nissan (200sx).*|1984-1988|cpe90|443 166 133 243|pop|bar|
nissan (240sx).*|1989-1994|cpe90|452 169 129 248|pop|bar|e1
nissan (240sx|200sx).*|1995-1998|cpe90|450 173 130 253|low|std|e1
nissan (300zx).*|1984-1989|cpe90|434 169 126 232|pop|bar|
nissan (300zx).*|1990-1996|vette|431 179 125 245|low|bar|e1
nissan (350z).*|2003-2009|coupe|431 181 132 265|low|vert|
nissan (pathfinder).*|1986-1995|xj|437 169 167 265|hardb|vert|tire cl
nissan (pathfinder).*|1996-2004|suv|464 177 173 270|nis0|vert|e1 cl
nissan (pathfinder).*|2005-2012|gbox|477 185 178 285|nis0|vert|e2
nissan (xterra).*|2000-2004|suv|452 179 188 265|nis0|vert|rk e1 cl
nissan (murano).*|2003-2008|suvc|477 188 169 283|nis0|vert|
nissan (quest).*|1993-2002|minivan|494 190 171 285|slim|vert|e1
nissan (quest).*|2004-2009|minivan|519 197 178 315|nis0|vert|
nissan (axxess|van).*|1987-1990|astro|437 169 165 261|h90|vert|
nissan (truck|pickup|720).*|1984-1985|sq|445 161 154 257|s80|vert|
nissan (truck|pickup|hardbody).*|1986-1997|obs|444 165 157 266|hardb|vert|
nissan (frontier).*|1998-2004|rnd|492 182 168 295|nis0|vert|e1
nissan (versa).*|2007-2011|hatch|429 169 153 260|nis0|vert|
oldsmobile.*(ciera|cutlass cruiser|cutlass ciera).*(wagon|cruiser)|1984-1996|wagon|492 177 138 266|q80|vert|wd rk
oldsmobile.*(ciera|firenza|calais|omega).*|1984-1996|kbox|478 176 137 266|q80|bar|chr
oldsmobile.*(cutlass).*|1984-1988|notch|508 182 139 274|q80|bar|chr
oldsmobile.*(cutlass).*|1989-1996|smooth|489 180 136 273|slotc|bar|
oldsmobile.*(cutlass|alero|intrigue).*|1997-2004|cabf|480 179 140 275|slotc|std|e1
oldsmobile.*(achieva).*|1992-1998|smooth|477 171 136 263|slotc|bar|e1
oldsmobile.*(88|eighty|98|ninety|delta|regency).*|1984-1991|lbox|500 184 140 281|q80|bar|chr
oldsmobile.*(88|eighty|98|ninety|lss|regency).*|1992-1999|aero|510 189 141 281|slotc|bar|e1
oldsmobile.*(aurora).*|1995-2003|cabf|521 189 141 289|low|bar|e1
oldsmobile.*(toronado|trofeo).*|1984-1992|notch|476 180 135 274|pop|bar|chr
oldsmobile.*(silhouette).*|1990-1996|minivan|494 188 167 279|slotc|vert|e1
oldsmobile.*(silhouette).*|1997-2004|minivan|510 183 173 305|slotc|vert|e1
oldsmobile.*(custom cruiser).*|1984-1992|wagon|553 202 150 294|q80|vert|wd rk
oldsmobile.*(bravada).*|1991-2001|suv|458 170 164 272|gm99|vert|e1 cl
oldsmobile.*(bravada).*|2002-2004|suv|487 190 183 287|slotc|vert|
plymouth (horizon|turismo).*|1984-1990|golf|414 167 135 252|q80|std|
plymouth (reliant|caravelle).*|1984-1989|kbox|454 173 134 255|q80|bar|
plymouth (gran fury).*|1984-1989|lbox|522 188 140 286|q80|bar|chr
plymouth (sundance|duster).*|1987-1994|aero|436 171 134 246|slotc|bar|
plymouth (acclaim).*|1989-1995|kbox|460 173 135 263|q80|bar|
plymouth (laser).*|1990-1994|cpe90|433 169 131 247|low|bar|e1
plymouth (breeze).*|1996-2000|cabf|473 182 138 274|slotc|std|e1
plymouth (neon).*|1995-2001|cabf|436 171 134 264|neon|dot|e1
plymouth (colt).*(wagon|vista)|1984-1994|wagon|450 164 158 263|s80|vert|
plymouth (colt|champ|conquest).*|1984-1994|golf|400 164 132 238|s80|std|
plymouth (voyager|grand voyager).*|1984-1990|cvan|447 177 165 285|q80|vert|wd
plymouth (voyager|grand voyager).*|1991-1995|cvan|489 183 168 303|cara|vert|e1
plymouth (voyager|grand voyager).*|1996-2000|minivan|507 195 174 303|slotc|vert|e1
plymouth (prowler).*|1997-2001|convert|420 194 129 288|low|dot|
pontiac (1000|t1000).*|1984-1987|golf|419 157 134 247|s80|std|
pontiac (sunbird|2000|j2000).*|1984-1994|kbox|453 168 135 257|pont|bar|
pontiac (sunfire).*|1995-2005|cabf|462 171 138 264|pont|bar|e1
pontiac (grand am).*|1984-1991|kbox|457 169 135 263|pont|bar|
pontiac (grand am).*|1992-1998|smooth|475 174 136 263|pont|bar|e1 cl
pontiac (grand am).*|1999-2005|cabf|473 179 140 272|pont|bar|e1 cl
pontiac (grand prix).*|1984-1987|notch|512 184 139 274|pont|bar|chr
pontiac (grand prix).*|1988-1996|smooth|494 183 134 273|pont|bar|e1
pontiac (grand prix).*|1997-2008|cabf|499 185 139 281|pont|bar|e1
pontiac (6000).*|1984-1991|kbox|479 183 137 266|pont|bar|
pontiac (bonneville|parisienne).*|1984-1991|lbox|505 184 140 281|pont|bar|
pontiac (bonneville).*|1992-1999|aero|510 189 141 281|pont|bar|e1
pontiac (bonneville).*|2000-2005|large|515 188 144 285|pont|bar|cl
pontiac (firebird|trans am).*|1984-1992|fox|483 184 126 257|pop|bar|sp1
pontiac (firebird|trans am|formula).*|1993-2002|fbod|491 189 132 257|pop|bar|e1 sp1 sc
pontiac (fiero).*|1984-1988|cpe90|414 175 119 237|pop|bar|
pontiac (lemans|firefly).*|1985-1994|golf|416 166 136 252|pont|std|
pontiac (gto).*|2004-2006|coupe|482 184 139 279|pont|bar|sp1
pontiac (g6).*|2005-2010|sedan|480 179 145 285|pont|slim|
pontiac (g5|pursuit).*|2005-2010|coupe|458 172 142 262|pont|dot|
pontiac (g8).*|2008-2009|large|498 190 147 292|pont|std|sc
pontiac (g3|wave).*|2005-2010|sedan|431 171 150 248|pont|std|
pontiac (solstice).*|2006-2010|convert|399 181 127 241|pont|dot|
pontiac (vibe).*|2003-2010|hatch|437 176 155 260|pont|vert|cl
pontiac (aztek).*|2001-2005|suvc|462 187 169 275|pont|bar|cl
pontiac (torrent).*|2006-2009|cross|480 181 170 286|pont|vert|
pontiac (trans sport).*|1990-1996|minivan|494 188 167 279|pont|vert|e1 cl
pontiac (montana|trans sport).*|1997-2009|minivan|510 183 173 305|pont|vert|e1 cl
saab (900).*|1984-1993|golf|469 169 142 252|saab|bar|
saab (900|9-3).*|1994-2002|golf|464 171 143 260|saab|bar|e1
saab (9000).*|1986-1998|aero|479 178 142 267|saab|bar|
saab (9-5).*|1999-2009|sedan|480 179 145 270|saab|bar|
saturn (sc).*|1991-2002|cpe90|448 171 132 252|slim|bar|e1
saturn (sw).*|1993-2001|wagon|448 169 138 260|slim|vert|e1
saturn (sl|s-series).*|1991-2002|smooth|448 169 138 260|slim|bar|e1
saturn (ion).*|2003-2007|sedan|469 171 146 262|slim|round|
saturn (l100|l200|l300|ls|lw|l ).*|2000-2005|sedan|484 175 143 270|slim|bar|
saturn (aura).*|2007-2009|sedan|485 179 146 285|satn|std|
saturn (astra).*|2008-2009|golf|433 175 143 261|satn|slim|
saturn (sky).*|2007-2010|convert|409 181 127 241|satn|dot|
saturn (vue).*|2002-2007|cross|461 182 169 271|slim|vert|cl
saturn (vue).*|2008-2010|cross|458 185 170 271|satn|vert|
saturn (outlook).*|2007-2010|suv|510 201 184 302|satn|vert|
saturn (relay).*|2005-2007|minivan|521 183 183 307|satn|vert|
scion (xa).*|2004-2006|kei|391 169 153 237|slim|std|e2
scion (xb).*|2004-2007|box|394 169 164 250|slim|vert|
scion (xb).*|2008-2015|box|425 176 164 260|slim|vert|
scion (tc).*|2005-2010|coupe|442 175 142 270|slim|slim|
scion (tc).*|2011-2016|coupe|442 179 142 270|low|slim|
scion (xd).*|2008-2014|hatch|393 173 153 246|slim|vert|
subaru (justy).*|1987-1994|micro|369 154 142 229|s80|std|
subaru (loyale|gl|dl|wagon|sedan|hatchback|rx|xt).*wagon|1984-1994|wagon|441 166 142 246|s80|vert|rk
subaru (xt|svx).*|1985-1991|cpe90|451 169 131 247|pop|bar|
subaru (svx).*|1992-1997|cpe90|463 177 130 261|low|bar|e1
subaru (loyale|gl|dl|sedan|hatchback|rx).*|1984-1994|kbox|437 166 140 247|s80|std|
subaru (legacy).*(outback)|1996-1999|wagon|472 175 160 263|sub0|vert|e1 cl rk
subaru (legacy|outback).*(wagon|awd)|1990-1999|wagon|466 170 144 258|sub0|vert|e1 rk
subaru (legacy).*|1990-1999|smooth|454 169 139 258|sub0|bar|e1
subaru (outback|baja).*|2000-2009|wagon|476 175 158 265|sub1|vert|cl rk
subaru (legacy).*|2000-2009|sedan|470 174 142 266|sub1|std|
subaru (impreza).*(wrx|sti).*|2002-2007|sedan|441 174 144 254|sub1|std|sc sp2
subaru (impreza).*|1993-2001|smooth|434 169 141 252|sub0|bar|e1
subaru (impreza).*|2002-2007|sedan|441 169 144 253|sub1|std|
subaru (forester).*|1998-2002|wagon|445 174 158 252|sub0|vert|e1 cl
subaru (forester).*|2003-2008|cross|445 174 159 252|sub1|vert|cl
subaru (tribeca|b9).*|2006-2014|suvc|482 188 169 275|sub1|vert|
suzuki (samurai|sj).*|1986-1995|jeep|343 153 164 203|jeeps|vert|tire
suzuki (sidekick|vitara).*|1989-1998|jeep|362 163 167 220|s80|vert|tire e0
suzuki (x-90).*|1996-1998|cpe90|371 169 155 220|slim|vert|e1 cl
suzuki (swift|sa310|forsa|esteem).*|1985-2002|sedan|410 164 138 238|slim|std|
suzuki (aerio).*|2002-2007|kei|423 172 154 248|slim|vert|e2
suzuki (vitara|grand vitara|xl).*|1999-2005|cross|418 178 172 248|slim|vert|cl tire
suzuki (grand vitara|xl).*|2006-2013|cross|447 181 169 264|slim|vert|tire
toyota (tercel|starlet).*wagon|1984-1988|wagon|432 161 150 243|s80|vert|
toyota (tercel|paseo).*|1984-1990|golf|401 163 136 238|s80|std|
toyota paseo.*|1992-1999|cpe90|414 166 128 238|slim|std|e1
toyota (tercel).*|1991-1999|smooth|411 165 135 238|slim|std|
toyota (echo).*|2000-2005|sedan|419 166 150 237|slim|dot|
toyota (yaris).*|2006-2008|sedan|430 169 146 255|toyota|std|
toyota (corolla).*(fx|hatch).*|1984-1988|golf|407 164 135 243|s80|std|
toyota (corolla).*(sport|ae86|gt-s|sr5).*|1984-1987|fox|421 163 134 240|s80|std|
toyota (corolla).*wagon|1984-1996|wagon|435 167 143 246|h90|vert|
toyota (corolla).*|1984-1987|kbox|425 163 138 243|s80|std|
toyota (corolla).*|1988-1992|smooth|433 166 133 243|h90|std|
toyota (corolla).*|1993-1997|smooth|437 169 138 246|h90|std|e1
toyota (corolla).*|1998-2002|sedan|442 169 138 246|toy0|std|
toyota (corolla).*|2003-2007|sedan|453 170 148 260|toy0|std|
toyota (matrix).*|2003-2008|hatch|435 178 154 260|toy0|vert|
toyota (camry).*(solara).*|1999-2008|coupe|489 182 142 272|toy0|std|
toyota (camry).*wagon|1984-1996|wagon|473 177 142 262|h90|vert|
toyota (camry).*|1984-1986|kbox|442 169 139 260|s80|bar|
toyota (camry).*|1987-1991|smooth|463 171 137 260|h90|bar|
toyota (camry).*|1992-1996|smooth|477 177 140 262|h90|std|e1
toyota (camry).*|1997-2001|sedan|479 178 142 267|toy0|std|
toyota (camry).*|2002-2006|sedan|481 180 149 272|toy0|std|
toyota (cressida).*|1984-1992|kbox|480 169 138 268|q80|bar|chr
toyota (avalon).*|1995-1999|smooth|483 179 144 272|toy0|bar|e1
toyota (avalon).*|2000-2004|large|487 182 146 272|toy0|std|chr
toyota (avalon).*|2005-2012|large|501 185 149 282|toy0|std|
toyota (celica).*|1984-1985|fox|444 167 132 250|pop|bar|
toyota (celica).*|1986-1989|cpe90|436 171 126 253|pop|bar|
toyota (celica).*|1990-1993|cpe90|447 171 128 253|pop|std|e1
toyota (celica).*|1994-1999|cpe90|443 175 129 254|round4b|std|e1
toyota (celica).*|2000-2005|coupe|433 173 130 260|low|vert|sp1
chevrolet corvette.*|2020-2026|mid|463 193 123 272|low|c8|
(honda|acura) nsx.*|1984-2001|mid|443 181 117 253|pop|bar|e1
(honda|acura) nsx.*|2002-2005|mid|443 181 117 253|low|bar|e1
ferrari (testarossa|512|348|mondial).*|1984-1996|wdg|448 197 113 255|pop|sbar|e1 stk
ferrari (f40).*|1984-1992|wdg|436 197 112 245|pop|twin|e1 wing
ferrari (308|328).*|1975-1989|wdg|426 173 112 235|pop|round|e0
ferrari (f?355).*|1994-1999|mid|425 190 117 245|pop|round|e1
ferrari (458|488|f8|360|430|f430|296|sf90|laferrari|enzo).*|1999-2026|mid|457 194 121 265|low|dot|
lamborghini (countach|diablo|jalpa|silhouette).*|1975-2001|wdg|446 204 110 265|pop|slim|e1 stk
lamborghini (?!.*urus).*|2002-2026|mid|455 194 117 262|low|ybar|
toyota (mr2).*|1985-1989|cpe90|393 166 125 232|pop|bar|
toyota (mr2).*|1990-1995|mid|417 170 124 240|pop|bar|e1
toyota (mr2).*|2000-2005|convert|389 169 124 245|low|std|
toyota (supra).*|1984-1992|cpe90|462 174 130 260|pop|bar|e1
toyota (supra).*|1993-1998|vette|452 181 127 255|low|round|e1 wing
toyota (previa|van).*|1984-1989|cabp|435 167 183 224|s80|vert|
toyota (previa).*|1991-1997|minivan|475 180 175 286|slim|vert|e1
toyota (sienna).*|1998-2003|minivan|492 186 171 290|toy0|vert|e1
toyota (sienna).*|2004-2010|minivan|508 196 175 303|toy0|vert|
toyota (4runner).*|1984-1989|xj|444 169 168 262|s80t|vert|
toyota (4runner).*|1990-1995|xj|449 169 168 262|s80t|vert|fl
toyota (4runner).*|1996-2002|suv|454 169 172 268|toyt|vert|e1 cl
toyota (4runner).*|2003-2009|suv|480 187 174 279|toyt|vert|cl
toyota (rav4).*|1996-2000|cross|411 169 165 241|toy0|vert|tire cl
toyota (rav4).*|2001-2005|cross|419 173 167 249|toy0|vert|tire cl
toyota (rav4).*|2006-2012|cross|460 181 169 266|toy0|vert|tire
toyota (highlander).*|2001-2007|cross|469 183 174 271|toy0|vert|
toyota (land cruiser).*|1984-1990|sqs|467 180 180 273|s80t|vert|
toyota (land cruiser).*|1991-1997|suv|478 193 187 285|toyt|vert|e1 cl
toyota (land cruiser).*|1998-2007|suv|489 194 186 285|toyt|vert|cl
toyota (sequoia).*|2001-2007|suv|518 196 186 300|toyt|vert|cl
toyota (tacoma).*|1995-2004|rnd|492 169 171 309|toyt|vert|e1
toyota (truck|pickup|1-ton|cab|t100).*|1984-1988|sq|472 169 155 284|s80t|vert|
toyota (truck|pickup|1-ton|cab).*|1989-1995|obs|472 169 155 284|s80t|vert|
toyota (t100).*|1993-1998|rnd|531 191 170 309|toyt|vert|
toyota (tundra).*|2000-2006|rnd|553 191 181 326|toyt|vert|
toyota (prius).*|2001-2003|smooth|431 169 146 255|toy0|dot|e1
volkswagen (cabriolet|cabrio).*|1984-2002|convert|389 164 141 240|round|std|
volkswagen (jetta).*|1984-1992|brick|438 167 141 247|round|std|
volkswagen (jetta).*|1993-1998|smooth|440 170 143 247|vw0|std|e1
volkswagen (jetta).*|1999-2004|sedan|438 174 145 251|vw0|std|
volkswagen (jetta).*|2005-2010|sedan|455 176 146 258|vw|std|
volkswagen (passat|quantum|fox).*wagon|1984-2005|wagon|465 171 148 262|vw0|vert|
volkswagen (passat|quantum|fox).*|1984-1997|smooth|457 170 143 262|vw0|bar|
volkswagen (passat).*|1998-2005|sedan|468 174 146 270|vw0|std|
volkswagen (scirocco|corrado).*|1984-1995|cpe90|405 164 131 240|round4b|bar|
volkswagen (new beetle|beetle).*|1998-2011|bug|409 172 150 251|round|dot|
volkswagen (touareg).*|2004-2010|suv|475 193 173 286|vw|std|cl
volkswagen (phaeton).*|2004-2006|large|518 190 145 300|vw|std|chr
volvo (240|dl|gl|740|760|780|940|960|850|s70|s90|v90|v70).*wagon.*|1984-2000|brickw|479 175 144 277|volvob|vert|rk
volvo (v70|v90).*|1998-2000|brickw|472 176 143 266|volvob|vert|rk e1
volvo (850|s70|c70).*|1993-2000|smooth|467 176 141 266|volvob|std|e1
volvo (s40|v40).*|2000-2004|sedan|448 172 141 256|volvo|vert|
volvo (s60).*|2001-2009|sedan|458 180 143 272|volvo|vert|
volvo (s80).*|1999-2006|large|482 183 145 279|volvo|vert|
(yugo|bertone|fiat|lancia).*|1984-1992|golf|353 154 139 215|s80|std|
peugeot (505).*|1984-1992|brick|458 173 144 274|h90|bar|
peugeot (405).*|1989-1992|smooth|451 172 141 267|h90|bar|
renault (alliance|encore).*|1984-1987|kbox|416 165 138 248|s80|std|
sterling.*|1987-1991|smooth|479 173 139 276|h90|bar|
roush performance.*(f150|f-150|f250|f350).*|2005-2026|modc|589 203 196 368|fordt|vert|blk sc
roush performance.*|2001-2004|sn95|465 186 135 257|horse|tri|sp2 sc
roush performance.*|2005-2014|muscle|478 188 141 272|ponyr|tri|sp1 sc
roush performance.*|2015-2026|muscle|479 192 138 272|pony|tri|sp1 sc
toyota (grand highlander|crown signia|sequoia).*|2022-2026|cross2|512 199 178 295|toyn|bar|
toyota (land cruiser).*|2024-2026|gbox|492 198 187 285|toybox|vert|cl
(chevrolet ss)$|2014-2017|large|497 190 147 291|chevy|std|sp1
hyundai (azera).*|2012-2017|large|491 186 147 285|hyundai|bar|
suzuki (equator).*|2009-2012|rndc|524 185 177 320|nis0|vert|
hummer h3t.*|2009-2010|modc|540 190 184 341|hum|vert|cl
bugatti.*|2005-2026|mid|446 200 120 271|low|bar|
maybach.*|2003-2013|large|573 198 157 339|mb|std|chr
genesis (gv).*|2020-2026|suvc|494 197 172 295|aston|bar|
genesis.*|2017-2026|sedan|499 191 147 301|aston|bar|
lexus (tx).*|2024-2026|cross2|516 199 178 295|lexus|bar|
toyota (camry|corolla|avalon|crown).*|2015-2026|sedan|485 184 145 279|toyn|slim|
toyota (rav4|highlander|corolla cross|4runner|sequoia|bz).*|2016-2026|cross2|460 186 170 269|toyn|slim|
kia (telluride|sorento|seltos|sportage).*|2016-2026|cross2|500 199 175 290|kia|vert|
hyundai (palisade|santa fe|venue).*|2018-2026|cross2|498 197 175 290|hyundai|vert|
volkswagen (atlas).*|2018-2026|cross2|504 199 178 298|vw|slim|
subaru (ascent|forester|crosstrek).*|2014-2026|cross2|464 181 172 267|subaru|ell|
honda (pilot|passport).*|2015-2026|cross2|499 199 180 282|honda|ell|
chevrolet (traverse|equinox|blazer|trax|trailblazer|tahoe|suburban).*|2016-2026|cross2|519 200 179 307|chevn|vert|
gmc (acadia|terrain|yukon).*|2016-2026|cross2|491 191 167 286|gmc|vert|
ford (explorer|expedition|escape|edge|flex).*|2016-2026|cross2|505 200 178 302|fordn|ell|
ford bronco sport.*|2021-2026|gbox|439 194 181 267|roundbox|vert|e2 cl
ford bronco.*|2021-2026|gbox|481 193 184 295|roundbox|vert|e2 tire fl
ford maverick.*|2022-2026|modc|507 184 174 308|fordn|vert|
hyundai santa cruz.*|2022-2026|modc|497 191 169 300|pixel|bar|
nissan (rogue|pathfinder|armada).*|2018-2026|cross2|501 198 179 290|nissan|bar|
mazda (cx).*(50|70|90).*|2022-2026|cross2|512 200 175 312|mazda|slim|cl
jeep (grand cherokee|wagoneer|grand wagoneer).*|2021-2026|cross2|520 198 182 309|jeep|bar|chr
(ford|chevrolet|gmc|ram|dodge|toyota|nissan) (f150|f250|f350|silverado|sierra|1500|2500|3500|ram|tundra|titan|c1500|k1500).*|2007-2026|mod|589 203 192 368|*|vert|
(chevrolet|gmc|toyota|nissan|ford|honda|jeep) (colorado|canyon|tacoma|frontier|ranger|ridgeline|gladiator).*|2015-2026|mod|535 190 180 324|*|vert|
volkswagen eos.*|2007-2016|convert|441 179 144 258|vw|std|
volkswagen cc.*|2009-2017|cabf|480 186 142 271|vw|slim|
aston martin lagonda.*|1984-1989|brick|528 181 130 291|horse|bar|chr
aston martin (saloon|vantage|volante|v8).*|1984-1989|coupe|467 183 133 261|horse|std|chr
ford laser.*|1984-1989|hatch|396 163 139 240|fo80|std|
subaru wagon.*|1984-1989|wagon|441 166 142 246|s80|vert|rk
alfa romeo spider.*|1984-1994|convert|425 163 129 225|low|bar|
alfa romeo 164.*|1991-1995|brick|456 176 140 266|low|bar|e1
alfa romeo milano.*|1987-1989|brick|433 163 140 251|low|bar|
mercedes-benz (cl).*(5|6).*|1998-2006|coupe|499 186 140 289|mb|std|
mercedes-benz (cl).*(5|6).*|2007-2014|coupe|507 187 142 296|mb|std|
mercedes-benz clk.*(cabriolet|convert).*|1999-2010|convert|464 174 141 272|mb|std|
mercedes-benz clk.*|1998-2010|coupe|464 174 141 272|mb|std|
mercedes-benz (e55|e500|e63).*|1996-2009|cabf|482 182 144 285|mb|std|
mercedes-benz (560|500|380|420) ?sec.*|1984-1992|cpe90|495 183 141 285|mb|std|chr
mercedes-benz (560|500|380|420) ?sel.*|1984-1991|lbox|516 182 144 307|mb|std|chr
mercedes-benz (190).*|1984-1993|brick|443 168 139 267|mb|std|
mercedes-benz (260e|300e|400e|300d|320e|420e).*|1986-1995|brick|474 174 143 280|mb|std|
mercedes-benz (500|560|380|300|600|320) ?sl.*|1984-1993|convert|447 181 130 252|mb|std|
mercedes-benz amg gl[ab].*|2021-2026|cross2|444 184 161 273|mb|slim|
chevrolet avalanche.*|2002-2013|modc|562 201 195 330|chevn|vert|
honda cr-z.*|2011-2016|hatch|408 174 140 243|honda|vert|
nissan versa.*|2012-2026|sedan|448 174 146 260|nissan|std|
nissan z .*|2023-2026|coupe|438 185 131 255|low|slim|
bmw 3.series.*|1984-1991|brick|433 165 138 257|round4b|std|
bmw (alpina )?(6.series|6[0-9]+).*|1984-1989|cpe90|475 173 137 262|round4b|std|
bmw m6.*|1987-1989|cpe90|475 173 137 262|round4b|std|sp1
bmw (m6|6[0-9]+).*conv.*|2004-2018|convert|482 186 137 278|bmw|std|
bmw (m6|6[0-9]+).*|2004-2018|coupe|482 186 137 278|bmw|std|
bmw (8[0-9]+).*|1990-1997|coupe|478 186 134 268|pop|bar|
bmw alpina xb7.*|2021-2026|suv|515 200 180 311|bmw|slim|
chevrolet t10.*|1984-1990|sq|452 164 155 275|bt80|vert|
gmc t15.*|1984-1990|sq|452 164 155 275|bt80|vert|
toyota cargo van.*|1984-1989|cabp|435 167 183 224|s80|vert|
lotus esprit.*|1984-2004|cpe90|434 186 114 242|pop|std|sp1
mitsubishi space wagon.*|1984-1991|wagon|429 164 152 263|s80|vert|
mitsubishi mirage g4.*|2014-2026|sedan|430 167 150 255|mitsu0|vert|
daihatsu charade.*|1984-1994|hatch|375 162 139 234|h90|vert|
audi (coupe gt|coupe).*|1984-1991|cpe90|442 168 135 254|h90|bar|
audi v8.*|1990-1994|aero|486 181 142 270|h90|bar|e1
audi cabriolet.*|1994-1998|convert|437 172 138 256|h90|std|e1
pontiac sunburst.*|1984-1991|kbox|441 165 137 257|pont|bar|
porsche 928.*|1984-1995|coupe|452 184 128 250|pop|bar|
chevrolet optra.*wagon.*|2004-2008|wagon|458 173 146 260|chevy|vert|
chevrolet optra.*|2004-2008|sedan|450 173 145 260|chevy|std|
chrysler newport.*|1984-1989|lbox|524 188 140 286|chry|vert|chr
(chrysler|dodge) conquest.*|1984-1989|cpe90|440 169 128 244|pop|bar|
maserati (biturbo|spyder).*(spyder|conv).*|1984-1991|convert|404 171 131 240|quad84|std|
maserati spyder.*|1984-1991|convert|404 171 131 240|quad84|std|
maserati.*|1984-1992|brick|415 171 131 251|quad84|std|
renault fuego.*|1984-1986|cpe90|436 169 131 244|h90|bar|
ford courier.*|1984-1989|sq|452 164 155 275|fo80t|vert|
buick coachbuilder.*|1990-1996|wagon|553 203 153 294|bui|vert|wd rk
jaguar vanden plas.*|1984-1999|lbox|502 180 134 287|round4b|std|chr
wallace environmental.*|1991-1992|micro|369 154 142 229|s80|std|
j.k. motors.*|1992-1993|brick|474 174 143 280|mb|std|
mercedes-benz s55.*|2001-2005|cabf|504 186 144 309|mb|std|
mercedes-benz (e4[0-9]+|e3[0-9]+).*|1996-2009|cabf|482 182 144 285|mb|std|
mercedes-benz (c32).*|2001-2007|cabf|453 173 143 272|mb|std|
mercedes-benz slr.*|2005-2009|sports|466 191 126 270|mb|std|
mercedes-benz amg g .*|2019-2026|gbox|487 198 197 289|roundbox|vert|
mercedes-benz r[0-9]+.*|2006-2012|wagon|516 192 166 322|mb|std|rk
mercedes-benz (amg )?cle.*|2024-2026|coupe|485 186 143 287|mb|slim|
gmc jimmy.*|1995-2005|xj|460 172 164 272|gm99|vert|e1
chevrolet el camino.*|1984-1987|sq|512 183 137 298|gm88|bar|chr
gmc caballero.*|1984-1987|sq|512 183 137 298|gm88|bar|chr
subaru brat.*|1984-1987|sq|443 161 142 245|s80|vert|
chevrolet postal.*|1991-1994|sq|452 164 155 275|bt80|vert|
jeep comanche.*|1984-1993|sq|493 182 164 287|jeepb|vert|
pininfarina spider.*|1984-1985|convert|414 161 125 228|round|std|
chevrolet turbo sprint.*|1984-1990|micro|364 155 135 225|s80|std|
volvo 780.*|1984-1991|cpe90|479 175 140 277|volvob|std|chr
cx automotive.*|1984-1993|aero|481 177 137 285|slim|bar|
nissan axxess.*|1989-1995|cvan|437 169 164 261|nis0|vert|
nissan nx.*|1991-1996|cpe90|414 168 132 243|low|bar|e1
honda del sol.*|1993-1997|convert|400 170 126 237|h90|bar|e1
bmw (z8|m roadster).*|1996-2003|convert|402 174 128 245|bmw|std|e1
bmw m coupe.*|1998-2002|hatch|402 174 128 245|bmw|std|e1
bmw m5.*|1984-1995|brick|472 175 140 276|round4b|std|
bmw xm.*|2023-2026|suv|511 201 176 311|bmw|slim|
bitter.*|1984-1988|cpe90|491 182 135 268|h90|bar|
pontiac safari wagon.*|1984-1989|wagon|547 201 148 295|pont|vert|wd rk
(chevrolet|gmc) r1500 suburban.*|1984-1991|xj|557 202 183 329|bt80|vert|
chrysler tc.*|1989-1991|convert|447 174 132 237|chry|bar|chr
daihatsu rocky.*|1989-1992|xj|381 158 172 218|h90|vert|
import trade.*|1984-1993|brick|443 168 139 267|mb|std|
lotus elan.*|1989-1995|convert|380 173 123 225|pop|bar|e1
audi s4.*|1992-1994|aero|479 181 144 269|h90|bar|e1
gmc rally.*|1984-1996|econ|518 201 202 318|gmc|vert|
chevrolet classic.*|2004-2005|sedan|484 176 143 272|chevy|std|
chevrolet epica.*|2004-2006|sedan|477 181 145 270|chevy|std|
ford edge.*|2007-2014|cross|472 193 170 282|bar3|vert|
ford ecosport.*|2018-2022|cross2|410 177 165 252|fordn|vert|tire
saab 9-5.*|2010-2012|cabf|501 187 147 284|saab|bar|
acura tsx wagon.*|2011-2014|wagon|480 184 147 271|acu|vert|
dodge hornet.*|2023-2026|cross2|452 184 161 264|dodge|bar|
(vpg|mobility ventures).*|2011-2016|astro|521 202 203 339|fo97|vert|`;
/* name | years | outline (- keeps the one it has) | face | tail lamps | what stands out. Looked up last, when it is already clear that it is a sedan, a coupe or a crossover */
const MODERN=`honda civic.*|2012-2015|fws|honda|boom|
honda civic.*|2016-2021|cvf|civ16|cee|w1
honda civic.*|2022-2026|fws|civ22|slim|
honda accord.*|2013-2017|fws|honda|slim|
honda accord.*|2018-2022|cvf|acc18|cee|w1
honda accord.*|2023-2026|cvf|civ22|sbar|
honda insight.*|2019-2022|cvf|acc18|slim|
honda (cr-v|crv).*|2012-2026|-|crv17|tall|w1
toyota corolla.*|2014-2019|fws|toyn|slim|
toyota corolla.*|2020-2026|fws|toyn|boom|w1
toyota camry.*|2012-2017|rws|toyn|drop|
toyota camry.*|2018-2026|cvf|toyn|hook|w1
toyota (avalon|crown).*|2013-2026|cvf|toyn|sbar|
toyota rav4.*|2019-2026|bxs|rav19|slim|w1
nissan (altima|sentra|maxima|versa).*|2013-2018|fws|nissan|boom|
nissan (altima|sentra|maxima|versa).*|2019-2026|cvf|nisn|boom|w1
hyundai elantra.*|2011-2020|fws|hyundai|drop|
hyundai (elantra|sonata).*|2020-2026|cvf|ela21|sbar|w1
hyundai sonata.*|2011-2019|fws|hyundai|hook|
kia (k5|stinger).*|2018-2026|cvf|ela21|sbar|w1
kia optima.*|2011-2020|-|kia|boom|
kia (forte|rio).*|2011-2026|fws|kia|hook|
kia telluride.*|2020-2026|bxs|tel20|tall|
ford fusion.*|2013-2020|cvf|ford|slim|w1
ford taurus.*|2010-2019|tre|ford|drop|
ford (focus|fiesta).*|2011-2019|fws|ford|drop|
chevrolet malibu.*|2016-2026|cvf|chevy|hook|w1
chevrolet malibu.*|2011-2015|fws|chevy|quad|
chevrolet (cruze|sonic).*|2011-2019|fws|chevy|drop|
chevrolet impala.*|2014-2020|tre|chevy|hook|
dodge charger.*|2011-2014|chg|dodge|ring|w1
dodge charger.*|2015-2026|chg|chg15|ring|w3
dodge dart.*|2013-2016|fws|dodge|ring|w1
chrysler 300.*|2011-2026|tre|chr300|vert|
bmw (2|3|4)\\d\\d.*|2012-2018|rws|bmw12|hook|w1
bmw (5|6|7)\\d\\d.*|2011-2018|rws|bmw12|hook|
bmw m2.*|2016-2026|rwsc|bmw19|hook|w3
bmw m\\d.*|2012-2026|rws|bmw19|hook|w3
bmw \\d+.*|2019-2026|rws|bmw19|hook|w1
mercedes-benz (amg )?cla.*|2014-2026|cvf|mb15|drop|w1
mercedes-benz (amg )?(c|e|s)[ \\d].*|2012-2026|rws|mb15|drop|
audi .*(a5|a7|s5|s7|rs5|rs7).*|2011-2026|cvf|audi|sbar|w1
audi .*(a3|s3|a4|s4|a6|s6|a8|s8).*|2011-2026|fws|audi|hook|
lexus (es|ls).*|2013-2018|tre|lexus|hook|
lexus (es|ls).*|2019-2026|cvf|lexus|sbar|
lexus (is|gs|rc).*|2013-2026|rws|lexus|boom|
cadillac (ats|cts|ct4).*|2013-2026|rws|cadi|vert|
cadillac (ct5).*|2020-2026|cvf|cadi|vert|
cadillac (ct6|xts).*|2013-2026|tre|cadi|vert|
genesis g.*|2017-2026|rws|aston|duo|
infiniti (q50|q60|q70).*|2013-2026|rws|maser|boom|
alfa romeo giulia.*|2017-2026|rws|alfa|slim|w1
jaguar (xe|xf|xj).*|2012-2026|rws|jag|slim|
tesla model (3|s).*|2012-2026|cvf|tes3|cee|
volvo s90.*|2011-2026|tre|volvo|cee|
volvo s60.*|2011-2026|fws|volvo|cee|
volkswagen (jetta|passat|arteon).*|2011-2026|fws|vw|slim|
mazda ?(mazda)?(3|6).*|2014-2026|cvf|mazda|drop|
subaru (impreza|legacy|wrx).*|2012-2026|fws|subaru|cee|
acura (tlx|rlx).*|2011-2026|rws|acu|boom|
acura (ilx|tl|tsx).*|2011-2026|fws|acu|boom|
bmw (1|2)\\d\\d.*|2011-2026|rws|bmw12|hook|w1
chrysler 200.*|2015-2017|cvf|chry|drop|w1
buick (regal|lacrosse|verano).*|2011-2020|cvf|chevy|boom|
lincoln (mkz|continental).*|2013-2020|cvf|lincoln|sbar|
toyota 4runner.*|2014-2026|bxs|toyn|tall|w1
toyota (highlander|sequoia).*|2014-2026|bxs|toyn|hook|
toyota (corolla cross|c-hr).*|2018-2026|-|rav19|boom|w1
honda hr-v.*|2016-2026|-|acc18|cee|w1
honda pilot.*|2016-2022|bxs|crv17|hook|
honda (pilot|passport).*|2019-2026|bxs|tel20|slim|w1
nissan rogue.*|2014-2020|-|nissan|boom|
nissan (rogue|pathfinder|murano|kicks).*|2021-2026|-|nisn|boom|w1
nissan murano.*|2015-2020|-|nisn|boom|
ford explorer.*|2011-2019|bxs|fordn|cee|
ford explorer.*|2020-2026|bxs|fordn|hook|w1
ford edge.*|2015-2024|-|fordn|sbar|w1
ford escape.*|2013-2026|-|ford|drop|
ford flex.*|2011-2019|bxs|bar3|sbar|
chevrolet equinox.*|2018-2024|-|chevn|duo|w1
chevrolet traverse.*|2018-2026|bxs|chevn|duo|w1
chevrolet blazer.*|2019-2026|-|civ16|duo|w3
chevrolet (trax|trailblazer).*|2020-2026|-|civ16|boom|w1
chevrolet (tahoe|suburban).*|2015-2026|-|chevn|tall|w1
gmc (acadia|terrain).*|2017-2026|-|gmc|cee|w1
cadillac (xt4|xt5|xt6|srx|escalade).*|2010-2026|-|cadi|tall|
hyundai (palisade).*|2020-2026|bxs|tel20|tall|w1
hyundai santa fe.*|2019-2023|-|hyundai|sbar|w1
hyundai tucson.*|2022-2026|-|ela21|sbar|w1
hyundai (tucson|kona|venue).*|2016-2026|-|hyundai|hook|
kia (sorento|sportage).*|2021-2026|-|ela21|duo|w1
kia (sorento|sportage|seltos|soul).*|2014-2026|-|kia|sbar|
volkswagen (atlas).*|2018-2026|bxs|vw|sbar|
volkswagen tiguan.*|2018-2026|-|vw|hook|
subaru forester.*|2014-2026|bxs|subaru|cee|
subaru (crosstrek|outback|ascent).*|2013-2026|-|subaru|cee|w1
mazda ?(mazda)?cx.*|2013-2026|-|mazda|slim|w1
jeep grand cherokee.*|2011-2021|-|jeep|drop|
jeep cherokee.*|2014-2023|-|jeep|slim|w1
jeep (compass|renegade).*|2017-2026|-|jeep|drop|w1
dodge durango.*|2011-2026|bxs|chg15|ring|w1
dodge journey.*|2011-2020|-|dodge|ring|
bmw (active)?.*x\\d.*|2011-2026|-|bmw12|hook|w1
mercedes-benz (amg )?(gl|ml).*|2012-2026|-|mb15|drop|
audi .*(q3|q5|q7|q8).*|2011-2026|-|audi|hook|
lexus (rx|nx|ux).*|2015-2026|-|lexus|boom|w1
lexus (gx|lx).*|2010-2026|bxs|lexus|tall|
volvo (xc40|xc60|xc90).*|2010-2026|-|volvo|tall|
porsche (cayenne|macan).*|2014-2026|-|round|sbar|w1
tesla model (x|y).*|2016-2026|-|tes3|cee|w1
genesis gv.*|2020-2026|-|aston|duo|
land rover (range|discovery).*|2013-2026|-|lr|hook|
ford f-?150.*|2021-2026|mof|tkf21|tcee|w1
ford f-?150.*|2015-2020|mof|fordt|tstk|
ford f-?(2|3)50.*|2017-2026|mof|tkf21|tcee|
ford ranger.*|2019-2026|mot|tkr20|tnot|pb
ford maverick.*|2022-2026|mof|fordn|tnot|pb
(chevrolet|chevy) (silverado|c1500|k1500|c15|k15).*|2019-2026|mod|tks19|tcee|
(chevrolet|chevy) (silverado|c1500|k1500|c15|k15).*|2014-2018|mod|tks14|tnot|
chevrolet colorado.*|2015-2026|mot|tkc15|tnot|pb
gmc canyon.*|2015-2026|mot|tkg19|tcee|
gmc sierra.*|2014-2026|mod|tkg19|tcee|w2
(ram|dodge).*(1500|2500|3500).*|2019-2026|mor|tkr19|tnot|w1
(ram|dodge).*(1500|2500|3500).*|2011-2018|mor|dodge|tstk|
toyota tacoma.*|2016-2026|mot|tkt16|vert|pb.w3
toyota tundra.*|2014-2021|mor|tku14|vert|w1
toyota tundra.*|2022-2026|mor|tku22|tcee|pb
nissan titan.*|2016-2026|mod|tkn16|tnot|
nissan frontier.*|2022-2026|mot|tkn16|tstk|pb
honda ridgeline.*|2017-2026|mot|tkh17|tcee|pb.w1
volkswagen .*golf r.*|2012-2026|hgf|vw|hook|w1
volkswagen.*(golf|gti).*|2010-2026|hgf|vw|hook|
ford focus.*|2011-2018|hsp|ford|boom|w1
ford fiesta.*|2011-2019|hsp|ford|tall|
honda civic.*|2017-2021|hsp|civ16|cee|w1
honda civic.*|2022-2026|hsp|civ22|hook|w1
honda fit.*|2015-2020|hgf|civ16|tall|
toyota (corolla|im|c-hr).*|2016-2026|hsp|toyn|boom|w1
mazda ?(mazda)?(3|2|speed).*|2011-2026|hsp|mazda|drop|w1
hyundai (elantra gt|veloster|accent).*|2012-2022|hsp|hyundai|hook|w1
kia (forte|rio).*|2012-2026|hgf|kia|hook|
subaru (impreza|crosstrek).*|2012-2026|hgf|subaru|cee|
chevrolet (cruze|sonic|spark|bolt).*|2011-2023|hgf|chevy|drop|
nissan (leaf|versa).*|2011-2026|hgf|nissan|tall|
audi a3.*|2011-2026|hgf|audi|hook|
mercedes-benz (amg )?a.*|2012-2026|hgf|mb15|drop|
bmw (1|i3|2).*|2011-2026|hgf|bmw12|hook|
lexus ct.*|2011-2017|hsp|lexus|boom|`;
/* the years between, about 1997 to 2010. Seen from the side one soft sedan stood for 600 of them.
   rwb: rear drive, long hood, the wheel far forward. fmb: a family sedan with three clear boxes. fmt: the taller one after 2002, short high tail.
   arcs: the roof is one arch from hood to trunk. shl: strong shoulders, the glass pulled in toward the back. pn05 and chl: the two that came back from 1970.
   bof: a big SUV on a truck frame, square at the back. mds: the middle size, more slant. cxs: small, upright, spare wheel on the door. xtr: a step in the roof. wge: a long roof with a slanted tail gate */
Object.assign(D,{
 rwb:{as:'sedan',l:[20.8,5,6.6],a:[null,{x:[26,95.8],r:7.9,b:'5.2,38,1.9/3.4,32.2,1.7/3.6,26,1.6/5.2,19.4,1.5,.2/20.5,18.4,2.2,.2/36.6,10.4,5,.4/50,9.1,5,.1/61.6,9.8,4.4,.3/78.4,19.6,2.6,.3/108.5,23,4,.5/115.4,26.2,2.2/116.9,31,1.7/114.8,38,1.8',w:'29.6,19,.9/28.8,16.6,1/38,12,2.8,.1/50,10.9,4/60.2,11.5,2.8,.2/75,20.3,1',p:[52,34],k:[20.5,36.6,61.6,78.4]},null]},
 rwbc:{as:'coupe',n:2,l:[21,4.8,6.6],a:[null,{x:[26,95.8],r:8,b:'5.2,38,1.9/3.4,32.2,1.7/3.6,26,1.6/5.4,19.8,1.5,.2/18,18.6,2.4,.2/39,11,7,.6/49,9.8,5,.1/58.4,10.4,4.4,.3/77.6,19.9,2.8,.3/108.5,23.2,4,.5/115.4,26.4,2.2/116.9,31,1.7/114.8,38,1.8',w:'31,19.3,.9/41,12.8,3.2,.2/49,11.7,4/57,12.1,2.8,.2/74,20.6,1',p:[46],k:[18,39,58.4,77.6]},null]},
 fmb:{as:'sedan',l:[21,4.8,6],a:[null,{x:[25.8,93.6],r:7.7,b:'5,38,1.7/3.3,31.8,1.5/3.4,25.8,1.4/4.8,19.6,1.5,.2/21.4,18.7,2,.2/33.8,9.8,4,.3/50,8.8,5,.1/62.6,9.4,4.4,.3/83,19.7,2.8,.3/108.6,23.8,4.4,.6/115.4,27,2.2/116.9,31.8,1.7/114.8,38,1.8',w:'25,19,.9/35.4,11.4,2.8,.1/50,10.5,4/61.2,11,2.8,.2/78.6,20.1,1',p:[53,34.6],k:[21.4,33.8,62.6,83]},null]},
 fmt:{as:'sedan',l:[20.2,5.6,6.4],a:[null,{x:[25.4,94],r:8,b:'5.2,38.2,1.8/3.2,32.4,1.6/3.4,25.6,1.4/4.8,18.6,1.4,.2/17,17.6,1.8,.2/31.8,8.9,4.6,.4/49,7.5,6,.2/64.6,8.5,5.4,.4/86.4,19.1,3.4,.4/108.6,24,5,.6/115.4,27.8,2.4/117,32.6,1.8/115,38.2,1.7',w:'21.8,17.9,1/33.8,10.5,3,.2/49,9.3,5,.1/62.8,10.2,3.4,.3/82,19.7,1.1',p:[53.6,34],k:[17,31.8,64.6,86.4]},null]},
 fmtc:{as:'coupe',n:2,l:[20.8,5.2,6.6],a:[null,{x:[25.4,94],r:8,b:'5.4,38.2,1.8/3.2,32.4,1.7/3.5,25.6,1.6/5.4,19.2,1.5,.2/15.6,17.9,2.2,.2/37.6,9.6,7,.7/50,8.5,5,.1/60,9.3,5,.4/83.6,19.7,3.4,.4/108.4,24.2,5,.6/115.2,28,2.5/116.9,32.6,1.8/114.8,38.2,1.7',w:'27.6,18.7,1/40,11.7,4,.3/50,10.4,4,.1/58.6,11,3.2,.3/79.4,20.3,1.1',p:[46.4],k:[15.6,37.6,60,83.6]},null]},
 arcs:{as:'sedan',l:[21,5,6.6],a:[null,{x:[26.4,94.4],r:8,b:'5.2,38.2,1.9/3.4,32.2,1.8/3.6,25.8,1.8/5.6,19.3,2,.3/18.4,18.1,2.6,.3/35.6,9.9,9,.8/50,8.1,8,.2/63,9.4,8,.6/83.4,19.5,3.4,.4/108.8,23.9,5,.7/115.5,27.6,2.7/116.9,32.2,1.9/114.8,38.2,1.9',w:'22.8,18.6,1.3/37,11.9,5,.5/50,9.9,6,.1/61.4,11,4.8,.4/79.2,20,1.1',p:[52.8,33.8],k:[18.4,35.6,63,83.4]},null]},
 shl:{as:'sedan',l:[19.6,6.6,5],a:[null,{x:[26.4,95],r:8.1,b:'5.2,38.2,1.8/3.3,32.4,1.6/3.4,25.4,1.5/4.6,17.9,1.3,.1/14.4,17,2,.2/34.6,10.1,7.6,.5/50,8.8,6,.2/62.4,9.6,5.2,.4/82,19.5,2.8,.3/109,22.9,3.6,.4/115.6,26.2,2/117,31.6,1.7/115,38.2,1.8',w:'21.6,17.6,.9/36.4,11.9,4.6,.3/50,10.6,5,.1/60.8,11.2,3.2,.3/78,20.1,1.1',p:[52.8,34],k:[14.4,34.6,62.4,82]},null]},
 pn05:{as:'muscle',n:2,l:[20.4,5,3],a:[null,{x:[26.6,95],r:8.6,b:'4.8,38,1.5/3,32,1.3/3,25.6,1/4.2,18.7,1,.1/16.4,18.1,1.8,.2/39,10.6,6,.5/56.4,9.9,4.4,.3/72.4,19.4,1.8,.2/110.6,20.9,1.6,.2/116.6,21.9,.7/117.2,26,.7/116.5,33,1.3/114.8,38,1.5',w:'32.6,18.9,1.1/42.4,12.4,3,.2/54.8,11.9,2.6,.2/68.4,20.1,.9',p:[45.8],k:[16.4,39,56.4,72.4]},null]},
 chl:{as:'muscle',n:2,l:[19.2,4.4,4],a:[null,{x:[27,94.6],r:8.7,b:'4.6,38.2,1.5/2.8,32.4,1.2/2.6,25.4,1/3.6,17.8,1,.1/23,16.9,2,.2/40.6,10.3,4.6,.4/57.4,9.8,4,.3/73,18.8,1.6,.2/112,20.3,1.6,.2/117,21.5,.9/117.4,27,.8/117,33,1.3/115,38.2,1.5',w:'35.4,17.6,1.1/43.4,12.2,2.8,.2/55.8,11.8,2.6,.2/69,19.4,.9',p:[46.8],k:[23,40.6,57.4,73]},null]},
 bof:{as:'suv',l:[15,8.4,3],a:[null,{x:[26,94.6],r:9,b:'5.2,36.6,1.4/3.6,30.8,1.1/3.6,25,1/4,15.6,1.1,.1/6.8,4.4,1.8,.1/10,2.9,1.5/62.4,2.6,2.8,.2/76,15.6,1.4,.1/110.8,17,1.8,.2/116,18.8,1.1/117,24.6,.9/117,32.6,1.2/115,36.6,1.4',w:'7.4,14.5,.9/10,5.4,1.4/61,5.2,1.8/71.8,15.7,.8',p:[52.6,32],k:[4.6,7.4,62.4,76]},null]},
 mds:{as:'suv',l:[15.4,7.4,4],a:[null,{x:[25.6,94.6],r:9,b:'5.6,36.8,1.6/3.8,31,1.4/3.8,24.6,1.4/4.8,15.8,1.5,.2/10.4,5,2.4,.2/14,3.5,1.9/60.6,3,3.6,.3/77.6,15.7,1.9,.2/110,17.9,2.6,.3/115.6,20.6,1.6/116.9,26.6,1.3/116.9,32.6,1.5/114.9,36.8,1.6',w:'9,14.8,1/13.8,6,1.7,.1/59.2,5.6,2.2,.1/73.2,16,1',p:[52.8,31.6],k:[4.9,10.4,60.6,77.6]},null]},
 xtr:{as:'suv',l:[16.4,7.4,3],a:[null,{x:[25.8,94.6],r:9.4,b:'5,36.4,1.3/3.6,30.6,1/3.6,25,.9/4,16.6,1,.1/6,5.2,1.5,.1/8.4,3.4,1.1/36,3.2,1/39,5.2,1/61.6,5.4,2.4,.2/75.6,16.7,1.4,.1/110.6,18.4,1.6,.2/115.8,20.2,1/116.8,26,.9/116.8,32.6,1.2/114.8,36.4,1.3',w:'7.2,15.6,.8/9.2,6.6,1.2/35,6.4,1/38,7.8,1/60.2,7.8,1.6/71.4,16.9,.8',p:[52.6,32],k:[4.6,6.6,61.6,75.6]},null]},
 cxs:{as:'cross',l:[16,8,3.6],a:[null,{x:[24.6,94],r:9.1,b:'6,37,1.6/4.2,31.4,1.3/4.2,24.6,1.3/5,15.4,1.5,.1/9.4,4.4,2.2,.2/13,3,1.7/59,2.5,5,.4/78,16,2.2,.2/108.4,19.4,3.2,.4/114.8,22.6,1.8/116.4,28,1.4/116.4,32.8,1.5/114.4,37,1.6',w:'9.6,14.4,1/13.2,5.5,1.7/57.4,5.1,3,.3/73.4,16.5,1',p:[51.4,30.6],k:[5.2,9.6,59,78]},null]},
 wge:{as:'wagon',l:[18.6,7,4],a:[null,{x:[26,95],r:7.9,b:'5.4,38.2,1.9/3.4,32.4,1.7/3.6,25.4,1.5/5,17.4,1.5,.2/15,9.6,3,.3/34,8.6,5,.1/50,8.3,5/62.4,9.3,4.6,.3/80.4,19.5,2.8,.3/108.6,23.2,4,.5/115.4,26.6,2.2/116.9,31.6,1.7/114.9,38.2,1.8',w:'11.6,17.6,1/18.4,11,2,.2/50,10.2,6/60.8,11,3,.2/76.6,20.1,1',p:[52.4,32.6],k:[5.4,15.4,62.4,80.4]},null]}});
/* name | years | outline | face | tail lamps | what stands out. A minus keeps what the car has without this line */
const OLDER=`chrysler 300.*|2005-2010|tre|chr300|vert|
dodge charger.*|2006-2010|chg|dodge|bar|w1
dodge challenger.*|2008-2010|chl|chal|bar|w3
ford (shelby )?(gt500|mustang).*|2005-2010|pn05|ponyr|tri|
(roush|shelby|saleen).*mustang.*|2005-2010|pn05|ponyr|tri|
dodge magnum.*|2005-2008|wge|dodge|vert|
honda accord.*|1998-2002|fmb|-|-|
honda accord.*|2003-2010|fmt|-|-|
honda civic.*|2001-2005|fmb|-|-|
honda civic.*|2006-2010|fmt|-|-|
toyota camry.*|1997-2001|fmb|-|-|
toyota (camry|corolla|avalon|matrix|yaris).*|2002-2010|fmt|-|-|
toyota (corolla|avalon|echo).*|1997-2002|fmb|-|-|
toyota prius.*|2001-2003|fmt|-|-|
nissan (altima|maxima|sentra).*|1997-2001|fmb|-|-|
nissan (altima|maxima|sentra|versa).*|2002-2010|shl|-|-|
mazda .*(626|protege|millenia).*|1997-2002|fmb|-|-|
mazda .*(3|6).*|2003-2010|shl|-|-|
mitsubishi (galant|lancer|mirage|diamante).*|1997-2003|fmb|-|-|
mitsubishi (galant|lancer).*|2004-2010|shl|-|-|
subaru (legacy|impreza|b9).*|1997-2004|fmb|-|-|
subaru (legacy|impreza).*|2005-2010|fmt|-|-|
hyundai (sonata|elantra|accent|xg).*|1997-2005|fmb|-|-|
hyundai (sonata|elantra|accent|azera).*|2006-2010|fmt|-|-|
kia .*|1997-2005|fmb|-|-|
kia (optima|rio|spectra|amanti|forte|magentis).*|2006-2010|fmt|-|-|
ford (focus|fusion|five hundred|taurus).*|2000-2004|fmt|-|-|
ford (focus|fusion|five hundred|taurus).*|2005-2010|fmt|-|-|
mercury (milan|montego|sable).*|2005-2010|fmt|-|-|
lincoln (ls|zephyr|mkz).*|2000-2010|rwb|-|-|
chevrolet (malibu|impala|cobalt|aveo).*|1997-2003|fmb|-|-|
chevrolet (malibu|impala|cobalt|aveo).*|2004-2010|fmt|-|-|
pontiac (g6|g5).*|2005-2010|shl|-|-|
pontiac g8.*|2008-2009|rwb|-|-|
saturn (l|ls|lw|ion|aura).*|2000-2010|fmt|-|-|
buick (lacrosse|allure|lucerne|century|regal).*|1997-2010|fmb|-|-|
cadillac (cts|sts).*|2003-2010|chg|cadi|vert|
cadillac (deville|dts).*|2000-2010|lbox|cadi|vert|e1
chrysler (sebring|200).*|2007-2010|fmt|-|-|
dodge (avenger|neon|caliber).*|2000-2010|fmt|-|-|
volkswagen (passat|jetta).*|1998-2004|arcs|-|-|
volkswagen (passat|jetta|gli).*|2005-2010|fmt|-|-|
volkswagen phaeton.*|2004-2006|arcs|-|-|
audi .*(a4|s4|rs4|a6|s6|rs6|a8|s8).*|1997-2010|arcs|-|-|
bmw .*|1997-2010|rwb|-|-|
mercedes-benz (s|cl)\\d\\d\\d.*|2000-2010|arcs|-|-|
mercedes-benz .*|1997-2010|rwb|-|-|
maybach .*|2003-2012|rwb|-|-|
lexus (is|gs).*|1998-2010|rwb|-|-|
lexus (es|ls).*|1997-2010|fmb|-|-|
infiniti (g|m|q)\\d\\d.*|1997-2010|rwb|-|-|
infiniti i\\d\\d.*|1997-2004|fmb|-|-|
acura (tl|tsx|rl|csx|3\\.\\drl|3\\.\\dtl|2\\.\\dtl).*|1997-2003|fmb|-|-|
acura (tl|tsx|rl|csx).*|2004-2010|shl|-|-|
jaguar (s-type|x-type|xf).*|2000-2010|arcs|-|-|
volvo (s40|s60|s80).*|1999-2010|shl|-|-|
saab (9-3|9-5).*|1999-2010|shl|-|-|
suzuki (verona|forenza|aerio|sx4|esteem|reno|kizashi).*|1997-2010|fmt|-|-|
(daewoo|scion) .*|1997-2010|fmt|-|-|
(volkswagen|volvo|audi|bmw|mercedes-benz|saab|ford|subaru|mazda|lexus|jaguar|mercury|toyota|saturn|cadillac|hyundai|suzuki|kia|daewoo|chrysler|dodge) .*|2000-2010|wge|-|-|
ford flex.*|2009-2010|bof|bar3|sbar|
chevrolet (tahoe|suburban|k1500|c1500|avalanche).*|1997-2010|bof|-|-|
gmc (yukon|suburban|k1500|c1500).*|1997-2010|bof|-|-|
(cadillac escalade|lincoln navigator|ford expedition|ford excursion|nissan armada|nissan pathfinder armada|infiniti qx56|toyota (land cruiser|sequoia)|lexus (lx|gx)).*|1997-2010|bof|-|-|
land rover .*|1997-2010|bof|-|-|
nissan xterra.*|2000-2010|xtr|-|-|
(ford explorer|mercury mountaineer|lincoln aviator|chevrolet (trailblazer|blazer|equinox)|gmc (envoy|jimmy)|buick rainier|oldsmobile bravada|isuzu .*|saab 9-7x|toyota 4runner|nissan pathfinder|infiniti qx4|mitsubishi montero|dodge durango|chrysler aspen|honda (passport|pilot)|acura mdx|kia (sorento|borrego)|jeep grand cherokee|mercedes-benz (ml|gl).*).*|1997-2010|mds|-|-|
(toyota rav4|honda (cr-v|element)|ford escape|mazda tribute|mercury mariner|saturn vue|suzuki .*|kia sportage|hyundai (tucson|santa fe)|mitsubishi (outlander|endeavor)|subaru forester|chevrolet tracker).*|1997-2010|cxs|-|-|`;
/* open cars. rdl: a roadster, all hood, the seats right ahead of the back wheels. cvm: engine behind the seats. cvn: the 911, its tail falling away.
   cv4: room for four and a real trunk. cvk: the square ones of the eighties. cvq: short and upright, the folded roof sits on the back */
const OC=(l,q)=>({as:'convert',n:2,soft:1,l,a:[q,null,null]});
Object.assign(D,{
 rdl:OC([22.4,4.6,5],{x:[24,95.4],r:8.7,b:'6,38.2,1.9/3.8,32.2,1.8/4.2,26,1.7/6.4,20.8,1.8,.3/24,19,2,.2/29,19.9,1/64,20.6,1/68.6,20.1,1.3,.2/108,23.4,4.6,.6/115,26.8,2.4/116.7,32,1.8/114.6,38.2,1.8',t:'22.6,20,1/33,10.9,6,.6/51.6,10,4,.3/69.2,20.6,.5',w:'34.4,19.6,1/36.8,12.6,2.4/50.4,12.1,2.4/64.6,20.6,.8',p:[],k:[22.6,33,51.6,69.2]}),
 cvm:OC([22.4,4.4,6],{x:[26.4,95],r:9.2,b:'5.6,38.2,1.9/3.6,32,1.8/4,25,1.7/6.4,20.2,1.5,.2/36,19.4,2,.2/41,20,1/79,21,1/83,21.4,1.6,.3/107.6,26.6,5.6,.8/115,30.6,2.6/116.6,34.2,1.7/114.4,38.2,1.8',t:'36,19.4,1/46,10.9,6,.6/62.6,10.6,5,.4/84,21.6,.5',w:'46.6,19.6,1/48.8,12.9,2.6/61.2,12.7,2.6/79,21.4,.8',p:[],k:[36,46,62.6,84]}),
 cvn:OC([23,4.4,5],{x:[24.6,94],r:9,b:'6,38.2,2/3.6,32.6,2/4.2,27.4,2/9,22.4,4,.5/30,18.4,4,.3/35,19.4,1/73,20.4,1/77,20.4,1.5,.2/106.6,24.2,6,.8/114.8,29,3/116.4,33.8,1.8/114.2,38.2,1.8',t:'27,19.8,1/41,10.4,8,.8/59,9.9,5,.3/77.6,20.6,.5',w:'40.6,19.2,1/44,12.5,2.8/57.4,12,2.6/73,20.5,.8',p:[],k:[27,41,59,77.6]}),
 cv4:OC([21.4,5,6],{x:[26,94.6],r:8.2,b:'5.2,38.2,1.8/3.4,32.2,1.7/3.6,25.8,1.5/5.2,19.6,1.4,.2/28,18.6,1.8,.2/33,19.6,1/74.6,20.2,1/79,19.8,1.6,.2/108.6,23.6,4.2,.5/115.4,27,2.2/116.9,31.8,1.7/114.8,38.2,1.8',t:'27.6,19.6,1/38.6,10.2,5,.6/60.6,9.5,5,.3/79.6,20,.5',w:'36.6,19.2,1/41,12.2,2.4/59,11.6,2.6/75,20.2,.8',p:[],k:[27.6,38.6,60.6,79.6]}),
 cvk:OC([22,4.6,3.6],{x:[26.6,93.4],r:7.7,b:'4.8,37.6,1.4/3.2,31,1/3.2,26.6,1/4.4,20.8,1.2,.1/30,19.8,1.4,.1/34,20.6,1/72,20.6,1/75,20,1.2,.1/111.4,22.8,1.5,.2/115.8,24.8,1/116.8,29,.8/116.8,34.4,1/114.8,37.6,1.3',t:'29.6,20.6,1/36.6,10.8,2.6,.2/60,10.2,2.4,.2/75.6,20.6,.5',w:'38.6,20,.9/40.4,12.6,1.4/58.6,12.2,1.6/71.6,20.4,.7',p:[],k:[29.6,36.6,60,75.6]}),
 cvq:OC([19.4,5.6,4.6],{x:[24.6,95],r:8.6,b:'7,38.2,1.8/5,32.2,1.6/5,24.6,1.6/6.6,18.4,1.5,.2/10,16.8,2,.3/24,16.8,2,.3/27.6,18.4,1/79,18.8,1/83,18.4,1.6,.2/107.6,21.8,3.6,.5/114.8,25.6,2.2/116.4,31.6,1.6/114.2,38.2,1.7',t:'14,18,1/20,7.6,3.4,.3/64,7,3.4,.2/83.4,18.6,.5',w:'31,18,1/33,9.9,2/62.2,9.3,2/79,18.8,.8',p:[],k:[14,20,64,83.4]})});
/* name | years | outline */
const OPEN=`porsche (718 )?cayman.*|2005-2026|mid
(porsche .*(boxster|718|914)|ferrari (360|348|f355|458|488|f8|f430|296)|lamborghini|audi r8|mclaren|toyota mr).*|1984-2026|cvm
porsche .*|1984-2026|cvn
(mini|fiat|smart|geo|volkswagen .*beetle|volkswagen cabri|nissan murano|jeep|land rover).*|1984-2026|cvq
(chrysler lebaron|chevrolet cavalier|pontiac sunbird|buick|dodge (shadow|600)|ford mustang|volkswagen|renault|chrysler|plymouth|cadillac|bmw 3).*|1984-1993|cvk
(bmw z\\d|mercedes-benz (slk?|amg (sl|gt)|slc|\\d+sl|sls)|honda s2000|nissan (350|370)|jaguar f-type|dodge viper|pontiac solstice|saturn sky|chrysler crossfire|cadillac xlr|aston martin|lexus sc|lexus lfa|ferrari).*|1984-2026|rdl
(bmw|audi (a|s|rs)\\d|audi cabriolet|mercedes-benz|ford mustang|chevrolet camaro|chrysler|volvo|saab|toyota (camry|celica)|infiniti|mitsubishi eclipse|volkswagen eos|lexus is|buick cascada|pontiac (g6|sunfire)|chevrolet cavalier|bentley|rolls-royce|maserati granturismo|jaguar xk|ford thunderbird).*|1988-2026|cv4`;
window.CFGENS={D,TRUCK,RAW,MODERN,OLDER,OPEN};
})();

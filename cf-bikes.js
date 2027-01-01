/* CARPG — Redline Digital. Motorcycles.
   From 2006 on, engine size, power, curb weight and mileage come from the US EPA's list of certified highway motorcycles
   (epa.gov, public data). Weight is the test weight less an 80 kg rider, eased down where a maker tested its heaviest version.
   Mileage is worked out from the measured CO2. Models before 2006 (marked e), prices and grip are my own estimates.
   Rows: make|model|type|cooling|final drive|price new in today's dollars|year-1984:cc,cylinders,hp,lb,mpg,1 if carburetor;...
   type sp sport, na standard, cr cruiser, to touring, ad adventure, du dual sport, sc scooter. cooling w water, a air.
   final drive c chain, b belt, s shaft, v scooter belt.
   S.mc = {e: motorcycle endorsement, t1, t2: the rider course, b: miles ridden} */
(function(){
const ROWS=`
Honda|Grom|na|a|c|3600|30-31:125,1,10,265,132;33:125,1,10,245,128;34-37:125,1,10,245,132;38-39:124,1,10,245,128;40-42:124,1,10,265,128
Honda|Monkey|na|a|c|4400|35-37:125,1,9,265,132;38-40:124,1,9,265,128;41-42:124,1,9,265,125
Honda|Ruckus|sc|w|v|2900|22-25:49,1,4,200,125,1;27-40:49,1,4,200,125,1
Honda|Metropolitan|sc|w|v|2700|22-25:49,1,4,200,115,1;29-31:49,1,4,200,109;32-33:49,1,4,200,118;34-42:49,1,4,200,115
Honda|PCX150|sc|w|v|4100|29-30:153,1,13,330,92;31-34:153,1,13,330,97;35-36:149,1,14,310,96;37-38:157,1,16,310,94;39-40:157,1,16,330,94;41-42:157,1,16,310,100
Honda|Rebel 250|cr|a|c|5000|22-25:234,2,22,330,94,1;28:234,2,18,330,94,1;29:234,2,18,330,99,1;30-32:234,2,18,330,94,1
Honda|Rebel 300|cr|w|c|4900|33-42:286,1,27,420,77
Honda|Rebel 500|cr|w|c|6700|34:471,2,46,465,70;35-40:471,2,46,450,70;41-42:471,2,45,465,70
Honda|Rebel 1100|cr|w|c|9700|37-38:1084,2,90,640,42;39-40:1084,2,90,595,43;41-43:1084,2,91,595,42
Honda|CBR250R|sp|w|c|5400|27-29:250,1,26,395,74
Honda|CBR300R|sp|w|c|5100|31-38:286,1,30,395,75
Honda|CBR500R|sp|w|c|7400|29-31:471,2,50,485,71;32-34:471,2,50,505,70;35:471,2,50,465,72;36-39:471,2,50,505,70;40-42:471,2,50,485,72;43:471,2,50,505,72
Honda|CB500F|na|w|c|6900|29-31:471,2,50,485,71;32-34:471,2,50,505,70;35:471,2,50,465,72;36-39:471,2,50,505,70;40-42:471,2,50,485,72;43:471,2,50,505,72
Honda|CB500X|ad|w|c|7400|29-31:471,2,50,485,71;32-39:471,2,50,505,70
Honda|CBR600RR|sp|w|c|12300|23-42:599,4,113,440,46
Honda|CBR650R|sp|w|c|9900|35-39:649,4,90,485,52;40:649,4,90,485,51
Honda|CB650R|na|w|c|9300|35-39:649,4,90,485,52;40:649,4,90,485,51
Honda|CBR1000RR|sp|w|c|17000|22-23:998,4,164,485,39;24-27:1000,4,167,485,39;28-29:1000,4,167,485,43;30-32:1000,4,168,485,42;33-43:1000,4,169,440,39
Honda|CB1000R|na|w|c|13000|27-28:998,4,124,530,39;29-32:998,4,124,530,38;34-36:998,4,134,485,39;37-40:998,4,134,485,40
Honda|Shadow Aero|cr|w|s|8200|22-25:745,2,46,640,58,1;26-36:745,2,45,640,58;38-40:745,2,45,640,58
Honda|Shadow Spirit 750|cr|w|c|8300|22:745,2,45,575,58,1;23-25:745,2,46,615,58,1;26-30:745,2,45,640,58
Honda|Shadow Phantom|cr|w|s|8400|26-36:745,2,45,640,58;38-40:745,2,45,640,58
Honda|Fury|cr|w|s|11500|26-34:1312,2,67,770,48;35-36:1312,2,67,740,48;38:1312,2,67,770,50;40-41:1312,2,67,770,50
Honda|VTX1300|cr|w|s|11800|22-23:1312,2,76,795,44,1;24-25:1312,2,70,795,44,1
Honda|Gold Wing|to|w|s|25600|22-26:1832,6,118,970,36;28:1832,6,118,970,36;29-30:1832,6,118,970,37;31-33:1832,6,118,970,36;34-40:1833,6,126,905,33;41-43:1833,6,126,905,36
Honda|ST1300|to|w|s|21000|22-23:1261,4,125,750,38;24-39:1261,4,125,770,38
Honda|Interceptor|sp|w|c|14500|22-25:782,4,107,595,45;30-31:782,4,105,595,45;33:782,4,106,595,46
Honda|NC700X|ad|w|c|8600|28-32:670,2,51,615,59;33:670,2,51,615,61
Honda|NC750X|ad|w|c|9500|34:745,2,54,575,63;35-36:745,2,54,575,64;38-40:745,2,58,575,63
Honda|Africa Twin|ad|w|c|14800|32-33:999,2,93,615,45;34-35:999,2,93,615,42;36-39:1084,2,99,640,42;40-42:1084,2,101,660,42
Honda|XR650L|du|a|c|7000|22-25:644,1,40,375,59,1;28-41:644,1,40,375,59,1
Honda|CRF250L|du|w|c|5900|29-32:250,1,26,395,74;33-36:250,1,25,375,75
Honda|CRF300L|du|w|c|5800|37-38:286,1,27,355,75;39-42:286,1,27,375,74
Yamaha|Zuma 50|sc|a|v|2800|24-27:49,1,3,220,114,1;28-35:49,1,4,220,114
Yamaha|Vino 50|sc|w|v|2700|23-27:49,1,4,210,110;29-34:49,1,4,200,110
Yamaha|Zuma 125|sc|a|v|3900|25-27:125,1,9,285,91;28-31:125,1,9,285,83;32-37:125,1,10,285,91
Yamaha|V Star 250|cr|a|c|5200|23-29:249,2,22,355,92,1;30-36:249,2,22,355,91,1;37-39:249,2,22,355,92,1;40-43:249,2,22,355,105,1
Yamaha|V Star 650|cr|a|s|8500|22-27:649,2,39,595,55,1
Yamaha|V Star 950|cr|a|b|10200|25-27:942,2,53,730,49
Yamaha|V Star 1100|cr|a|s|11200|22-25:1063,2,64,705,47,1
Yamaha|V Star 1300|cr|w|b|13000|23-27:1304,2,77,730,37;28-33:1304,2,75,715,37
Yamaha|Road Star|cr|a|b|15600|23:1670,2,71,815,39,1;24-30:1670,2,71,815,39
Yamaha|Raider|cr|a|b|18000|24-27:1854,2,97,795,40
Yamaha|Roadliner|cr|a|b|18200|23-26:1854,2,99,840,40
Yamaha|Royal Star Venture|to|w|s|24500|23-29:1294,4,97,905,50,1
Yamaha|VMAX|cr|w|s|23500|25-36:1679,4,197,730,28
Yamaha|Bolt|cr|a|b|8900|30-32:942,2,54,595,54;40:942,2,54,595,54
Yamaha|FZ6|na|w|c|9800|23-25:600,4,93,465,57
Yamaha|FZ6R|sp|w|c|9900|25-33:600,4,76,485,47
Yamaha|FZ1|na|w|c|13600|23-27:998,4,148,505,48
Yamaha|YZF-R3|sp|w|c|5500|31-40:321,2,41,395,59;41-42:321,2,41,395,63
Yamaha|MT-03|na|w|c|5000|36-40:321,2,41,395,59;41-42:321,2,41,395,63
Yamaha|YZF-R6|sp|w|c|13000|23:600,4,120,430,43;24-32:599,4,124,420,43;33-36:599,4,118,440,43
Yamaha|YZF-R7|sp|w|c|9200|38-41:689,2,72,465,60;42:689,2,72,440,63
Yamaha|YZF-R1|sp|w|c|18500|23-24:998,4,176,465,34;25-30:998,4,174,485,34;31-35:998,4,186,485,35;36:998,4,184,485,34;38-43:998,4,184,485,33
Yamaha|MT-07|na|w|c|8200|31-36:689,2,74,440,61;37-40:689,2,72,465,60;41-42:689,2,72,440,64
Yamaha|MT-09|na|w|c|10600|30-32:847,3,113,465,46;33-34:847,3,113,505,46;36:847,3,113,505,46;37-39:890,3,117,550,50;40-42:890,3,117,575,52
Yamaha|XSR700|na|w|c|8900|34-37:689,2,74,440,61;38-42:689,2,72,465,60
Yamaha|Tenere 700|ad|w|c|10800|37:689,2,72,530,56;38-40:689,2,72,530,57;41-42:689,2,72,575,67
Yamaha|FJR1300|to|w|s|18500|23-27:1298,4,141,685,38;28:1298,4,141,685,42;29-38:1298,4,143,685,38;39-40:1298,4,143,685,39
Yamaha|TW200|du|a|c|4900|23-27:196,1,15,310,89,1;28-29:196,1,15,310,94,1;30-43:196,1,15,310,89,1
Yamaha|XT250|du|a|c|5400|24-27:249,1,19,285,83,1;28:249,1,19,285,86,1;29-41:249,1,19,310,83
Yamaha|WR250R|du|w|c|8300|24-33:250,1,30,310,79;34-36:250,1,30,310,78
Kawasaki|Z125 PRO|na|a|c|3400|33-43:125,1,10,245,109
Kawasaki|Ninja 250R|sp|w|c|5600|23:248,2,37,395,69,1;24-28:249,2,32,395,69,1
Kawasaki|Ninja 300|sp|w|c|5900|29-30:296,2,39,420,67;31-33:296,2,39,420,69;42-43:296,2,39,420,53
Kawasaki|Ninja 400|sp|w|c|5500|35-40:399,2,48,395,68
Kawasaki|Ninja 500|sp|w|c|5400|40-43:451,2,51,440,54
Kawasaki|Ninja 650|sp|w|c|8200|22-27:649,2,71,550,51;28-32:649,2,71,575,51;33-38:649,2,67,530,58;40-42:649,2,66,575,46
Kawasaki|ER-6n|na|w|c|8400|25-26:649,2,71,550,51;28-32:649,2,71,575,51
Kawasaki|Z400|na|w|c|5300|37-40:399,2,48,395,68
Kawasaki|Z650|na|w|c|7900|33-38:649,2,67,530,58;40-41:649,2,66,575,46
Kawasaki|Z900|na|w|c|9800|33-40:948,4,123,550,44;41-43:948,4,123,550,38
Kawasaki|Z1000|na|w|c|13600|23-24:953,4,123,595,42;26:1043,4,133,575,42;27:1043,4,137,575,42;28-29:1043,4,137,575,45;30-32:1043,4,141,550,49;33-37:1043,4,141,550,40
Kawasaki|Ninja ZX-6R|sp|w|c|11500|23-24:599,4,116,550,41;25-26:599,4,123,505,41;27-28:599,4,124,505,41;29:636,4,129,505,46;30-31:618,4,127,505,43;32:618,4,128,505,43;33-34:618,4,127,505,43;35-39:618,4,126,505,43;40-43:636,4,122,505,41
Kawasaki|Ninja ZX-10R|sp|w|c|17800|22-23:998,4,173,550,39;24-26:998,4,178,505,39;27:998,4,169,485,39;28-31:998,4,177,485,40;32:998,4,186,505,37;33-34:998,4,185,505,37;35:998,4,185,505,42;36:998,4,186,505,42;38-43:998,4,186,505,39
Kawasaki|Ninja ZX-14|sp|w|c|17400|22-23:1352,4,188,640,36;24-27:1352,4,190,615,36;28-31:1441,4,208,660,35;32-41:1441,4,197,660,36
Kawasaki|Ninja 1000|sp|w|c|13900|27:1043,4,137,575,43;28-29:1043,4,137,575,45;30-32:1043,4,141,575,46;33-35:1043,4,141,595,43;36-40:1043,4,141,575,43
Kawasaki|Ninja H2|sp|w|c|32000|31-34:998,4,197,595,37;35-42:998,4,228,595,34;43:998,4,197,595,38
Kawasaki|Versys 650|ad|w|c|9000|23-25:649,2,63,550,53;26-29:649,2,71,550,53;30:649,2,63,550,53;31-37:649,2,68,575,55;39-43:649,2,66,575,46
Kawasaki|Versys 1000|ad|w|c|14500|28-30:1043,4,116,595,42;31-34:1043,4,118,615,44;35-40:1043,4,118,640,44
Kawasaki|Concours 14|to|w|s|18500|24-30:1352,4,154,730,39;31-38:1352,4,153,815,39
Kawasaki|W800|na|a|c|9500|37-38:773,2,51,575,55;39-43:773,2,51,575,56
Kawasaki|Eliminator 500|cr|w|c|6900|40-43:451,2,51,440,54
Kawasaki|Vulcan S|cr|w|c|7700|31-43:649,2,60,575,52
Kawasaki|Vulcan 500 LTD|cr|w|c|7600|24-25:498,2,59,530,60,1
Kawasaki|Vulcan 900 Classic|cr|w|b|9600|23:903,2,54,730,48;24:903,2,52,730,48;25-43:903,2,51,730,48
Kawasaki|Vulcan 900 Custom|cr|w|b|9900|23:903,2,54,730,48;24:903,2,52,730,48;25-43:903,2,51,730,48
Kawasaki|Vulcan 1700 Vaquero|to|w|b|19500|27-42:1700,2,82,970,36
Kawasaki|Vulcan 1700 Voyager|to|w|b|20500|25-42:1700,2,82,970,36
Kawasaki|Vulcan 2000|cr|w|b|18800|22-23:2053,2,114,880,38;24-25:2053,2,98,880,38
Kawasaki|KLR650|ad|w|c|7200|22-23:651,1,47,420,68,1;24-34:651,1,43,440,68,1;39-42:652,1,40,530,68
Kawasaki|KLX250S|du|w|c|6400|23:249,1,24,355,80,1;25-30:249,1,23,330,80,1;35-36:249,1,23,330,78
Kawasaki|KLX300|du|w|c|6200|38-39:292,1,25,355,74;41-42:292,1,25,355,74
Suzuki|Burgman 400|sc|w|v|9400|23-24:400,1,32,505,56;26-27:400,1,30,505,56;28-32:400,1,30,505,54;34-36:400,1,31,505,56;38-39:400,1,29,505,62;40-43:400,1,29,505,63
Suzuki|Burgman 650|sc|w|v|13200|23-27:638,2,54,615,52;28:638,2,54,615,38;29-34:638,2,54,615,52
Suzuki|TU250X|na|a|c|5400|25-35:249,1,19,330,78
Suzuki|GZ250|cr|a|c|4900|23-26:249,1,20,355,75,1
Suzuki|GW250|na|w|c|5000|29-30:248,2,24,420,72;31:248,2,24,465,70;33:248,2,24,465,70
Suzuki|GS500F|sp|a|c|7300|23-26:487,2,48,465,61,1
Suzuki|SV650|na|w|c|7900|25-26:645,2,71,485,60;29-31:645,2,71,485,60;33-35:645,2,75,465,60
Suzuki|Bandit 1250S|na|w|c|12000|23-25:1255,4,102,575,45
Suzuki|GSX-R600|sp|w|c|12200|23-39:599,4,119,440,42;40-43:599,4,119,440,36
Suzuki|GSX-R750|sp|w|c|13100|31:750,4,148,440,42;32-35:750,4,146,440,42;36-41:750,4,147,440,42;42-43:750,4,147,440,43
Suzuki|GSX-R1000|sp|w|c|17500|23-24:999,4,183,465,37;25-27:999,4,182,465,37;28-32:999,4,182,465,40;33-36:1000,4,185,465,37;38-39:1000,4,185,465,37;40-41:1000,4,185,465,31;43:1000,4,169,465,27
Suzuki|GSX-S750|na|w|c|9500|31-32:749,4,105,465,47;34-39:749,4,110,485,46
Suzuki|GSX-S1000|na|w|c|12000|32-33:999,4,143,485,43;34-35:999,4,148,485,42
Suzuki|Hayabusa|sp|w|c|19500|24-36:1340,4,194,595,38;38-42:1340,4,185,595,32
Suzuki|V-Strom 650|ad|w|c|9300|23-24:645,2,66,530,56;26-27:645,2,66,530,56;28-32:645,2,68,550,60;33-38:645,2,70,575,56;39-41:645,2,70,575,52
Suzuki|V-Strom 1000|ad|w|c|14000|23-26:996,2,97,615,49;28:996,2,97,615,48;30-32:1037,2,99,575,49;34:1037,2,99,575,49;35:1037,2,99,615,47
Suzuki|Boulevard S40|cr|a|b|6900|23-33:652,1,33,395,77,1;34-35:652,1,33,395,73,1
Suzuki|Boulevard C50|cr|w|s|9700|23-24:805,2,52,640,53;25-27:805,2,54,640,53;28-32:805,2,54,640,54;33-36:805,2,54,640,53;38-41:805,2,54,640,48
Suzuki|Boulevard M50|cr|w|s|10100|23-24:805,2,52,640,54;25-26:805,2,54,640,54;29-35:805,2,54,640,54
Suzuki|Boulevard M90|cr|w|s|14500|23:1462,2,68,770,44;25-26:1462,2,84,795,44;29-35:1462,2,84,795,44
Suzuki|Boulevard M109R|cr|w|s|16300|23-39:1783,2,127,905,39;40-41:1783,2,127,905,32
Suzuki|DR200SE|du|a|c|5000|23-26:199,1,20,285,94,1;29:199,1,20,285,97,1;33-35:199,1,20,285,94,1
Suzuki|DR650SE|du|a|c|7200|24-27:644,1,42,395,67,1;28-30:644,1,42,395,77,1;31:644,1,42,395,59,1;32-35:644,1,42,395,67,1
Suzuki|DR-Z400S|du|w|c|7600|23-27:398,1,39,330,75,1;28-30:398,1,39,330,74,1;31-34:398,1,39,330,77,1;35:398,1,39,330,73,1;36:398,1,39,330,75,1
Harley-Davidson|Street 500|cr|w|b|8900|31:494,2,36,575,71;32:494,2,36,575,65;33-37:494,2,36,530,65
Harley-Davidson|Street 750|cr|w|b|9600|31:749,2,59,575,48;32:749,2,58,575,51;33-35:749,2,58,530,51;36:749,2,58,575,51
Harley-Davidson|Iron 883|cr|a|b|11200|26-27:883,2,42,640,51;28:883,2,42,640,50;29:883,2,42,640,48;30-31:883,2,40,640,51;32:883,2,42,640,51;33-36:883,2,54,640,51;37-38:883,2,54,640,48
Harley-Davidson|SuperLow 883|cr|a|b|10900|23:883,2,58,640,51;24-27:883,2,42,640,51;28:883,2,42,640,50;29:883,2,42,640,48;30-31:883,2,40,640,51;32:883,2,42,640,51;33-35:883,2,54,640,51
Harley-Davidson|Sportster 1200 Custom|cr|a|b|14000|23-27:1200,2,58,640,44;28:1200,2,58,640,43;29:1200,2,58,640,44;30-32:1200,2,54,640,43;33-35:1200,2,67,640,44
Harley-Davidson|Forty-Eight|cr|a|b|14000|27:1200,2,58,640,44;28:1200,2,58,640,43;29:1200,2,58,640,44;30-32:1200,2,54,640,43;33-38:1200,2,67,640,44
Harley-Davidson|Nightster 1200|cr|a|b|13900|24-26:1200,2,58,640,45
Harley-Davidson|Nightster|cr|w|b|12500|38-39:975,2,90,530,43;40-42:975,2,91,530,43
Harley-Davidson|Sportster S|cr|w|b|16500|37:1252,2,121,530,42;38-39:1252,2,121,530,45;40:1252,2,121,530,44;41-42:1252,2,121,530,43
Harley-Davidson|Night Rod Special|cr|w|b|21500|23:1130,2,115,705,35;24-27:1247,2,126,705,35;28:1247,2,125,705,36;29-33:1247,2,125,705,35
Harley-Davidson|Super Glide Custom|cr|a|b|18800|23:1584,2,70,880,36;24:1584,2,70,840,36;25:1584,2,70,795,36;27-30:1688,2,76,905,36
Harley-Davidson|Street Bob|cr|a|b|17000|23:1584,2,70,880,36;24-25:1584,2,70,840,36;27:1745,2,67,905,36;28-31:1688,2,76,905,36;32-33:1802,2,80,795,39;34-36:1868,2,94,750,42
Harley-Davidson|Low Rider|cr|a|b|18500|30-31:1688,2,90,795,37;32:1802,2,89,905,38;33:1802,2,90,905,38;34-36:1868,2,94,750,42
Harley-Davidson|Fat Bob|cr|a|b|19500|27:1688,2,62,795,38;28:1688,2,62,795,37;30-31:1688,2,62,795,37;32:1802,2,89,905,38;33:1802,2,90,905,38;34-35:1868,2,95,730,42
Harley-Davidson|Fat Boy|cr|a|b|21500|23:1584,2,70,880,39;24-25:1584,2,70,840,39;27:1745,2,67,905,39;28:1688,2,76,905,36;30-31:1688,2,76,905,36;32-33:1802,2,80,795,39;34-35:1868,2,94,750,42;41-42:1923,2,103,750,42
Harley-Davidson|Softail Deluxe|cr|a|b|21500|23:1584,2,70,880,39;24:1584,2,70,840,39;25:1584,2,70,795,39;27:1745,2,67,905,39;28:1688,2,76,905,36;30-31:1688,2,76,905,36;32-33:1802,2,80,795,39;34-36:1868,2,94,750,42
Harley-Davidson|Heritage Classic|to|a|b|22500|23:1584,2,70,880,39;24:1584,2,70,840,39;25:1584,2,70,795,39;27:1745,2,67,905,39;28:1688,2,76,905,36;30-31:1688,2,76,905,36;32-33:1802,2,80,795,39;34-37:1868,2,94,750,42;41-42:1923,2,98,750,41
Harley-Davidson|Breakout|cr|a|b|22000|30-31:1688,2,76,905,36;32-33:1802,2,80,795,39;34-35:1868,2,94,750,42;39-40:1923,2,103,760,42;41-42:1923,2,103,750,42
Harley-Davidson|Road King|to|a|b|23000|23:1584,2,70,880,38;24:1688,2,70,905,38;25:1688,2,70,925,38;27-28:1688,2,76,905,38;29:1745,2,84,905,35;30-32:1802,2,89,905,38;33-36:1746,2,93,905,39;37-38:1868,2,97,880,39
Harley-Davidson|Street Glide|to|a|b|25500|23:1584,2,70,880,39;24:1688,2,70,905,39;25:1688,2,70,925,39;27:1688,2,76,905,39;28:1688,2,76,905,38;29:1745,2,84,905,35;30-32:1802,2,89,905,38;33-36:1746,2,93,905,39;37-38:1868,2,97,880,39;39:1868,2,95,880,40;40:1923,2,105,860,38;41-42:1923,2,105,880,39
Harley-Davidson|Road Glide|to|a|b|25500|23:1584,2,70,880,39;24:1688,2,70,905,39;25:1688,2,70,925,39;31-32:1802,2,89,905,38;33-36:1746,2,93,905,39;37-38:1868,2,97,880,39;39:1868,2,95,880,40;40:1923,2,105,860,38;41-42:1923,2,105,880,39
Harley-Davidson|Electra Glide Classic|to|a|b|26000|23:1584,2,70,880,37;24:1688,2,70,905,37;25:1688,2,70,925,37;28:1688,2,76,1190,38;29:1688,2,76,1190,35
Harley-Davidson|Electra Glide Ultra Classic|to|a|b|28500|30-32:1688,2,76,905,38;33-35:1746,2,93,905,39
Harley-Davidson|Pan America 1250|ad|w|c|18500|38-39:1252,2,150,615,41;40:1252,2,150,660,38
Indian|Scout Sixty|cr|w|b|11500|32-36:1000,2,77,640,47;37:1000,2,78,640,47;38:1000,2,78,650,47;39-40:1000,2,78,660,48
Indian|Scout|cr|w|b|14000|31-36:1133,2,100,640,48;37-38:1133,2,100,660,47;39-40:1133,2,100,660,48
Indian|Scout Bobber|cr|w|b|13500|34-36:1133,2,100,640,47;37-38:1133,2,100,660,47;39-40:1133,2,100,660,48;41-43:1250,2,111,660,44
Indian|FTR 1200|na|w|c|14000|36:1203,2,123,595,49;38:1203,2,120,595,49;39:1203,2,120,605,48;40:1203,2,120,615,48
Indian|Chief Classic|cr|a|b|23500|32-35:1811,2,92,990,38
Indian|Chief Dark Horse|cr|a|b|19500|32-36:1811,2,92,990,38;38-40:1890,2,88,840,38;41-42:1890,2,88,840,40
Indian|Chieftain|to|a|b|26500|32-36:1811,2,92,990,38;37-40:1890,2,92,990,49;41:1890,2,92,990,41
Indian|Springfield|to|a|b|24500|32-36:1811,2,92,990,38;37-40:1890,2,92,990,49;41:1890,2,92,990,41;42:1890,2,92,990,39
Indian|Roadmaster|to|a|b|32000|32-36:1811,2,92,990,38;37-40:1890,2,92,990,49;41:1890,2,92,990,41;42:1890,2,92,990,39
Victory|Vegas|cr|a|b|18500|23:1634,2,83,795,33;24:1682,2,87,865,33;25:1731,2,92,795,33;26:1731,2,92,875,33;27-28:1731,2,92,815,33;29:1731,2,90,905,35;32:1731,2,92,925,34;33:1731,2,92,860,34
Victory|Hammer|cr|a|b|21500|23:1634,2,83,795,33;24:1682,2,87,865,33;25:1731,2,92,795,33;26:1731,2,92,875,33;27-28:1731,2,92,815,33;29:1731,2,90,905,35;32:1731,2,92,925,34;33:1731,2,92,860,34
Victory|Kingpin|cr|a|b|20500|23:1634,2,83,795,33;24:1682,2,87,865,33;25:1731,2,92,795,33;26:1731,2,92,875,33;27-28:1731,2,92,815,33
Victory|Cross Country|to|a|b|24000|26:1731,2,92,935,33;27:1731,2,92,875,33;28:1731,2,92,850,33;29:1731,2,90,905,35;30:1731,2,92,880,31;31:1731,2,90,905,31;32-33:1731,2,92,925,32
Victory|High-Ball|cr|a|b|17000|29:1731,2,90,905,35;30:1731,2,92,880,31;31:1731,2,92,860,31;32:1731,2,92,925,34;33:1731,2,92,860,34
Triumph|Speed 400|na|w|c|5200|40:398,1,39,420,58;41-43:398,1,39,420,56
Triumph|Street Twin|na|w|c|9500|32-33:900,2,54,485,64;34:900,2,54,495,64;35:900,2,54,485,64;36-37:900,2,62,485,59;38-39:900,2,64,485,58
Triumph|Bonneville T100|na|a|c|11000|23:865,2,68,550,61,1;24:865,2,68,550,61;25-27:865,2,67,550,61;28-32:865,2,67,550,45;33:900,2,54,485,64;34-36:900,2,54,495,64;38-40:900,2,64,530,58;42-43:900,2,64,530,61
Triumph|Bonneville T120|na|w|c|13000|32-33:1200,2,96,485,47;34-36:1200,2,96,550,48;38-41:1200,2,79,550,53;42-43:1200,2,79,550,51
Triumph|Bonneville Bobber|cr|w|c|14000|33-34:1200,2,76,550,59;35-36:1200,2,76,595,50;38-41:1200,2,78,615,47;42-43:1200,2,77,615,52
Triumph|Thruxton|na|a|c|12000|23:865,2,68,550,45,1;24:865,2,68,550,45;25-32:865,2,67,550,45
Triumph|Scrambler|na|a|c|12000|23:865,2,68,550,45,1;24:865,2,68,550,45;25-33:865,2,67,550,45
Triumph|Street Triple R|na|w|c|10600|25:675,3,113,420,40;26-28:675,3,124,420,40;29:675,3,125,420,40;30-33:675,3,126,420,40;34-35:765,3,121,440,47;36-39:765,3,119,440,38;40-42:765,3,128,440,39
Triumph|Speed Triple|na|w|c|15500|23:1050,3,124,550,37;24-26:1050,3,125,550,37;27:1050,3,127,520,37;28-31:1050,3,128,485,37
Triumph|Daytona 675|sp|w|c|14500|23:675,3,121,420,40;24:675,3,113,420,40;25:675,3,121,420,40;26-28:675,3,124,420,40;29:675,3,125,420,40;30-32:675,3,126,420,40
Triumph|Tiger 800|ad|w|c|13500|27-31:800,3,94,485,36
Triumph|Tiger 900 GT|ad|w|c|14900|36-39:887,3,94,505,41;40:887,3,100,520,43;41:887,3,106,530,46
Triumph|Rocket III|cr|w|s|21000|23-25:2294,3,139,750,29;26:2294,3,122,815,29;27-31:2294,3,105,880,29;32:2294,3,125,760,29;33:2294,3,125,850,29;34:2294,3,145,880,29
Triumph|America|cr|a|c|11200|23:865,2,68,550,45,1;24:865,2,68,550,45;25-32:865,2,67,550,45
Ducati|Scrambler Icon|na|a|c|10900|31-36:803,2,72,440,41;37-39:803,2,72,465,41;40-43:803,2,72,440,46
Ducati|Monster 696|na|a|c|12000|25-30:696,2,73,395,49
Ducati|Monster 821|na|w|c|13500|31-33:821,2,106,465,42;34:821,2,107,475,38;35-37:821,2,107,485,36
Ducati|Monster 937|na|w|c|12900|37-42:937,2,110,440,50
Ducati|Panigale V2|sp|w|c|18500|36-40:955,2,153,465,35;41:922,2,136,440,38;42-43:890,2,119,420,35
Ducati|959 Panigale|sp|w|c|18500|32-36:955,2,149,440,35
Ducati|Panigale V4|sp|w|c|25500|34-38:1103,4,212,440,29;39:1103,4,212,440,30;40:1103,4,208,465,39;41:1103,4,207,450,39;42:1103,4,207,440,29
Ducati|Multistrada 1200|ad|w|c|21500|26:1198,2,146,505,38;27-28:1198,2,146,505,32;29-30:1198,2,146,540,35;31:1198,2,146,550,35;32-35:1198,2,150,595,38
Ducati|Diavel|cr|w|c|22000|27-28:1198,2,152,550,34;29-30:1198,2,152,550,30;31-35:1198,2,153,550,34
Ducati|Hypermotard 950|na|w|c|15000|35-41:937,2,113,465,41
BMW|G 310 R|na|w|c|5000|33-36:313,1,34,395,65;37-41:313,1,34,395,63
BMW|F 800 GS|ad|w|c|13500|24-28:798,2,84,465,47;29:798,2,84,465,53;30-32:798,2,84,505,53;33-34:798,2,82,575,49;40-43:895,2,103,615,47
BMW|S 1000 RR|sp|w|c|18800|26-28:999,4,190,440,33;29:999,4,190,440,30;30-31:999,4,174,505,30;33-35:999,4,196,575,32;36:999,4,202,505,33;37-38:999,4,202,505,34;39-43:999,4,202,550,34
BMW|R nineT|na|a|s|16000|30-32:1170,2,109,660,43;33-36:1170,2,109,575,38;37-39:1170,2,107,485,47
BMW|R 1200 GS|ad|a|s|19500|23-27:1170,2,109,660,41;29:1170,2,109,660,43;30:1170,2,123,660,41;31:1170,2,116,660,42;32:1170,2,123,660,41;33-34:1170,2,123,685,40
BMW|R 1250 GS|ad|w|s|19000|35-39:1254,2,134,685,43
BMW|R 1200 RT|to|a|s|22000|23-28:1170,2,109,660,41;29:1170,2,109,660,43;30-31:1170,2,116,660,42;32:1170,2,123,660,41;33-34:1170,2,123,685,40
BMW|K 1600 GTL|to|w|s|28000|28-32:1649,6,158,815,36;34-37:1649,6,158,860,35;38-43:1649,6,158,905,38
BMW|R 18|cr|a|s|16500|37:1802,2,90,860,43;38-41:1802,2,90,1015,40;43:1802,2,90,1015,40
KTM|390 Duke|na|w|c|5900|31-32:373,1,43,375,58;33-36:373,1,43,375,55;37-38:373,1,43,395,61;39:373,1,43,395,57;40:399,1,44,395,57;41-42:399,1,44,395,58
KTM|RC 390|sp|w|c|5900|31-32:373,1,43,375,58;33-37:373,1,43,375,55;38:373,1,43,395,61;39-40:373,1,43,395,57
KTM|690 Duke|na|w|c|10500|24-26:654,1,63,375,62;29-31:690,1,67,355,62;32-34:693,1,72,375,61
KTM|790 Adventure|ad|w|c|11000|35-36:799,2,94,485,47;40:799,2,94,505,46;41-43:799,2,94,505,47
KTM|1290 Super Duke R|na|w|c|19500|30:1301,2,170,465,36;31-32:1301,2,164,505,36;33-35:1301,2,174,505,34;36-37:1301,2,177,505,33;38-39:1301,2,177,505,32
KTM|350 EXC-F|du|w|c|12500|28-32:350,1,46,285,71;33-35:350,1,39,245,54;36-39:350,1,38,285,55;40-43:350,1,38,285,47
Royal Enfield|Classic 350|na|a|c|4700|37:349,1,20,465,73;38:349,1,20,465,74;39-43:349,1,20,465,77
Royal Enfield|Meteor 350|cr|a|c|4800|37-38:349,1,20,465,73;39-43:349,1,20,465,77
Royal Enfield|Bullet Classic 500|na|a|c|7000|25-26:500,1,27,375,74;27-37:499,1,27,440,74
Royal Enfield|Himalayan|ad|a|c|5600|34-37:411,1,24,420,65;38:411,1,24,420,74;39:411,1,24,450,74;40:411,1,24,485,69;41:452,1,24,485,69;42-43:452,1,24,465,69
Royal Enfield|INT650|na|a|c|6200|35-37:648,2,47,465,43;38-39:648,2,47,475,53;40:648,2,47,505,48;41-42:648,2,47,505,52;43:648,2,47,540,48
Vespa|LX 50|sc|a|v|4300|22-26:49,1,4,245,104,1;27:49,1,5,200,104,1;28:49,1,5,200,117,1;29-33:49,1,5,245,104,1
Vespa|LX 150|sc|a|v|5900|24-26:150,1,12,265,75,1;27:150,1,12,265,75;28:150,1,12,265,80;29-30:150,1,12,265,75;32:150,1,12,265,75
Vespa|Primavera 150|sc|a|v|5800|31-32:155,1,13,285,97;33-36:155,1,13,285,90;37-39:155,1,13,285,91;42-43:155,1,12,285,88
Vespa|GTS 300|sc|w|v|8400|26-27:278,1,21,355,72;28:278,1,21,355,53;29-30:278,1,21,355,71;31-33:278,1,21,355,72;39-41:278,1,23,355,72
Aprilia|RSV4|sp|w|c|19500|26-27:999,4,177,440,31;28:999,4,177,440,28;32:999,4,198,440,32;33-36:999,4,198,485,31;37-41:1099,4,213,485,35;42-43:1099,4,216,485,31
Aprilia|RS 660|sp|w|c|11800|37:659,2,99,420,52;38-39:659,2,99,440,50;40:659,2,99,430,49;41:659,2,99,440,50;42-43:659,2,104,420,50
Moto Guzzi|V7|na|a|s|9500|26-27:744,2,48,440,48;28:744,2,48,440,49;29:744,2,49,440,46;30-31:744,2,47,440,51;33-36:744,2,51,485,48;37-38:853,2,64,530,53;39-40:853,2,65,530,48;41:853,2,64,530,53;42-43:853,2,66,550,45
KYMCO|Agility 50|sc|a|v|2100|22-27:49,1,3,200,83,1;28:49,1,3,200,94,1;29:49,1,3,200,72,1;30-32:49,1,3,200,83,1;33-42:49,1,3,220,99,1
KYMCO|Agility 125|sc|a|v|2600|33-39:125,1,9,245,76,1
KYMCO|Super 8 150|sc|a|v|2800|25-27:150,1,10,245,76,1;28:150,1,10,245,78,1;29:150,1,10,245,59,1;30-32:150,1,10,230,59,1;33:151,1,10,220,76,1;34-39:151,1,10,230,76,1
KYMCO|People 150|sc|a|v|3500|23-27:150,1,10,245,80,1;28:150,1,10,245,78,1;37-43:150,1,14,310,80
Genuine|Buddy 50|sc|a|v|2700|24-26:49,1,3,175,84,1;28:49,1,3,200,85,1;29-31:49,1,3,200,83,1;32-42:49,1,3,200,84,1;43:49,1,3,200,88,1
Genuine|Buddy 125|sc|a|v|3300|28-30:125,1,10,220,98,1;31-42:125,1,10,220,94,1
CFMOTO|300NK|na|w|c|4200|38-43:292,1,27,375,67
CFMOTO|450NK|na|w|c|5400|39-42:450,2,50,385,51;43:450,2,51,385,48
CFMOTO|650NK|na|w|c|7000|28-29:649,2,60,465,34;30:649,2,60,485,44;31-32:649,2,60,485,45;38-40:649,2,60,505,42
Buell|Blast|na|a|b|6900|22-26:492,1,34,395,60,1
Buell|Lightning XB12S|na|a|b|15500|22-23:1203,2,92,505,45;24-26:1203,2,97,505,45
Buell|Ulysses XB12X|ad|a|b|16500|22-23:1203,2,92,505,45;24-26:1203,2,97,505,45
Honda|Elite 80|sc|a|v|3000|1-21:80,1,7,180,80,1|e
Honda|Rebel 250|cr|a|c|5000|1-3:234,2,17,330,66,1|e
Honda|Rebel 250|cr|a|c|5000|12-21:234,2,17,330,66,1|e
Honda|Nighthawk 250|na|a|c|5300|7-21:234,2,20,315,60,1|e
Honda|Nighthawk 750|na|a|c|9500|7-19:747,4,68,500,45,1|e
Honda|Shadow VLX 600|cr|w|c|8300|4-21:583,2,38,470,50,1|e
Honda|Shadow ACE 750|cr|w|c|9600|13-19:745,2,42,530,46,1|e
Honda|Magna 750|cr|w|c|11500|10-19:748,4,80,545,42,1|e
Honda|CBR600F2|sp|w|c|11500|7-10:599,4,98,450,44,1|e
Honda|CBR600F3|sp|w|c|11800|11-14:599,4,100,455,44,1|e
Honda|CBR600F4i|sp|w|c|12000|17-21:599,4,105,435,44,1|e
Honda|CBR900RR|sp|w|c|15500|9-15:893,4,122,455,40,1|e
Honda|VFR800 Interceptor|sp|w|c|14500|14-21:782,4,106,520,42,1|e
Honda|ST1100|to|w|s|18500|6-18:1084,4,100,700,43,1|e
Honda|Gold Wing GL1200|to|w|s|21000|0-3:1182,4,94,760,38,1|e
Honda|Gold Wing GL1500|to|w|s|24500|4-16:1520,6,100,875,36,1|e
Honda|Gold Wing|to|w|s|25600|17-21:1832,6,118,870,37,0|e
Honda|XR650L|du|a|c|7000|9-21:644,1,40,350,48,1|e
Yamaha|Virago 250|cr|a|c|5300|4-21:249,2,21,325,65,1|e
Yamaha|Virago 535|cr|a|s|8200|3-16:535,2,44,420,50,1|e
Yamaha|Virago 1100|cr|a|s|11500|2-15:1063,2,62,510,42,1|e
Yamaha|V Star 650|cr|a|s|8500|14-21:649,2,40,510,49,1|e
Yamaha|V Star 1100|cr|a|s|11200|15-21:1063,2,62,600,42,1|e
Yamaha|VMAX 1200|cr|w|s|16500|1-21:1198,4,140,620,35,1|e
Yamaha|FZR600|sp|w|c|11200|5-15:599,4,90,455,44,1|e
Yamaha|YZF600R|sp|w|c|11300|11-21:599,4,98,475,43,1|e
Yamaha|YZF-R6|sp|w|c|12600|15-21:599,4,108,415,42,1|e
Yamaha|YZF-R1|sp|w|c|16800|14-21:998,4,145,440,38,1|e
Yamaha|TW200|du|a|c|4900|3-21:196,1,16,280,70,1|e
Kawasaki|Ninja 250R|sp|w|c|5600|2-21:249,2,36,335,58,1|e
Kawasaki|Ninja 500R|sp|w|c|7600|3-21:498,2,60,435,52,1|e
Kawasaki|Ninja 600R|sp|w|c|10800|1-13:592,4,84,475,45,1|e
Kawasaki|Ninja 900|sp|w|c|14500|0-2:908,4,113,565,41,1|e
Kawasaki|Ninja ZX-6R|sp|w|c|11800|11-21:599,4,108,435,42,1|e
Kawasaki|Ninja ZX-7R|sp|w|c|14200|12-19:748,4,120,515,39,1|e
Kawasaki|Concours 1000|to|w|s|13500|2-21:997,4,108,675,42,1|e
Kawasaki|Vulcan 500|cr|w|c|7600|6-21:498,2,46,465,52,1|e
Kawasaki|Vulcan 750|cr|w|s|9200|1-21:749,2,62,525,45,1|e
Kawasaki|Vulcan 1500|cr|w|s|14000|3-21:1470,2,66,680,38,1|e
Kawasaki|KLR650|ad|w|c|7200|3-21:651,1,42,385,50,1|e
Suzuki|Savage 650|cr|a|b|6700|2-20:652,1,31,380,58,1|e
Suzuki|Intruder 800|cr|w|s|9500|8-20:805,2,50,470,46,1|e
Suzuki|Intruder 1400|cr|a|s|13000|3-20:1360,2,70,560,40,1|e
Suzuki|Katana 600|sp|a|c|10300|4-21:599,4,82,485,45,1|e
Suzuki|Katana 750|sp|a|c|11300|5-21:748,4,90,505,42,1|e
Suzuki|Bandit 600|na|a|c|9300|12-19:599,4,78,475,45,1|e
Suzuki|Bandit 1200|na|a|c|11500|13-21:1157,4,98,525,40,1|e
Suzuki|GS500|na|a|c|7000|5-18:487,2,50,410,55,1|e
Suzuki|GSX-R750|sp|w|c|13000|2-21:749,4,118,470,40,1|e
Suzuki|GSX-R600|sp|w|c|12000|13-21:599,4,104,420,43,1|e
Suzuki|Hayabusa|sp|w|c|18500|15-21:1299,4,160,550,38,1|e
Suzuki|SV650|na|w|c|8800|15-21:645,2,70,420,48,1|e
Suzuki|DR650SE|du|a|c|7200|12-21:644,1,43,365,52,1|e
Harley-Davidson|Sportster 883|cr|a|b|10500|2-21:883,2,50,525,48,1|e
Harley-Davidson|Sportster 1200|cr|a|b|13500|4-21:1200,2,62,530,46,1|e
Harley-Davidson|Super Glide|cr|a|b|18500|0-21:1340,2,62,620,42,1|e
Harley-Davidson|Softail Custom|cr|a|b|20500|2-15:1340,2,60,640,42,1|e
Harley-Davidson|Fat Boy|cr|a|b|21500|6-21:1340,2,62,680,42,1|e
Harley-Davidson|Heritage Softail Classic|to|a|b|22500|3-21:1340,2,62,710,41,1|e
Harley-Davidson|Road King|to|a|b|23000|10-21:1340,2,63,735,40,1|e
Harley-Davidson|Electra Glide Classic|to|a|b|25500|0-21:1340,2,62,770,39,1|e
Triumph|Bonneville|na|a|c|11000|17-21:790,2,61,495,46,1|e
Triumph|Speed Triple|na|w|c|15000|13-20:955,3,108,465,38,1|e
Ducati|Monster 750|na|a|c|11500|12-18:748,2,62,410,42,1|e
Ducati|916|sp|w|c|24000|10-14:916,2,109,455,36,1|e
BMW|R 1150 GS|ad|a|s|19500|15-20:1130,2,85,550,42,1|e
BMW|K 75|na|w|s|13500|1-11:740,3,75,505,44,1|e
Buell|Blast|na|a|b|6900|16-21:492,1,34,400,60,1|e
`.trim().split('\n');
const DAY=864e5,H=36e5,lim=(x,a,b)=>Math.max(a,Math.min(b,x));
const TYPE={sp:'sport bike',na:'standard',cr:'cruiser',to:'touring bike',ad:'adventure bike',du:'dual sport',sc:'scooter'};
/* one entry for each model year, oldest first */
const LIST=[];for(const r of ROWS){const p=r.split('|');for(const q of p[6].split(';')){const[a,b]=q.split(':'),y=a.split('-').map(Number);for(let i=y[0];i<=(y[1]==null?y[0]:y[1]);i++)LIST.push([1984+i,p,b])}}
LIST.sort((a,b)=>a[0]-b[0]);
const AUTO=/DCT|Burgman/;
function mk(e){const[y,p,b]=e,v=b.split(',').map(Number),lb=v[3]>800?Math.round((800+(v[3]-800)*.3)/5)*5:v[3];return{bike:1,y,make:p[0],model:p[1],cyl:v[1],L:+(v[0]/1000).toFixed(2),cc:v[0],hp:v[2],lb,mpg:v[4],ty:p[2],co:p[3],fd:p[4],new:+p[5],carb:v[5]?1:0,est:p[7]?1:0,trans:p[2]==='sc'||AUTO.test(p[1])?'A':'M',drive:'R',fuel:p[2]==='sp'&&v[0]>550||p[0]==='Ducati'?'P':'G',flags:'',cls:'Motorcycle'}}
/* how often you see one for sale */
const W={'Harley-Davidson':1.5,Honda:1.3,Yamaha:1.1,Kawasaki:1.1,Suzuki:1,Triumph:.4,BMW:.3,Ducati:.3,KTM:.3,Indian:.35,Victory:.3,'Royal Enfield':.25,Vespa:.4,KYMCO:.4,Genuine:.35,CFMOTO:.25,Buell:.25};
function random(){const y1=HARD()?YEAR():NOWY(),n=LIST.filter(e=>e[0]<=y1);if(!n.length)return null;for(let i=0;i<300;i++){const e=n[Math.floor(Math.random()*n.length)],a=y1-e[0];if(Math.random()<(W[e[1][0]]||.2)/1.5*(a<4?.45:a<=20?1:a<=30?.45:.2))return mk(e)}return mk(n[n.length-1])}
const line=s=>num(s.cc)+' cc '+(s.cyl===1?'single':s.cyl===2?'twin':s.cyl===3?'triple':s.cyl+'-cyl')+' · '+TYPE[s.ty]+' · '+(s.trans==='M'?'manual':'automatic')+' · '+{c:'chain drive',b:'belt drive',s:'shaft drive',v:'scooter belt drive'}[s.fd]+' · '+(s.co==='w'?'water-cooled':'air-cooled')+' · '+s.mpg+' mpg';
/* ---------- numbers ---------- */
const z60=s=>{const r=(s.lb+180)/Math.max(3,s.hp);return lim(.92*Math.pow(r,.74),2.6,30)};
const grip=s=>({sp:.48,na:.43,cr:.33,to:.34,ad:.4,du:.38,sc:.34})[s.ty];
const tank=s=>s.ty==='sc'?s.cc<100?1.5:s.cc<200?2.1:3.5:s.cc<150?1.5:s.cc<300?s.ty==='du'?2.2:3.3:{sp:4.6,na:4,cr:4.4,to:5.8,ad:5.4,du:3}[s.ty];
/* flat out on level ground */
const top=s=>Math.round(23.5*Math.pow(s.hp,.43)*(s.ty==='sp'?1.06:s.ty==='to'?.95:1));
const red=s=>({sp:s.cyl>=4?14500:s.cyl===3?13000:10500,na:s.cyl>=4?11500:s.cc<130?9000:9000,cr:s.cc<300?8500:s.co==='w'?7500:5500,to:s.cyl>=4?8000:5500,ad:9000,du:8500,sc:8500})[s.ty];
/* ---------- riding ---------- */
const mc=()=>S.mc||(S.mc={e:0,t1:0,t2:0,b:0});
/* most states let you ride a 50 cc scooter with a normal license */
const small=s=>s.cc<=50,can=s=>small(s)||!!mc().e;
const skill=()=>1-Math.exp(-mc().b/2500);
const WORD=[[.08,'brand new'],[.3,'learning'],[.55,'okay'],[.8,'good'],[2,'smooth']],word=()=>WORD.find(w=>skill()<w[0])[1];
const slick=()=>{const w=realWx(),x=WX[weather()];return x.g<.6||(w&&w.temp<=32&&x.g<1)};
/* riders crash far more often for every mile than drivers do, and a new rider most of all. Wet roads are worse on two wheels */
const risk=()=>{const g=WX[weather()].g,k=1-skill();return(2.2+2.6*k*k)*(g<1?1.35:1)*(slick()?4:1)*(headed()&&on1('mjack')?1:1.03)};
/* would a sensible person take the bike right now */
const sane=c=>{const w=realWx(),x=WX[weather()];return can(c.spec)&&x.g>=.85&&!(w&&w.temp<40)&&headed()};
const GEAR={xhelm:['Motocross helmet and goggles',185,0,'Light, open at the front, with a peak against mud and sun. Made for dirt bikes, four-wheelers and sleds.'],bhelm:['Bicycle helmet',45,0,'Foam that breaks so your head does not. About two in three bad head injuries on a bicycle would not happen with one.'],mpant:['Riding pants with knee armor',150,0,'Your knees and hips land first. Jeans last less than a second on asphalt.'],mhelm:['Motorcycle helmet, DOT certified',160,0,'Riders without one are about three times as likely to die of a head injury in a crash. Most states require it at your age.'],mjack:['Riding jacket with armor',190,0,'Asphalt goes through a T-shirt in about a second.'],mglov:['Riding gloves',45,0,'Everybody puts their hands out when they fall.'],mboot:['Riding boots',130,0,'They cover the ankle, which is what gets caught under the bike.'],mchain:['Chain brush and rear stand',55,0,'Lifts the back wheel so you can clean the whole chain.']};
const has=k=>!!(S.tools||{})[k],on1=k=>has(k)&&!(S.rg&&S.rg.off&&S.rg.off[k]),headed=()=>on1('mhelm')||on1('xhelm'),gearN=()=>(headed()?1:0)+['mjack','mpant','mglov','mboot'].filter(on1).length*.8;
const coming=k=>(S.ord||[]).find(o=>o.items.some(i=>i.id===k));
function buy(k){const g=GEAR[k];if(!g||has(k)||coming(k))return;if(!pay(dol(g[1],5),g[0]))return;(S.ord=S.ord||[]).push({id:S.nextId++,car:0,items:[{k:'tool',id:k,car:0,pr:dol(g[1],5),q:1,lend:0}],mode:'ship',at:Math.round(NOW()+(2+Math.random()*2)*DAY),store:{n:'the gear shop'}});log('You ordered: '+g[0].toLowerCase()+'.');save();render()}
/* the weekend course: a classroom, a parking lot, small bikes and cones. Passing it takes the place of the state riding test */
const fee=()=>dol(325,5);
const nextSat=t=>{const d=new Date(t);d.setHours(8,0,0,0);d.setDate(d.getDate()+(6-d.getDay()+7)%7);if(d.getTime()<t+2*H)d.setDate(d.getDate()+7);return d.getTime()};
function book(){const m=mc();if(m.e||m.t1||m.t2)return;if(!(m.free||pay(fee(),'Motorcycle rider course')))return;m.free=0;m.t1=nextSat(NOW());const me=LIFE&&LIFE.me();if(me&&me.cal){const d=new Date(m.t1);d.setHours(0,0,0,0);me.cal.push({id:S.nextId++,k:'off',t:d.getTime(),n:2})}log('You signed up for the motorcycle rider course on '+fmtD(m.t1)+'. It takes Saturday and Sunday, 8 AM to 5 PM. Keep the weekend free.');save();render()}
function tick(now){if(!S.mc)return;const m=S.mc;if(m.t1&&now>=m.t1){if(now<m.t1+3*H&&!S.trip&&!S.shift&&!S.race&&!S.away){const d=new Date(m.t1);d.setDate(d.getDate()+1);d.setHours(17,0,0,0);m.t2=d.getTime();m.t1=0;goAway('the motorcycle rider course',m.t2);log('You are at the rider course for the weekend. The bikes are theirs.');save()}else if(now>=m.t1+3*H){m.t1=0;{m.free=1;log('You missed the rider course. You can book another weekend without paying again.')}save()}}
  if(m.t2&&now>=m.t2){m.t2=0;m.b+=20;if(Math.random()<.92){m.e=1;log('You passed the rider course. Your license now has a motorcycle endorsement. You know how to start, shift, turn and stop. Everything else you learn on the road.');toast('You can ride motorcycles now.')}else{m.free=1;log('You did not pass the riding part of the course. You dropped the bike in the slow U-turn. You can take it again without paying.')}save();render()}}
function drove(c,mi){if(!c.spec.bike||!(mi>0))return;const m=mc(),a=word(),w=realWx(),x=WX[weather()];m.b+=mi;if(word()!==a)log('Your riding is now '+word()+'.');const me=LIFE&&LIFE.me();if(!me)return;const t=w?w.temp:65,bad=x.g<1&&x.k!=='wet',cold=t<45;let d=Math.min(6,1+mi/6);if(bad||cold)d=-Math.min(8,1+mi/(has('mjack')?8:3));else if(t>95)d*=.3;me.mood=lim(me.mood+d,5,100);if((bad||cold)&&mi>4)log('You rode '+(cold?'at '+Math.round(t)+'°F':'in the rain')+'. '+(has('mjack')?'The jacket helped.':'You were soaked and shaking by the end.'))}
/* what happens to the rider. s: 0 fender bender, 1 not rideable, 2 wrecked. [chance, what, days, hospital bill] */
const hurt=s=>{const g=gearN(),h=headed(),k=h?1:1.9;return[[.5-.07*g,g>=3?'some bruises':'road rash on your arms and legs',g>=3?3:8,g>=3?700:2600],[.88-.04*g,h?'a broken collarbone':'a broken collarbone and a concussion',35,11500*k],[.97,h?'a broken leg':'a broken leg and a serious head injury',h?70:110,34000*k]][s]};
const HOW={
 b_left:[30,0,0,'A car coming the other way turned left right in front of you.','This is the most common way a car and a motorcycle meet. They look, and they do not see you. Slow down at every intersection and cover the brake.',.1],
 b_out:[16,0,0,'A car pulled out of a side street in front of you.','Watch the front wheel of the car, not the driver\'s eyes. A driver can look right at a motorcycle and not see it.',.05],
 b_curve:[18,1,1,'You went into a curve too fast, ran wide and went down.','Slow, look, press, roll. Do your braking before the turn, and look where you want to go. Most riders who run wide had more lean left.'],
 b_grit:[10,1,1,'Your front wheel slid on gravel in a turn and you went down.','Gravel, leaves, wet paint and steel plates have almost no grip. Cross them upright, with no brake and no throttle.'],
 b_grab:[10,1,1,'You grabbed the front brake in a panic. The wheel locked and you went down.','The front brake does most of the stopping, but you have to squeeze it, not grab it. Practice hard stops in an empty lot.']};
/* ---------- faults ---------- */
const B=s=>!!s.bike,gearbox=s=>s.trans==='M',wc=s=>s.co==='w',ch=s=>s.fd==='c',F={
 mstat:{n:'Failed stator or regulator',t:'charge',p:6,w:4,$:260,h:2.5,k:3,by:'volt',start:'The headlight dims at idle.',read:'12.5 volts at rest, and it stays at 12.4 with the engine at 4,000 rpm. A healthy bike shows about 14.',why:'A motorcycle has no belt-driven alternator. Coils inside the engine make the power, and a small finned box called the regulator turns it into what the battery needs. Heat kills both.',how:['Charge the battery and test it first, so you do not chase the wrong part.','Unplug the stator and measure between its wires. All pairs should read the same.','Check each wire to ground. There should be no connection at all.','Replace the bad half and clean every plug in that circuit.'],rd:'The battery light came on and the bike died a few miles later.'},
 mswit:{n:'Bad kickstand switch',t:'nostart',p:2,w:5,$:35,h:.5,k:1,by:'volt',dead:1,road:1,start:'Nothing happens when you press the button, or it dies when you put it in gear.',read:'The switch on the kickstand never closes, so the bike thinks the stand is still down.',why:'The bike will not run in gear with the stand down, so you cannot ride off with it out. When that switch gets dirty, a perfect bike acts dead. Check it before you buy anything expensive.',how:['Check the red kill switch first. Everybody forgets it once.','Work the kickstand up and down a few times.','Spray the switch clean and try again.','Replace it if it still does not click.'],rd:'It died when you put it in gear. The kickstand switch had quit.'},
 mpump:{n:'Dead fuel pump',t:'nostart',p:6,w:2.5,$:230,h:1.5,k:3,by:'fuel',dead:1,when:s=>!s.carb,start:'It cranks, but it never catches. You do not hear the pump hum.',read:'No fuel pressure at all with the key on.',why:'On a fuel-injected bike the pump sits inside the gas tank. Old gas and running it dry are what kill it.',how:['Listen for a two-second hum when you turn the key.','Drain the tank and lift it off.','Take out the pump plate and swap the pump and filter.','Use a new seal and check for leaks before you ride.'],rd:'The engine cut out like someone had turned the key off.'},
 mcarb:{n:'Clogged carburetors',t:'lean',p:7,w:11,$:70,h:3.5,k:3,by:'drive',when:s=>!!s.carb,start:'It only starts with the choke on, and it will not idle.',drive:'It bogs when you open the throttle.',why:'Gas goes stale in a few months and leaves varnish in holes thinner than a hair. A bike that sat over the winter with gas in it almost always has this. It is the top reason cheap bikes "ran when parked".',how:['Drain the old gas from the tank and the bowls.','Take the carburetors off as one piece.','Clean every jet until you can see light through it.','Put them back with new bowl gaskets and set the idle.']},
 mtank:{n:'Rust inside the gas tank',t:'lean',p:4,w:4,$:60,h:3,k:2,by:'look',look:'You shine a light into the gas tank and see brown flakes.',drive:'It sputters now and then, as if it runs out of gas.',why:'A half-empty tank that sits collects water. The rust breaks loose and clogs whatever is next in line.',how:['Drain it and shake a handful of bolts around inside.','Fill it with rust remover overnight.','Rinse, dry it at once and put gas in the same day.','Fit a new fuel filter.']},
 mvalv:{n:'Valves out of adjustment',t:'misfire',p:6,w:5,$:60,h:4,k:4,by:'comp',start:'It is hard to start when it is hot.',drive:'It has lost power, and the top of the engine ticks.',read:'Compression is low on one cylinder. The gap at an exhaust valve is almost gone.',why:'Motorcycle engines spin fast and wear their valves into the head. The gap closes up a little at a time. At zero, the valve burns.',how:['Work on a stone cold engine.','Turn the engine by hand until the marks line up.','Slide a feeler gauge into each gap and write every number down.','Change the shims or turn the adjusters, then measure again.']},
 mleak:{n:'Leaking engine gasket',t:'oil',p:4,w:6,$:45,h:2.5,k:2,by:'look',look:'There is oil and road dirt caked on the side of the engine.',why:'Oil on a motorcycle can end up on the back tire. Even a small leak deserves a look.',how:['Clean the engine and ride it for ten minutes.','Look for the highest wet spot.','Drain the oil, take off that cover and clean both faces.','New gasket, and tighten the bolts in a cross pattern.']},
 mradi:{n:'Leaking radiator',t:'hot',p:7,w:4,$:210,h:1.5,k:2,by:'cool',when:wc,look:'The radiator fins are bent, with a green crust around them.',drive:'The temperature climbs when you stop at a light.',read:'It drops from 15 psi to 9 in two minutes, with coolant on the lower fins.',why:'The radiator sits right behind the front wheel, so it takes every stone. A guard costs less than a radiator.',how:['Let it cool all the way.','Drain the coolant and unplug the fan.','Two or three bolts hold it. Swap it and refill.','Run it with the cap off to get the air out.'],rd:'The temperature light came on. You stopped and saw coolant running down the front wheel.'},
 mclut:{n:'Worn out clutch',t:'drive',p:7,w:5,$:140,h:3,k:3,by:'drive',when:gearbox,drive:'The engine revs up in high gear, but the bike does not go faster.',why:'The clutch is a stack of thin plates in oil. Car oil that says energy conserving can make them slip. Use motorcycle oil.',how:['Check the free play at the lever first. Too little makes a good clutch slip.','Drain the oil and take off the clutch cover.','Soak the new plates in oil overnight.','Swap the plates and springs in the same order.']},
 mchn:{n:'Worn chain and sprockets',t:'drive',p:5,w:11,$:165,h:1.8,k:2,by:'look',when:ch,look:'The chain sags, and the teeth on the back sprocket are hooked like shark fins.',drive:'It jerks when you roll on and off the throttle.',why:'A dry chain wears out in a few thousand miles. A clean, oiled one can go 20,000. Always change the chain and both sprockets together.',how:['Loosen the front sprocket nut while the old chain is still on.','Cut the old chain and pull it out.','Fit both sprockets, then the new chain.','Set the slack to the number on the swingarm sticker, about an inch and a quarter.']},
 msnap:{n:'Broken chain',t:'drive',p:9,w:1,$:320,h:4,k:3,by:'look',when:ch,dead:1,look:'The chain is gone, and the engine case is cracked where it hit.',start:'The engine runs, but the bike does not move.',why:'A chain that breaks at speed can lock the back wheel or punch a hole in the engine. It gives plenty of warning first: slack, rust and kinks.',how:['Check the engine case for cracks before anything else.','Fit a new chain and both sprockets.','Clean and oil it every 500 miles from now on.'],rd:'The chain snapped with a bang. You coasted to the shoulder.'},
 mcvt:{n:'Worn drive belt and rollers',t:'drive',p:5,w:10,$:95,h:1.5,k:2,by:'drive',when:s=>s.fd==='v',drive:'It revs up but pulls away slowly, and it shudders at first.',why:'A scooter shifts with a rubber belt that rides up and down between two cones. It wears narrow, and one day it snaps.',how:['Take off the long cover on the left side.','Hold the pulley still and take off the nut.','Swap the belt and the rollers.','Keep grease off the belt faces.'],rd:'The drive belt let go. The engine ran, but nothing reached the wheel.'},
 mfork:{n:'Leaking fork seals',t:'front',p:5,w:9,$:65,h:3,k:3,by:'look',safe:1,look:'There is a ring of oil on the fork tube.',drive:'The front end dives when you brake.',why:'Dried bugs on the fork cut the rubber seal. The oil runs down onto the front brake, and that is why this one cannot wait.',how:['Try a seal cleaning strip first. Sometimes it is only dirt.','Lift the front, take off the wheel and slide the forks out.','Change both seals and measure in fresh oil, the same in each leg.','Clean the brake disc and look at the pads.']},
 mhead:{n:'Worn steering bearings',t:'front',p:5,w:4,$:60,h:3.5,k:4,by:'wheel',drive:'The bars want to stay straight ahead, and it clunks when you brake.',read:'With the front wheel off the ground, the bars catch in a notch in the middle.',why:'These bearings hold the whole front end. Wheelies and hard landings dent them.',how:['Lift the front wheel off the ground.','Turn the bars slowly from side to side and feel for a notch.','Take the front end apart and knock out the old races.','Grease the new ones well and set them snug, not tight.']},
 mpads:{n:'Worn brake pads',t:'brake',p:4,w:9,$:45,h:.8,k:1,by:'wheel',safe:1,drive:'The brakes squeal and the lever feels long.',read:'The front pads are down to 1.5 mm.',why:'The front brake does about 70% of the stopping. You can see the pads with a flashlight, without taking anything off.',how:['Pull the pins and slide the old pads out.','Push the pistons back slowly and clean them.','Fit the new pads.','Pump the lever until it is firm, before you roll an inch.']},
 mdisc:{n:'Warped brake disc',t:'brake',p:6,w:4,$:150,h:1.2,k:2,by:'wheel',safe:1,drive:'The lever pulses in your hand when you brake.',read:'The disc wobbles more than it should, and it is under the minimum stamped on it.',why:'Heat bends them. So does leaning the bike on something.',how:['Take off the caliper and hang it. Never let it hang by the hose.','Take off the wheel.','Bolt on the new disc with thread locker.','Fit new pads with a new disc.']},
 mtire:{n:'Worn motorcycle tires',t:'hum',p:7,w:9,$:310,h:1.5,k:2,by:'look',safe:1,look:'The back tire is worn flat across the middle.',drive:'It does not want to lean, then it falls into the turn.',why:'A rear tire lasts 5,000 to 12,000 miles, far less than a car tire. It is round on purpose. Worn flat, it fights you in every turn. Check the date too: old rubber has no grip.',how:['Take off the wheel and break the bead.','Fit the tire with the arrow pointing the way it rolls.','Balance it, and set the pressure cold.','Take it easy for the first 100 miles. New tires are slippery.']},
 mwbr:{n:'Worn wheel bearing',t:'hum',p:4,w:3,$:35,h:1.5,k:2,by:'wheel',drive:'There is a low hum, and it wanders a little at speed.',read:'The front wheel rocks a hair when you push it top and bottom.',why:'Pressure washers push water past the seals. Never spray straight at the axle.',how:['Take off the wheel.','Drive the old bearings out from the other side.','Freeze the new ones for an hour and they drop in easily.','New seals, a little grease, and torque the axle.']},
 mlamp:{n:'Burned out lights',t:'body',p:2,w:5,$:18,h:.4,k:0,by:'look',safe:1,road:1,look:'The headlight does not work.',why:'Drivers miss motorcycles even with the light on. Riding without one is asking for it.',how:['Check the fuse first.','Swap the bulb without touching the glass.','Check that both brake switches turn the brake light on.']},
 mtip:{n:'Damage from being dropped',t:'body',p:4,w:9,$:150,h:1.5,k:1,by:'look',look:'The lever and the bar end are ground down on one side, and there are scrapes on the engine cover.',why:'Almost every first bike falls over once in a parking lot. Scrapes on both sides, or on the forks and the frame, mean it went down while moving.',how:['Straighten or swap the lever, the mirror and the turn signal.','Check that the bars are straight.','Look at the frame around the steering head for cracks or new paint.']},
 mrust:{n:'Rusted frame and chrome',t:'body',p:6,w:4,$:110,h:6,k:2,by:'look',look:'The spokes, the bolts and the frame are rusty. It lived outside.',why:'Rust on the bolts is ugly. Rust on the frame near a weld is a reason to walk away.',how:['Wash it and look at every weld.','Sand it to bare metal, then prime and paint.','Swap the worst bolts one at a time.','Buy a cover.']},
 mpain:{n:'Faded paint and stickers',t:'body',p:3,w:6,$:170,h:5,k:3,by:'look',look:'The tank and the fenders are faded and scratched.',why:'A tank and two fenders are small. It is the best place to learn how to paint.',how:['Take the parts off the bike.','Sand, prime and sand again.','Thin coats of color, then clear.']},
 mseat:{n:'Torn seat',t:'body',p:2,w:6,$:70,h:1,k:0,by:'look',look:'The seat is split, and the foam is wet.',why:'Water gets into the foam and comes out through your pants. A new cover and a staple gun fix it.',how:['Take the seat off. It is one key or two bolts.','Pull the old staples and dry the foam.','Stretch the new cover from the middle out.']},
 mexh:{n:'Rusted out exhaust',t:'body',p:4,w:3,$:240,h:1,k:1,by:'look',look:'There is a rust hole in the muffler.',start:'It is much louder than it should be.',why:'Short trips leave water in the muffler, and it rusts from the inside.',how:['Soak the header bolts overnight. If one snaps in the engine, you have a much worse day.','Fit new gaskets.','Tighten it all loosely first, then in order from the engine back.']},
 msmsh:{n:'Bent forks from a crash',t:'body',p:20,w:0,$:780,h:8,k:5,by:'look',dead:1,safe:1,look:'The front wheel points one way and the bars point another.',why:'Forks are made to bend before the frame does. Straighten nothing. Replace the tubes.',how:['Measure the frame first. If it is bent, stop there.','Swap the fork tubes and the front wheel.','New bars, levers and headlight.','Check the steering lock to lock before you ride.']},
 mfram:{n:'Bent frame',t:'body',p:38,w:.6,$:1500,h:26,k:8,by:'look',dead:1,in:1,safe:1,look:'The wheels do not line up, and there are cracks in the paint by the steering head.',why:'The frame is the motorcycle. A used frame with a clean title often costs less than fixing this one, and most insurers total it.',how:['Have it measured on a jig.','Price a used frame with papers.','Move everything over, one system at a time.','Have someone else check your work.']}};
const PARTS={mstat:['Stator and regulator','ign',85],mswit:['Kickstand switch','ign',90],mpump:['Fuel pump','fuel',90],mcarb:['Carburetors','fuel',22],mtank:['Inside of the gas tank','fuel',95],mvalv:['Valve clearance','eng',0,'mval'],mleak:['Engine gaskets','eng',75],mradi:['Radiator','cool',85],mclut:['Clutch plates','drv',38],mchn:['Chain and sprockets','drv',17],mcvt:['Scooter belt and rollers','drv',11],mfork:['Fork seals','sus',24],mhead:['Steering bearings','sus',48],mpads:['Brake pads','brk',12],mdisc:['Brake discs','brk',52],mtire:['Tires','whl',0,'mtir'],mwbr:['Wheel bearings','whl',62],mlamp:['Lights','ign',30],mtip:['Levers, bars and covers','body',0],mrust:['Frame and chrome','body',-24],mpain:['Paint','body',-17],mseat:['Seat','body',-13],mexh:['Exhaust','exh',80]};
const FIX={mstat:['Stator and regulator','hand','gsk',0,1],mswit:['Kickstand switch','hand',''],mpump:['Fuel pump and filter','hand',''],mcarb:['Carburetor rebuild kit','hand','gsk'],mtank:['Rust remover and fuel filter','hand',''],mvalv:['Valve shims','hand,torque','gsk'],mleak:['Engine cover gaskets','hand,torque,pan','gsk,oil'],mradi:['Radiator','hand,pan','coolant',0,1],mclut:['Clutch plates and springs','hand,torque,pan','oil'],mchn:['Chain and sprocket set','hand,torque',''],msnap:['Chain, sprockets and case patch','hand,torque','gsk,oil'],mcvt:['Drive belt and rollers','hand,torque',''],mfork:['Fork seals and oil','hand,torque,wheel',''],mhead:['Steering bearings','hand,wheel','grease'],mpads:['Brake pads','hand','bclean'],mdisc:['Brake disc','hand,torque','bclean',0,1],mtire:['Pair of tires','hand,torque,wheel',''],mwbr:['Wheel bearings','hand,torque','grease'],mlamp:['Bulbs','hand',''],mtip:['Lever, mirror and bar end','hand','',0,1],mrust:['Hardware kit','','paintq,sand'],mpain:['Tank and fender stickers','','paintq,sand'],mseat:['Seat cover','',''],mexh:['Muffler and gaskets','hand','pen',0,1],msmsh:['Fork tubes, front wheel and bars','hand,torque,wheel','',0,1],mfram:['Used frame with title','hand,torque','',0,1]};
const SHARED={batt:1,cable:1,deadbatt:1,rings:1,seized:1,plugs:1};
/* what a crash or a scrape means on a bike */
const MAP={frame:'mfram',smash:'msmsh',dents:'mtip',tires:'mtire',lamp:'mlamp',rust:'mrust',paint:'mpain',inter:'mseat',exh:'mexh',alt:'mstat',deadalt:'mstat',clutch:'mclut',pads:'mpads'},id=(o,f)=>o&&o.spec&&o.spec.bike?MAP[f]||f:f;
/* how good your eye has to be */
const NEED={look:{mtip:0,mpain:0,mseat:0,mrust:0,mlamp:0,msmsh:0,mfram:1,mtire:1,msnap:0,mchn:1,mfork:1,mleak:1,mtank:2,mradi:2,mexh:1},start:{mswit:0,mpump:0,mcarb:0,mexh:0,msnap:0,mstat:2,mvalv:3},drive:{mdisc:0,mpads:0,mcarb:0,mcvt:1,mchn:1,mclut:1,mfork:2,mtire:2,mradi:1,mtank:2,mhead:3,mwbr:3,mvalv:3}};
/* service: miles, months */
const SV={oil:[s=>s.cc<200?2000:s.co==='a'?3500:5000,12],air:[()=>1e9,1.5],airf:[()=>12000,30],cool:[()=>24000,24,wc],brk:[()=>18000,24],plugs:[s=>s.cc<200?6000:15000,1200],batt:[()=>1e9,48],tbelt:[()=>15000,60,s=>s.make==='Ducati'&&s.cyl===2&&s.co==='a']};
const NEW={
 mchl:{n:'Chain cleaning and oil',mi:()=>500,mo:()=>2,$:12,h:.4,k:0,wx:0,road:1,b:{mchn:6,msnap:5},when:s=>B(s)&&ch(s),sign:u=>u<1?'The chain is clean and oiled.':u<2.5?'The chain is dry.':'The chain is rusty and has stiff links.',why:'It takes ten minutes and doubles the life of the chain. After rain it needs it right away.',how:['Put it on a rear stand, in neutral, with the engine OFF. People lose fingers doing this with it running.','Brush it with chain cleaner and wipe it dry.','Put chain oil on the inside while you turn the wheel by hand.','Let it sit an hour, then wipe off what is left. Check the slack.']},
 mval:{n:'Valve clearance check',mi:s=>s.cyl>=4?24000:15000,mo:()=>1200,$:45,h:3.5,k:3,cure:'mvalv',wx:.12,b:{mvalv:12},when:B,why:'It costs a few hundred dollars at a shop, so many owners skip it. Ask for the receipt when you buy one with more than 15,000 miles.',how:['Work on a stone cold engine.','Take off the tank and the valve cover.','Measure every gap and write it down.','Fix the ones that are out, then measure them all again.']},
 mtir:{n:'Motorcycle tires',mi:s=>({sp:6500,na:8500,cr:11000,to:12000,ad:8000,du:5500,sc:7500})[s.ty]||8000,mo:()=>72,cure:'mtire',wx:0,b:{mtire:30},when:B,why:'You ride on two patches of rubber, each the size of your palm. Replace them at 2/32 or after about six years, whichever comes first.',how:['Read the date code: the week and the year.','Always buy the size on the swingarm sticker.','Set the pressure cold.','Scrub the new ones in gently for 100 miles.']},
 mfin:{n:'Final drive oil',mi:()=>12000,mo:()=>30,$:14,h:.4,k:0,wx:.03,b:{},when:s=>B(s)&&(s.fd==='s'||s.fd==='v'),why:'A shaft drive has no chain to oil, but the gears at the wheel sit in their own small bath of oil.',how:['Ride it a few miles to warm the oil.','Drain it and look for metal on the magnet.','Fill it to the bottom of the hole.']}};
const SITS={mchl:['','mchain',''],mval:['mvalv'],mtir:['mtire'],mfin:['','hand,pan','atfq']};
function wire(){const C=window.CFF;if(!C)return;
  for(const k in C.F)if(!SHARED[k]){const w=C.F[k].when;C.F[k].when=s=>!s.bike&&w(s)}
  for(const k in F){const f=F[k],w=f.when;f.id=k;f.bk=1;f.when=s=>B(s)&&(!w||w(s));C.F[k]=f}
  const add=C.add;C.add=(o,f,p)=>add(o,id(o,f),p);
  const ct=C.canTest;C.canTest=(o,k)=>!(o.spec.bike&&(k==='scan'||k==='live'||k==='smoke'||k==='cool'&&o.spec.co!=='w'||k==='fuel'&&o.spec.carb))&&ct(o,k);
  const P=window.CFPART;if(P){for(const k in PARTS){const p=PARTS[k];P.P[k]=[p[0],p[1],k==='mchn'?['mchn','msnap']:[k],p[2]].concat(p[3]||[]);P.byF[k]=k}P.byF.msnap='mchn';Object.assign(P.IT,FIX);Object.assign(P.SIT,SITS);Object.assign(P.TL,GEAR);
    if(P.X){Object.assign(P.X.CHAIN,{mfork:['mpads',2500],mpads:['mdisc',2600],mleak:['mclut',9000],mtank:['mcarb',2500]});Object.assign(P.X.COS,{mpain:1,mrust:1,mtip:1,mseat:1,mlamp:1,mtank:1,mfork:1,mhead:1,mwbr:1});
      Object.assign(P.X.PWR,{mcarb:.18,mvalv:.15,mclut:.2,mcvt:.2,mtank:.06,mchn:.04,mexh:.02});Object.assign(P.X.GRP,{mtire:.22,mfork:.12,mhead:.08,mwbr:.05});Object.assign(P.X.RSK,{mpads:.25,mdisc:.3,mtire:.6,mfork:.35,mhead:.3,mlamp:.35,mchn:.15,mwbr:.15});P.X.HIT.push(['mlamp',3],['mfork',2],['mradi',2],['mhead',1],['mseat',.7],['mexh',1],['mdisc',1])}}
  const V=window.CFSV;if(V){for(const k in V.I){const i=V.I[k],q=SV[k],w=i.when,mi=i.mi,mo=i.mo;i.when=s=>s.bike?!!q&&(!q[2]||q[2](s)):!w||w(s);if(q){i.mi=s=>s.bike?q[0](s):mi(s);i.mo=s=>s.bike?q[1]:mo(s)}}
    for(const k in NEW){NEW[k].id=k;NEW[k].bk=1;V.I[k]=NEW[k]}}
  if(V)Object.assign(V.BY,{mtire:['mtir','air'],mvalv:['mval'],mchn:['mchl'],msnap:['mchl'],mradi:['cool'],mclut:['oil'],mleak:['oil'],mpads:[],mdisc:[]});
  const D=window.CFDASH;if(D){Object.assign(D.LEAK,{mleak:1/1100});Object.assign(D.DRIP,{mradi:1/320})}
  const K=window.CFCRASH;if(K)Object.assign(K.HOW,HOW);
  const E=window.CFEYE;if(E)for(const k in NEED)Object.assign(E.NEED[k],NEED[k])}
wire();
/* ---------- what you see when you walk around it ---------- */
function outside(o,e){const h=k=>(o.fl||[]).some(x=>x[0]===k),l=[];
  l.push(e.fade>.5?'The tank is faded and scratched.':e.fade>.1?'The paint has lost its shine.':'The paint shines.');l.push(e.rust>.6?'The frame, the spokes and the bolts are rusty.':e.rust>.18?'There is rust on the bolts and the chrome.':'No rust that you can see.');
  l.push(h('msmsh')?'The front wheel and the bars do not point the same way.':h('mtip')?'One lever is ground down and the engine cover is scraped. It has been on its side.':'The levers and the bar ends are clean. It has probably never been dropped.');if(h('mfram'))l.push('The wheels do not line up.');if(h('mlamp'))l.push('The headlight is out.');if(h('mseat'))l.push('The seat is torn.');return l}
const LOW=new Set(['mfork','mchn','msnap','mtire','mdisc','mpads','mwbr','mhead']),SEEN=new Set(['mpain','mrust','mtip','mseat','mlamp','msmsh','mfram']);
function eye(ids,say,li,l,e,o,word){const up=ids.filter(i=>!LOW.has(i)&&!SEEN.has(i)),lo=ids.filter(i=>LOW.has(i)),t=(a,none)=>(a.length?a.map(i=>say(i,'look')).join(' '):l<1?'<span class="dim">'+none+'</span>':'Nothing jumps out at you.')+(l<4&&(a.length||l>0)?' <span class="dim">There may be things here you do not know to look for.</span>':'');
  return li('The outside',outside(o,e).join(' ')+' From the outside it looks <b>'+word(e.v)+'</b>.')+li('The engine',t(up,'It is all out in the open, but you do not know yet what looks wrong.'))+li('Wheels, forks and chain',t(lo,'You would not know what to look for down there yet.'))}
/* ---------- on screen ---------- */
const course=()=>{const m=mc();if(m.e)return'';return'<div class="say"><div class="t">🏍️ Motorcycle endorsement</div><div class="dim">'+(m.t2?'You are at the course right now.':m.t1?'Your course is on '+fmtD(m.t1)+' and the day after, 8 AM to 5 PM. Be free on Saturday at 8.':'You need it on your license to ride anything over 50 cc. A weekend course teaches you on small bikes in a parking lot. Pass it, and you skip the state riding test.')+'</div>'+(m.t1||m.t2?'':'<button class="b g" onclick="G.mb(\'book\')">Sign up for next weekend'+(m.free?', already paid':', '+fmt(fee()))+'</button>')+'</div>'};
const gear=()=>{if(window.CFWHO&&CFWHO.gearCard)return CFWHO.gearCard();const l=['mhelm','mjack','mglov','mboot'].filter(k=>!has(k));if(!l.length)return'<div class="dim" style="margin-top:6px">🪖 You have full riding gear.</div>';return'<div class="say"><div class="t">🪖 Riding gear</div>'+l.map(k=>'<div style="margin:8px 0"><div class="row"><span>'+GEAR[k][0]+'</span><span class="price">'+fmt(dol(GEAR[k][1],5))+'</span></div><div class="dim">'+GEAR[k][3]+'</div>'+(coming(k)?'<div class="dim">📦 On the way, '+fmtD(coming(k).at)+'.</div>':'<button class="chip" onclick="G.mb(\'gear\',\''+k+'\')">Order it</button>')+'</div>').join('')+'</div>'};
const carHtml=c=>c.spec.bike?'<div style="margin-top:8px">'+(small(c.spec)?'<div class="dim">At 50 cc you can ride it with a normal license. It tops out around '+top(c.spec)+' mph, so stay off fast roads.</div>':course()||'<div class="dim">Your riding is <b>'+word()+'</b>, '+num(Math.round(mc().b))+' miles so far.</div>')+gear()+'</div>':'';
const lotHtml=l=>l.spec.bike&&!small(l.spec)&&!mc().e?'<div class="say">You cannot ride this yet, so no test ride. Have it delivered, get it towed, or bring a trailer.</div>'+course():l.spec.bike&&l.spec.cc>=600&&l.spec.ty==='sp'&&skill()<.3?'<div class="say">This is a very fast bike for a new rider. '+Math.round(z60(l.spec)*10)/10+' seconds to 60, and insurance costs like it. Most people learn on 250 to 500 cc.</div>':'';
const youHtml=()=>S.cars.some(c=>c.spec.bike)||S.mc&&(S.mc.e||S.mc.b||S.mc.t1||S.mc.t2)?'<div class="row"><span class="t">Motorcycle</span><span>'+word()+'</span></div><div class="bar"><i style="width:'+Math.round(skill()*100)+'%"></i></div><div class="dim" style="margin:6px 0 10px">'+num(Math.round(mc().b))+' miles ridden. Right now you are about '+risk().toFixed(1)+' times as likely to crash as in a car, for every mile.</div>'+course():'';
/* a line in the plan for a ride */
const wxLine=()=>{const w=realWx(),x=WX[weather()],a=[];if(x.g<1)a.push('The road is wet or slick. Braking takes much longer on two wheels.');if(w&&w.temp<45)a.push('It is '+Math.round(w.temp)+'°F. At 60 mph it will feel far colder.');if(!headed())a.push('You have no helmet on.');else if(gearN()<4)a.push('You do not have full riding gear.');return a.length?'<div class="say">🏍️ '+a.join(' ')+'</div>':''};
const block=c=>!c.spec.bike||window.CFFREE&&CFFREE.on()?'':!can(c.spec)?'You need a motorcycle endorsement first. The rider course is on the bike\'s card in the Garage tab.':slick()?'There is snow or ice on the road. Nobody makes it far on two wheels in that.':'';
const cmd=(a,k)=>{if(a==='book')book();else if(a==='gear')buy(k)};
window.CFBIKE={random,mk,LIST,line,TYPE,z60,grip,tank,top,red,risk,can,small,sane,block,wxLine,hurt,HOW,id,MAP,outside,eye,carHtml,lotHtml,youHtml,drove,tick,cmd,skill,word,has,GEAR,coming,order:buy,F,isB:c=>!!(c&&c.spec&&c.spec.bike)};
})();

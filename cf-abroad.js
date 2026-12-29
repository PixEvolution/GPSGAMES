/* CARPG — Redline Digital. Cars and names outside the United States and Canada.
   The big car table (cf-cars.js) is the American one. Where you live somewhere else, this file takes out what was never sold there,
   adds cars that were, and makes most of them manual where that is normal. Years, engines and power are typical versions of each car,
   written down from general knowledge, and prices are estimates. Which years each one was sold was checked against public registers (see Credits). It is the part of the game that is easiest to correct: one line per car.
   where | make | model | years | engines (liters/cylinders/horsepower, D diesel T turbo H hybrid) | class | drive | price new in today's dollars | US mpg | how much more than normal people pay once it is old
   E Europe  G Britain and Ireland  J Japan  K Korea  I South Asia  B South America  M Mexico  A Australia and New Zealand  S Southeast Asia
   C China and Taiwan  W Middle East  Z Africa. The game runs without this file: then everybody buys American cars. */
(()=>{'use strict';
const T=`J|Nissan|Skyline GT-R R32|1989-1994|2.6/6/276T|0|A|58000|18|13
J|Nissan|Skyline GT-R R33|1995-1998|2.6/6/276T|0|A|60000|18|16
J|Nissan|Skyline GT-R R34|1999-2002|2.6/6/276T|0|A|62000|18|32
JA|Nissan|180SX|1989-1998|1.8/4/173T 2.0/4/202T|5|R|27000|24|5
J|Nissan|Figaro|1991-1991|1.0/3/75T|5|F|17000|38|7
J|Nissan|Pao|1989-1990|1.0/4/51|27|F|13500|40|6
JGA|Toyota|Supra RZ|1993-2002|3.0/6/276T|5|R|56000|19|15
J|Toyota|Chaser Tourer V|1992-2001|2.5/6/276T|0|R|34000|21|7
J|Toyota|Soarer|1991-2000|2.5/6/276T 3.0/6/225|0|R|42000|21|3
J|Toyota|Century|1997-2017|5.0/12/276|1|R|95000|15|3
J|Toyota|MR2 GT|1990-1999|2.0/4/242T|28|R|33000|25|5
J|Mazda|RX-7 Type R|1991-2002|1.3/2/276T|28|R|46000|18|14
J|Mazda|Autozam AZ-1|1992-1994|0.7/3/63T|28|R|17500|45|10
J|Honda|Beat|1991-1996|0.7/3/63|28|R|16000|44|6
J|Suzuki|Cappuccino|1991-1998|0.7/3/63T|28|R|16500|45|7
JG|Honda|Civic Type R EK9|1997-2000|1.6/4/182|27|F|25000|32|8
JG|Honda|Integra Type R|1995-2001|1.8/4/197|5|F|27500|30|7
JGA|Mitsubishi|Lancer Evolution|1992-2007|2.0/4/276T|0|A|41000|22|7
JGA|Subaru|Impreza WRX STi|1994-2007|2.0/4/276T|0|A|38000|22|6
J|Toyota|Land Cruiser 70|1984-2004|4.2/6/135D|21|4|45000|22|6
J|Toyota|HiLux Surf|1990-2009|3.0/4/130D 2.7/4/150|21|4|36000|22|3
J|Mitsubishi|Pajero Evolution|1997-1999|3.5/6/276|21|4|45000|17|9
J|Nissan|Stagea|1996-2007|2.5/6/235T 2.5/6/276T|3|A|38000|21|4
EG|Lancia|Delta Integrale|1988-1994|2.0/4/185T 2.0/4/210T|27|A|52000|22|14
EG|Ford|Escort RS Cosworth|1992-1996|2.0/4/227T|27|A|52000|21|16
EG|Ford|Sierra RS Cosworth|1986-1992|2.0/4/204T|0|R|45000|22|16
EG|Peugeot|205 GTI|1984-1994|1.6/4/115 1.9/4/130|27|F|22000|32|9
EG|Renault|Clio Williams|1993-1995|2.0/4/145|27|F|24000|30|9
E|Citroen|2CV|1984-1990|0.6/2/29|27|F|9500|42|10
E|Trabant|601|1984-1990|0.6/2/26|27|F|7500|35|7
GEA|Land Rover|Defender 110|1984-2016|2.5/4/107D 2.4/4/122D|21|4|40000|23|6
E|Mercedes-Benz|G300|1990-2010|3.0/5/136D 3.2/6/211|21|4|85000|16|5
E|BMW|320i Touring|1988-1994|2.0/6/129|13|R|33000|26|6
E|Audi|RS2 Avant|1994-1995|2.2/5/311T|13|A|68000|20|14
EG|Volkswagen|Golf Rallye G60|1989-1991|1.8/4/160T|0|A|38000|23|9
GE|TVR|Griffith|1991-2002|4.0/8/240 5.0/8/340|28|R|58000|19|5
GE|Lotus|Elise S1|1996-2001|1.8/4/118|28|R|40000|34|7
EG|Alfa Romeo|GTV|1995-2005|2.0/4/150 3.0/6/220|5|F|38000|25|3
GE|Rover|Mini Cooper|1990-2000|1.3/4/62|5|F|15500|40|9
A|Holden|Commodore SS|1998-2017|5.7/8/300 6.0/8/362|2|R|38000|18|3
A|Ford|Falcon XR6 Turbo|2002-2016|4.0/6/322T|2|R|36000|20|3
EGBTZ|Volkswagen|Polo|1994-2001|1.0/4/50 1.4/4/60 1.9/4/64D|27|F|17000|36
EGBZA|Volkswagen|Polo|2002-2009|1.2/3/64 1.4/4/75 1.4/3/75D 1.9/4/100D|27|F|18500|38
EGBZAI|Volkswagen|Polo|2010-2017|1.0/3/75 1.2/4/90T 1.2/3/75D 1.6/4/90D|27|F|20000|42
EGZA|Volkswagen|Polo|2018-2025|1.0/3/80 1.0/3/95T 1.6/4/95D|27|F|23000|43
EG|Volkswagen|up!|2012-2025|1.0/3/60 1.0/3/75|5|F|15500|47
EGZ|Volkswagen|Golf|1992-1997|1.4/4/60 1.6/4/75 1.8/4/90 1.9/4/90D|0|F|23000|31
EGZ|Volkswagen|Golf|1998-2003|1.4/4/75 1.6/4/102 1.9/4/100D 1.9/4/130D|0|F|24500|32
EGZA|Volkswagen|Golf|2004-2008|1.4/4/75 1.6/4/102 1.9/4/105D 2.0/4/140D|0|F|25500|33
EGZA|Volkswagen|Golf|2009-2012|1.2/4/105T 1.4/4/122T 1.6/4/105D 2.0/4/140D|0|F|26000|37
EGZA|Volkswagen|Golf|2013-2025|1.0/3/110T 1.4/4/125T 1.6/4/110D 2.0/4/150D|0|F|27500|41
EG|Volkswagen|Passat Variant|1997-2005|1.6/4/101 1.8/4/150T 1.9/4/115D 1.9/4/130D|3|F|33000|28
EG|Volkswagen|Passat Variant|2006-2014|1.4/4/122T 1.9/4/105D 2.0/4/140D|3|F|35000|32
EG|Volkswagen|Touran|2003-2015|1.6/4/102 1.4/4/140T 1.9/4/105D 2.0/4/140D|6|F|31000|30
EGZ|Volkswagen|Transporter T4|1991-2003|2.0/4/84 1.9/4/68D 2.5/5/102D|31|F|37000|22
EGZA|Volkswagen|Transporter T5|2004-2015|1.9/4/102D 2.0/4/140D 2.5/5/130D|31|F|42000|24
EGZA|Volkswagen|Caddy|2004-2025|1.4/4/75 1.2/4/84T 1.9/4/105D 1.6/4/102D|31|F|24000|30
EG|Opel|Corsa B|1993-2000|1.0/3/54 1.2/4/45 1.4/4/60 1.5/4/67D|27|F|15500|38
EZ|Opel|Corsa C|2001-2006|1.0/3/58 1.2/4/75 1.4/4/90 1.3/4/70D|27|F|17000|39
EZ|Opel|Corsa D|2007-2014|1.0/3/65 1.2/4/85 1.4/4/100 1.3/4/75D|27|F|18000|40
EZ|Opel|Corsa E|2015-2019|1.2/4/70 1.4/4/90 1.0/3/90T 1.3/4/75D|27|F|18500|41
E|Opel|Astra F|1992-1998|1.4/4/60 1.6/4/75 1.7/4/68D|0|F|21000|33
EZ|Opel|Astra G|1998-2004|1.4/4/90 1.6/4/84 1.6/4/101 1.7/4/75D 2.0/4/82D|0|F|22000|33
E|Opel|Astra H|2004-2010|1.4/4/90 1.6/4/105 1.8/4/125 1.7/4/100D 1.9/4/120D|0|F|23500|34
E|Opel|Astra J|2010-2015|1.4/4/100 1.4/4/120T 1.7/4/110D|0|F|24500|36
E|Opel|Astra K|2016-2020|1.0/3/105T 1.4/4/125T 1.6/4/110D|0|F|25500|42
E|Opel|Vectra|1996-2008|1.6/4/101 1.8/4/122 2.0/4/101D 1.9/4/120D|2|F|29000|29
E|Opel|Insignia|2009-2017|1.8/4/140 1.6/4/180T 2.0/4/130D|2|F|32000|30
E|Opel|Zafira|1999-2014|1.6/4/101 1.8/4/125 2.0/4/101D 1.9/4/120D|6|F|28000|28
E|Opel|Meriva|2003-2016|1.4/4/90 1.6/4/101 1.7/4/100D|13|F|22000|33
E|Opel|Mokka|2013-2019|1.4/4/140T 1.6/4/115 1.6/4/136D|11|F|26000|34
G|Vauxhall|Corsa|1993-2000|1.0/3/54 1.2/4/45 1.4/4/60|27|F|15500|38
G|Vauxhall|Corsa|2001-2006|1.0/3/58 1.2/4/75 1.4/4/90 1.3/4/70D|27|F|17000|39
G|Vauxhall|Corsa|2007-2014|1.0/3/65 1.2/4/85 1.4/4/100 1.3/4/75D|27|F|18000|40
G|Vauxhall|Corsa|2015-2019|1.2/4/70 1.4/4/90 1.0/3/90T|27|F|18500|41
G|Vauxhall|Astra|1992-1998|1.4/4/60 1.6/4/75 1.7/4/68D|0|F|21000|33
G|Vauxhall|Astra|1999-2009|1.4/4/90 1.6/4/105 1.8/4/125 1.7/4/100D 1.9/4/120D|0|F|23000|34
G|Vauxhall|Astra|2010-2025|1.4/4/100 1.4/4/125T 1.6/4/110D|0|F|24500|38
G|Vauxhall|Vectra|1996-2008|1.8/4/122 2.0/4/101D 1.9/4/120D|2|F|29000|29
G|Vauxhall|Insignia|2009-2017|1.8/4/140 2.0/4/130D|2|F|32000|30
G|Vauxhall|Zafira|1999-2014|1.6/4/101 1.8/4/125 1.9/4/120D|6|F|28000|28
G|Vauxhall|Vivaro|2001-2014|1.9/4/101D 2.0/4/115D|31|F|33000|26
GEZI|Ford|Fiesta|1990-1995|1.1/4/50 1.3/4/60 1.8/4/60D|27|F|15500|36
GEZBI|Ford|Fiesta|1996-2002|1.25/4/75 1.3/4/60 1.8/4/60D|27|F|16500|37
GEZBAI|Ford|Fiesta|2003-2008|1.25/4/75 1.4/4/80 1.4/4/68D 1.6/4/90D|27|F|17500|38
GEZA|Ford|Fiesta|2009-2017|1.25/4/82 1.0/3/100T 1.4/4/68D 1.5/4/75D|27|F|18500|42
GE|Ford|Fiesta|2018-2025|1.1/3/85 1.0/3/100T 1.5/4/85D|27|F|21000|44
GE|Ford|Ka|1997-2008|1.3/4/60 1.3/4/70|5|F|13500|37
GE|Ford|Escort|1990-2000|1.3/4/60 1.6/4/90 1.8/4/70D 1.8/4/90D|0|F|21000|32
GEZA|Ford|Focus|1999-2004|1.4/4/75 1.6/4/100 1.8/4/115 1.8/4/100D|0|F|23000|32
GEZA|Ford|Focus|2005-2010|1.6/4/100 1.8/4/125 1.6/4/90D 2.0/4/136D|0|F|24000|33
GEZA|Ford|Focus|2011-2018|1.0/3/125T 1.6/4/105 1.6/4/115D 1.5/4/120D|0|F|25500|39
GE|Ford|Mondeo|1993-2000|1.6/4/90 1.8/4/115 2.0/4/130 1.8/4/90D|2|F|28500|28
GE|Ford|Mondeo|2001-2014|1.8/4/110 2.0/4/145 2.0/4/130D 2.0/4/140D|2|F|31000|28
GE|Ford|C-Max|2004-2018|1.6/4/100 1.0/3/125T 1.6/4/109D|13|F|26500|33
GE|Ford|Kuga|2009-2025|1.6/4/150T 2.0/4/140D 2.0/4/150D|12|A|32000|29
GEZA|Ford|Transit|1995-2005|2.5/4/70D 2.4/4/90D 2.0/4/100D|31|R|36000|24
GEZA|Ford|Transit|2006-2019|2.2/4/100D 2.4/4/115D 2.0/4/130D|31|R|40000|25
E|Renault|Clio|1991-1998|1.2/4/60 1.4/4/80 1.9/4/65D|27|F|16000|37
EGMBZ|Renault|Clio|1998-2005|1.2/4/60 1.2/4/75 1.4/4/98 1.5/4/65D 1.5/4/82D|27|F|17000|38
EGZ|Renault|Clio|2006-2012|1.2/4/75 1.2/4/100T 1.5/4/85D|27|F|18000|39
EGZA|Renault|Clio|2013-2019|0.9/3/90T 1.2/4/75 1.5/4/90D|27|F|19000|45
EG|Renault|Twingo|1993-2007|1.1/4/60 1.2/4/75|5|F|13500|39
EG|Renault|Twingo|2008-2019|1.2/4/75 1.0/3/70|5|F|14500|43
E|Renault|19|1989-1996|1.4/4/60 1.8/4/90 1.9/4/65D|0|F|20000|31
EGZB|Renault|Mégane|1996-2002|1.4/4/75 1.6/4/90 1.9/4/100D|0|F|22000|32
EGZB|Renault|Mégane|2003-2015|1.4/4/98 1.6/4/110 1.5/4/86D 1.5/4/105D 1.9/4/120D|0|F|24000|34
EG|Renault|Mégane|2016-2025|1.2/4/100T 1.3/4/140T 1.5/4/110D|0|F|26000|40
EG|Renault|Scénic|1997-2016|1.6/4/107 2.0/4/136 1.9/4/120D 1.5/4/105D|13|F|27000|31
E|Renault|Laguna|1994-2014|1.8/4/120 2.0/4/135 1.9/4/110D 2.0/4/150D|2|F|30000|28
EG|Renault|Captur|2013-2019|0.9/3/90T 1.2/4/118T 1.5/4/90D|11|F|23500|42
EGZ|Renault|Kangoo|1998-2025|1.2/4/75 1.6/4/95 1.5/4/70D 1.5/4/90D|31|F|21500|33
EG|Renault|Trafic|2001-2025|1.9/4/101D 2.0/4/115D 1.6/4/120D|31|F|34000|28
E|Peugeot|205|1984-1998|1.1/4/60 1.4/4/75 1.8/4/60D|27|F|16000|36
EG|Peugeot|106|1992-2003|1.0/4/50 1.1/4/60 1.5/4/58D|5|F|14000|39
EGBZ|Peugeot|206|1999-2009|1.1/4/60 1.4/4/75 1.6/4/109 1.4/4/68D 2.0/4/90D|27|F|17000|36
EGZB|Peugeot|207|2006-2012|1.4/4/75 1.6/4/120 1.4/4/68D 1.6/4/90D|27|F|18500|37
EGZB|Peugeot|208|2012-2019|1.0/3/68 1.2/3/82 1.4/4/68D 1.6/4/92D|27|F|19000|46
EG|Peugeot|107|2006-2014|1.0/3/68|5|F|13500|49
EGB|Peugeot|306|1993-2002|1.4/4/75 1.6/4/90 1.9/4/90D 2.0/4/90D|0|F|21500|32
EGBZ|Peugeot|307|2001-2008|1.4/4/75 1.6/4/109 1.6/4/110D 2.0/4/90D|0|F|23000|32
EGBZ|Peugeot|308|2008-2025|1.6/4/120 1.2/3/130T 1.6/4/110D 1.6/4/120D|0|F|24500|38
E|Peugeot|405|1988-1997|1.6/4/92 1.9/4/110 1.9/4/90D|2|F|26000|28
EG|Peugeot|406|1996-2004|1.8/4/110 2.0/4/135 2.0/4/110D|2|F|29000|28
EG|Peugeot|407|2004-2011|1.8/4/125 2.0/4/136 1.6/4/110D 2.0/4/136D|2|F|31000|28
EG|Peugeot|3008|2009-2025|1.6/4/120 1.2/3/130T 1.6/4/120D|11|F|30000|37
EG|Peugeot|Partner|1997-2025|1.4/4/75 1.9/4/70D 1.6/4/90D|31|F|21500|32
E|Citroën|AX|1987-1998|1.0/4/45 1.1/4/60 1.5/4/58D|5|F|13500|42
EG|Citroën|Saxo|1996-2003|1.1/4/60 1.4/4/75 1.5/4/58D|5|F|14000|39
EGBZ|Citroën|C3|2002-2009|1.1/4/60 1.4/4/75 1.4/4/68D|27|F|17000|38
EGBZ|Citroën|C3|2010-2025|1.0/3/68 1.2/3/82 1.4/4/68D 1.6/4/92D|27|F|18000|45
EG|Citroën|C1|2005-2022|1.0/3/68|5|F|13500|49
E|Citroën|ZX|1991-1998|1.4/4/75 1.9/4/70D|0|F|20000|32
E|Citroën|Xantia|1993-2001|1.8/4/110 2.0/4/132 1.9/4/90D 2.0/4/110D|2|F|27500|28
EGB|Citroën|Xsara Picasso|2000-2010|1.6/4/95 1.8/4/115 2.0/4/90D 1.6/4/109D|13|F|24000|31
EG|Citroën|C4|2005-2018|1.4/4/90 1.6/4/110 1.6/4/92D 1.6/4/110D|0|F|23000|34
EG|Citroën|C5|2001-2017|1.8/4/115 2.0/4/140 2.0/4/110D 2.0/4/136D|2|F|30000|28
EGZB|Citroën|Berlingo|1997-2025|1.4/4/75 1.9/4/70D 1.6/4/90D|31|F|21500|32
E|Fiat|Uno|1984-1995|0.9/4/45 1.0/4/45 1.1/4/60 1.3/4/45D|27|F|14000|38
E|Fiat|Cinquecento|1992-1998|0.9/4/39 1.1/4/54|5|F|11000|41
EG|Fiat|Seicento|1998-2010|0.9/4/39 1.1/4/54|5|F|11500|40
E|Fiat|Panda|1986-2003|0.9/4/39 1.0/4/45 1.1/4/54|5|F|11500|39
EGZ|Fiat|Panda|2004-2025|1.1/4/54 1.2/4/69 1.3/4/75D|5|F|14500|42
EGZ|Fiat|500|2008-2025|1.2/4/69 0.9/2/85T 1.3/4/75D|5|F|17000|44
EGZ|Fiat|Punto|1994-1999|1.1/4/54 1.2/4/60 1.7/4/70D|27|F|15500|37
EGZ|Fiat|Punto|2000-2018|1.2/4/60 1.4/4/77 1.3/4/75D 1.9/4/80D|27|F|17000|38
E|Fiat|Bravo|1996-2001|1.2/4/80 1.6/4/103 1.9/4/105D|0|F|20500|32
E|Fiat|Tipo|2016-2025|1.4/4/95 1.6/4/110 1.6/4/120D|0|F|20000|36
EGZ|Fiat|Doblò|2001-2025|1.2/4/65 1.4/4/77 1.3/4/75D 1.9/4/105D|31|F|22000|32
EGBZ|Fiat|Ducato|1995-2025|2.3/4/110D 2.8/4/122D 2.3/4/130D|31|F|37000|24
E|Lancia|Ypsilon|1996-2019|1.2/4/60 1.2/4/69 1.3/4/75D|27|F|17000|38
E|Seat|Ibiza|1993-2001|1.0/4/50 1.4/4/60 1.6/4/75 1.9/4/90D|27|F|16000|35
EGMZ|Seat|Ibiza|2002-2016|1.2/3/64 1.4/4/85 1.4/3/75D 1.9/4/100D|27|F|17500|38
EG|Seat|Ibiza|2017-2025|1.0/3/80 1.0/3/95T 1.6/4/80D|27|F|20000|43
EGM|Seat|León|2000-2012|1.4/4/75 1.6/4/102 1.9/4/110D 2.0/4/140D|0|F|22500|32
EGM|Seat|León|2013-2020|1.0/3/115T 1.4/4/125T 1.6/4/110D 2.0/4/150D|0|F|25000|41
E|Seat|Toledo|1992-2004|1.6/4/75 1.8/4/90 1.9/4/90D|0|F|22000|30
E|Škoda|Favorit|1988-1994|1.3/4/58 1.3/4/68|27|F|11500|34
E|Škoda|Felicia|1995-2001|1.3/4/54 1.3/4/68 1.9/4/64D|27|F|12500|34
EGZI|Škoda|Fabia|2000-2007|1.2/3/64 1.4/4/75 1.9/4/64D 1.9/4/100D|27|F|16000|36
EGZI|Škoda|Fabia|2008-2025|1.0/3/60 1.2/4/86T 1.6/4/90D 1.4/3/80D|27|F|18000|41
EGI|Škoda|Octavia|1997-2004|1.6/4/75 1.6/4/102 1.9/4/90D 1.9/4/110D|0|F|21500|31
EGZI|Škoda|Octavia|2005-2012|1.4/4/80 1.6/4/102 1.9/4/105D 2.0/4/140D|0|F|24500|33
EGZIA|Škoda|Octavia|2013-2025|1.0/3/115T 1.4/4/150T 1.6/4/110D 2.0/4/150D|2|F|27500|41
EGI|Škoda|Superb|2002-2025|1.8/4/150T 1.4/4/150T 1.9/4/130D 2.0/4/150D|1|F|34000|33
E|Dacia|Logan|2005-2025|1.2/4/75 1.4/4/75 1.6/4/87 1.5/4/70D|27|F|11500|34
EGZ|Dacia|Sandero|2008-2025|1.0/3/75 1.2/4/75 0.9/3/90T 1.5/4/75D|27|F|11500|40
EG|Dacia|Duster|2010-2025|1.6/4/105 1.2/4/125T 1.5/4/110D|11|F|17500|32
E|Trabant|601|1984-1990|0.6/2/26|27|F|9000|34
E|Lada|Samara|1986-2004|1.1/4/53 1.3/4/65 1.5/4/72|27|F|10500|32
E|Lada|Niva|1984-2021|1.6/4/73 1.7/4/80|12|4|13500|21
E|Lada|Granta|2012-2020|1.6/4/82 1.6/4/98|0|F|11000|31
E|FSO|Polonez|1984-2002|1.5/4/75 1.6/4/76|0|R|11000|25
E|Daewoo|Matiz|1998-2008|0.8/3/51|5|F|11500|40
G|Rover|Metro|1990-1998|1.1/4/60 1.4/4/75|27|F|14000|36
G|Rover|200|1990-1999|1.4/4/75 1.6/4/111 2.0/4/86D|0|F|20500|31
G|Rover|25|2000-2005|1.4/4/84 1.6/4/109 2.0/4/101D|0|F|19500|33
G|Rover|75|1999-2005|1.8/4/120 2.5/6/177 2.0/4/116D|2|F|32000|25
G|MG|ZR|2001-2005|1.4/4/105 1.8/4/160|0|F|21000|30
EGAJ|MG|MGF|1996-2002|1.8/4/120|28|R|28000|28
EGZA|Toyota|Yaris|1999-2005|1.0/4/68 1.3/4/87 1.4/4/75D|27|F|16500|40
EGZA|Toyota|Yaris|2006-2011|1.0/3/69 1.3/4/87 1.4/4/90D|27|F|18000|42
EG|Toyota|Yaris|2012-2025|1.0/3/69 1.3/4/99 1.5/4/100H|27|F|20000|43
EG|Toyota|Aygo|2006-2025|1.0/3/68|5|F|13500|50
EGZASWI|Toyota|Corolla|1992-2001|1.3/4/75 1.6/4/110 2.0/4/72D|0|F|21000|31
EG|Toyota|Avensis|1998-2018|1.6/4/110 1.8/4/129 2.0/4/110D 2.0/4/126D|2|F|29000|29
EG|Toyota|Auris|2007-2018|1.3/4/99 1.6/4/124 1.4/4/90D 1.8/4/136H|0|F|24500|36
EG|Toyota|C-HR|2017-2025|1.2/4/116T 1.8/4/122H|11|F|28500|38
ZASWBMI|Toyota|Hilux|1989-1997|1.8/4/83 2.4/4/113 2.8/4/86D|8|R|27000|22
EGZASWBMI|Toyota|Hilux|1998-2004|2.0/4/140 2.7/4/150 3.0/4/90D|8|R|29000|22
EGZASWBMI|Toyota|Hilux|2005-2015|2.7/4/158 2.5/4/120D 3.0/4/171D|10|4|35000|22
EGZASWBMI|Toyota|Hilux|2016-2025|2.7/4/163 2.4/4/150D 2.8/4/177D|10|4|38000|23
ZASWJ|Toyota|Land Cruiser Prado|1997-2009|2.7/4/152 3.4/6/178 3.0/4/163D|26|4|43000|17
ZAW|Toyota|Land Cruiser 70|1985-2020|4.5/6/212 4.2/6/128D 4.5/8/202D|26|4|52000|14
ZSJ|Toyota|HiAce|1990-2019|2.0/4/110 2.7/4/151 2.8/4/90D 2.5/4/102D|31|R|31000|22
EGZA|Nissan|Micra|1993-2002|1.0/4/54 1.3/4/75|27|F|15000|39
EGZAI|Nissan|Micra|2003-2017|1.2/4/65 1.2/4/80 1.5/4/68D|27|F|16500|39
EG|Nissan|Primera|1990-2006|1.6/4/99 1.8/4/114 2.0/4/90D|2|F|27500|29
EG|Nissan|Almera|1996-2006|1.4/4/87 1.6/4/99 2.2/4/110D|0|F|21000|32
EGZAW|Nissan|Qashqai|2007-2013|1.6/4/115 2.0/4/140 1.5/4/106D|11|F|27500|33
EGZAW|Nissan|Qashqai|2014-2025|1.2/4/115T 1.5/4/110D 1.6/4/130D|11|F|29500|39
EGZAS|Nissan|Navara|1998-2025|2.4/4/150 2.5/4/133D 2.5/4/171D|10|4|33000|22
ZASW|Nissan|Patrol|1988-2010|4.2/6/175 4.8/8/245 2.8/6/129D 3.0/4/158D|26|4|46000|14
EGZ|Honda|Jazz|2002-2008|1.2/4/78 1.4/4/83|27|F|18500|38
EGZAIS|Honda|Jazz|2009-2025|1.2/4/90 1.4/4/99 1.5/4/120|27|F|20000|39
EG|Mazda|2|2003-2014|1.2/4/75 1.3/4/75 1.4/4/68D|27|F|17500|37
EGZ|Suzuki|Swift|1990-2003|1.0/3/53 1.3/4/68|27|F|13500|39
EGZAI|Suzuki|Swift|2005-2025|1.2/4/94 1.3/4/92 1.3/4/75D|27|F|17000|39
EGZAJ|Suzuki|Jimny|1998-2018|1.3/4/82|12|4|20000|28
EGZA|Suzuki|Jimny|2019-2025|1.5/4/102|12|4|25000|29
EGZ|Mitsubishi|Colt|1992-2012|1.1/3/75 1.3/4/82 1.5/3/95D|27|F|16500|36
EGZASWBI|Mitsubishi|L200|1997-2024|2.4/4/132 2.5/4/115D 2.5/4/136D 2.4/4/154D|10|4|32000|22
EGZASWBJ|Mitsubishi|Pajero|1991-2015|3.0/6/170 3.5/6/203 2.5/4/99D 3.2/4/165D|26|4|41000|17
EGZASIB|Hyundai|i10|2008-2025|1.0/3/66 1.1/4/65 1.2/4/85|5|F|14000|42
EGZASI|Hyundai|i20|2009-2025|1.2/4/77 1.4/4/100 1.4/4/90D 1.0/3/100T|27|F|17500|39
EGZAK|Hyundai|i30|2008-2025|1.4/4/109 1.6/4/126 1.6/4/90D 1.0/3/120T|0|F|22500|35
EGZIA|Hyundai|Getz|2003-2010|1.1/4/62 1.3/4/82 1.4/4/97 1.5/3/88D|27|F|15000|36
EGZIB|Hyundai|Atos|1998-2008|1.0/4/55 1.1/4/59|5|F|12000|39
EGZASBK|Kia|Picanto|2004-2025|1.0/4/61 1.0/3/67 1.2/4/85|5|F|13500|42
EGZAB|Kia|Cee'd|2007-2025|1.4/4/109 1.6/4/126 1.6/4/115D 1.0/3/120T|0|F|22500|35
EG|BMW|316i|1991-2015|1.6/4/102 1.8/4/115 1.6/4/136T|0|R|35000|28
EGZ|BMW|320d|1998-2025|2.0/4/136D 2.0/4/150D 2.0/4/177D 2.0/4/190D|0|R|42000|29
EG|BMW|520d|2000-2025|2.0/4/136D 2.0/4/177D 2.0/4/190D|2|R|53000|28
EG|BMW|116i|2004-2019|1.6/4/115 1.6/4/136T 1.5/3/109T|27|R|30000|33
EG|Mercedes-Benz|A-Class|1998-2025|1.4/4/82 1.6/4/102 1.7/4/95D 1.5/4/109D 1.3/4/136T|0|F|30000|34
EGZ|Mercedes-Benz|190 E|1984-1993|1.8/4/109 2.0/4/122 2.0/4/75D 2.5/5/90D|0|R|34000|26
EG|Mercedes-Benz|C 220 CDI|1998-2020|2.2/4/125D 2.1/4/143D 2.1/4/170D|0|R|44000|28
EGZ|Mercedes-Benz|E 220 CDI|1998-2020|2.2/4/125D 2.1/4/150D 2.1/4/170D|2|R|55000|27
EGZ|Mercedes-Benz|Sprinter|1995-2025|2.3/4/79D 2.2/4/109D 2.1/4/129D|31|R|42000|24
EG|Audi|80|1986-1995|1.8/4/90 2.0/4/115 1.9/4/90D|0|F|31000|28
EG|Audi|A3|1997-2025|1.6/4/101 1.4/4/125T 1.9/4/110D 2.0/4/140D 1.6/4/105D|0|F|31000|33
EG|Audi|A4 Avant TDI|1996-2020|1.9/4/110D 1.9/4/130D 2.0/4/143D 2.0/4/150D|3|F|42000|30
EG|Volvo|V40|1996-2004|1.6/4/109 1.8/4/122 1.9/4/115D|13|F|29000|28
EG|Volvo|V70 D5|2002-2016|2.4/5/163D 2.4/5/185D 2.0/5/163D|4|F|44000|25
G|Land Rover|Defender 90|1990-2016|2.5/4/111D 2.5/5/122D 2.2/4/122D|26|4|41000|19
EG|Land Rover|Freelander|1998-2014|1.8/4/117 2.0/4/112D 2.2/4/160D|12|A|36000|22
J|Suzuki|Wagon R|1994-2003|0.66/3/50 0.66/3/64T|5|F|11500|38
J|Suzuki|Wagon R|2004-2020|0.66/3/54 0.66/3/64T|5|F|12500|45
J|Suzuki|Alto|1988-2008|0.66/3/46 0.66/3/54|5|F|9000|42
J|Suzuki|Alto|2009-2020|0.66/3/52|5|F|9500|52
J|Suzuki|Hustler|2014-2020|0.66/3/52 0.66/3/64T|5|F|14000|47
J|Suzuki|Every|1991-2023|0.66/3/49 0.66/3/64T|31|R|11500|33
J|Suzuki|Carry|1990-2025|0.66/3/46 0.66/3/50|8|R|9500|36
J|Suzuki|Jimny 660|1990-2020|0.66/3/64T|12|4|16000|31
J|Daihatsu|Mira|1988-2018|0.66/3/50 0.66/3/52|5|F|9500|48
J|Daihatsu|Move|1995-2021|0.66/3/52 0.66/3/64T|5|F|12500|43
J|Daihatsu|Tanto|2004-2020|0.66/3/52 0.66/3/64T|5|F|14000|42
J|Daihatsu|Hijet|1990-2025|0.66/3/46 0.66/3/53|31|R|10500|34
J|Honda|N-BOX|2012-2022|0.66/3/58 0.66/3/64T|5|F|15500|44
J|Honda|Life|1997-2014|0.66/3/52 0.66/3/64T|5|F|12000|40
J|Honda|Fit|2002-2023|1.3/4/86 1.3/4/100 1.5/4/110H|27|F|16500|42
J|Honda|Step WGN|1996-2021|2.0/4/125 2.0/4/150 1.5/4/150T|6|F|27000|26
J|Honda|Freed|2008-2021|1.5/4/118 1.5/4/110H|13|F|21000|36
J|Nissan|March|1992-2022|1.0/4/58 1.2/4/90 1.2/3/79|27|F|13500|40
J|Nissan|Note|2005-2025|1.5/4/109 1.2/3/79 1.2/3/109H|27|F|16500|40
J|Nissan|Serena|1997-2024|2.0/4/145 2.0/4/150|6|F|27500|27
J|Nissan|Skyline|1990-2014|2.0/6/155 2.5/6/200 2.5/6/215 3.5/6/272|2|R|34000|22
J|Nissan|Silvia|1989-2002|1.8/4/135 2.0/4/165 2.0/4/250T|27|R|27000|25
J|Nissan|Cube|1998-2019|1.3/4/82 1.5/4/109|13|F|16500|34
J|Toyota|Vitz|1999-2019|1.0/4/70 1.0/3/69 1.3/4/87|27|F|13500|43
J|Toyota|Aqua|2012-2025|1.5/4/100H|27|F|19500|46
J|Toyota|Prius|1998-2025|1.5/4/77H 1.8/4/99H|2|F|26000|40
J|Toyota|Corolla Fielder|2001-2020|1.5/4/109 1.8/4/132 1.5/4/100H|13|F|19500|36
J|Toyota|Crown|1988-2025|2.0/6/135 2.5/6/200 3.0/6/220 2.5/4/178H|1|R|42000|24
J|Toyota|Mark II|1989-2004|2.0/6/135 2.5/6/180 2.5/6/280T|2|R|31000|23
J|Toyota|Alphard|2002-2025|2.4/4/159 3.5/6/280 2.5/4/182|6|F|40000|22
J|Toyota|Noah|2002-2025|2.0/4/155 1.8/4/99H|6|F|26500|27
J|Toyota|Sienta|2004-2025|1.5/4/110 1.5/4/100H|13|F|19500|37
J|Toyota|Roomy|2017-2023|1.0/3/69 1.0/3/98T|27|F|16500|43
J|Toyota|Celsior|1989-2006|4.0/8/260 4.3/8/280|1|R|56000|20
J|Toyota|Sprinter Trueno|1984-2000|1.6/4/128 1.6/4/160|27|F|21000|30
J|Mazda|Demio|1996-2019|1.3/4/83 1.5/4/100 1.5/4/105D|27|F|15500|39
J|Mazda|Bongo|1990-2022|1.8/4/95 2.0/4/82D|31|R|20000|25
J|Subaru|Sambar|1990-2012|0.66/4/46 0.66/4/58|31|R|10500|32
J|Subaru|Legacy Touring Wagon|1990-2014|2.0/4/135 2.0/4/250T 2.5/4/165|4|A|29000|26
J|Mitsubishi|eK Wagon|2001-2020|0.66/3/50 0.66/3/64T|5|F|12000|43
J|Mitsubishi|Delica|1990-2019|2.4/4/145 3.0/6/185 2.5/4/105D 2.3/4/148D|6|4|34000|20
J|Mitsubishi|Minicab|1990-2020|0.66/3/48|31|R|10000|33
J|Isuzu|Elf|1990-2024|4.3/4/120D 4.8/4/130D 3.0/4/150D|31|R|41000|15
K|Hyundai|Avante|1995-2020|1.5/4/107 1.6/4/124 1.6/4/140|0|F|19000|32
K|Hyundai|Grandeur|1999-2020|2.0/4/137 2.7/6/192 3.0/6/270 2.4/4/190|1|F|32000|24
K|Hyundai|Porter|1998-2020|2.5/4/80D 2.5/4/133D|8|R|18000|24
K|Hyundai|Starex|1998-2020|2.4/4/135 2.5/4/145D 2.5/4/175D|30|R|27000|22
K|Kia|Morning|2004-2020|1.0/4/64 1.0/3/76|5|F|12000|40
K|Kia|Ray|2012-2020|1.0/3/76|5|F|14000|37
K|Kia|K5|2010-2020|2.0/4/165 2.0/4/172 1.7/4/141D|2|F|25500|29
K|Kia|Carnival|1998-2020|2.5/6/175 2.9/4/185D 2.2/4/202D|6|F|31000|20
K|Kia|Bongo|1997-2020|2.5/4/80D 2.5/4/133D|8|R|18000|24
K|SsangYong|Rexton|2002-2020|3.2/6/220 2.7/5/170D 2.2/4/187D|26|4|33000|21
K|SsangYong|Tivoli|2015-2020|1.6/4/126 1.6/4/115D|11|F|20000|31
K|Renault Samsung|SM5|1998-2019|2.0/4/140 2.5/6/173|2|F|24000|27
K|Daewoo|Tico|1991-2001|0.8/3/41|5|F|9000|45
K|Daewoo|Matiz|1998-2010|0.8/3/52|5|F|10500|41
I|Maruti Suzuki|800|1986-2013|0.8/3/37|5|F|5500|42
I|Maruti Suzuki|Alto|2000-2020|0.8/3/47 1.0/3/67|5|F|7000|46
I|Maruti Suzuki|Wagon R|2000-2020|1.0/3/67 1.1/4/64 1.2/4/82|5|F|9500|44
I|Maruti Suzuki|Swift|2005-2020|1.2/4/82 1.3/4/87 1.3/4/74D|27|F|11500|44
I|Maruti Suzuki|Dzire|2008-2020|1.2/4/82 1.3/4/74D|27|F|12500|45
I|Maruti Suzuki|Omni|1986-2019|0.8/3/34|30|R|6000|36
I|Maruti Suzuki|Baleno|2016-2020|1.2/4/82 1.3/4/74D|27|F|13000|46
I|Maruti Suzuki|Vitara Brezza|2016-2020|1.3/4/89D 1.5/4/103|11|F|15500|42
I|Maruti Suzuki|Ertiga|2012-2020|1.4/4/94 1.5/4/103 1.3/4/89D|13|F|15500|40
I|Hyundai|Santro|1998-2015|1.0/4/55 1.1/4/62|5|F|8500|40
I|Hyundai|Creta|2015-2020|1.6/4/121 1.4/4/89D 1.6/4/126D|11|F|18500|35
I|Hyundai|Verna|2006-2020|1.4/4/105 1.6/4/121 1.6/4/126D|0|F|16500|38
I|Tata|Indica|1999-2018|1.2/4/64 1.4/4/53D 1.4/4/69D|27|F|8500|36
I|Tata|Nano|2009-2018|0.6/2/37|5|R|4500|50
I|Tata|Tiago|2016-2020|1.2/3/84 1.0/3/69D|27|F|9000|46
I|Tata|Nexon|2017-2020|1.2/3/108T 1.5/4/108D|11|F|14000|38
I|Tata|Sumo|1995-2019|2.0/4/68D 3.0/4/84D|25|R|14500|24
I|Mahindra|Bolero|2001-2020|2.5/4/63D 1.5/3/70D|25|R|13500|28
I|Mahindra|Scorpio|2002-2020|2.6/4/115D 2.2/4/120D|26|R|18500|26
I|Mahindra|XUV500|2011-2020|2.2/4/140D 2.2/4/155D|11|F|21500|29
I|Hindustan|Ambassador|1984-2014|1.8/4/75 1.5/4/37D 2.0/4/52D|2|R|9500|24
I|Premier|Padmini|1984-2000|1.1/4/42|0|R|8500|32
I|Toyota|Innova|2005-2020|2.0/4/136 2.5/4/102D 2.4/4/150D|6|R|25500|25
I|Honda|City|1998-2020|1.3/4/90 1.5/4/119 1.5/4/100D|0|F|16500|39
I|Renault|Kwid|2015-2020|0.8/3/54 1.0/3/68|5|F|7500|50
BM|Volkswagen|Gol|1987-1996|1.0/4/50 1.6/4/80 1.8/4/99|27|F|12500|31
BM|Volkswagen|Gol|1997-2008|1.0/4/65 1.6/4/92 1.8/4/99|27|F|13500|33
BM|Volkswagen|Gol|2009-2023|1.0/4/72 1.0/3/82 1.6/4/101|27|F|15000|37
B|Volkswagen|Kombi|1984-2013|1.6/4/57 1.4/4/78|30|R|18500|22
B|Volkswagen|Fox|2004-2021|1.0/4/71 1.6/4/101|27|F|15000|35
B|Volkswagen|Voyage|2008-2023|1.0/4/72 1.6/4/101|27|F|15500|36
B|Volkswagen|Saveiro|1990-2025|1.6/4/92 1.8/4/99 1.6/4/101|8|F|17500|31
B|Volkswagen|Virtus|2018-2025|1.0/3/116T 1.6/4/110|0|F|20000|38
B|Fiat|Uno Mille|1990-2013|1.0/4/48 1.0/4/65|27|F|10500|36
B|Fiat|Palio|1996-2017|1.0/4/61 1.3/4/67 1.4/4/85 1.6/4/115|27|F|13500|34
B|Fiat|Siena|1997-2016|1.0/4/65 1.4/4/85 1.6/4/115|27|F|15000|33
B|Fiat|Strada|1999-2025|1.4/4/85 1.8/4/112|8|F|17000|30
B|Fiat|Toro|2016-2025|1.8/4/135 2.0/4/170D|8|F|26000|27
B|Fiat|Argo|2017-2025|1.0/3/72 1.3/4/101|27|F|15500|39
B|Chevrolet|Chevette|1984-1993|1.6/4/73|27|R|12500|28
B|Chevrolet|Corsa|1994-2012|1.0/4/60 1.4/4/99 1.8/4/112|27|F|13500|35
B|Chevrolet|Celta|2000-2015|1.0/4/70 1.4/4/85|27|F|11500|36
B|Chevrolet|Onix|2013-2025|1.0/4/78 1.4/4/98 1.0/3/116T|27|F|15500|37
B|Chevrolet|Vectra|1994-2011|2.0/4/110 2.2/4/123 2.0/4/133|2|F|23000|26
B|Chevrolet|Opala|1984-1992|2.5/4/88 4.1/6/118|2|R|22000|19
BZASW|Chevrolet|S10|1995-2025|2.4/4/128 2.8/4/140D 2.8/4/200D|10|4|31000|21
B|Ford|Ka|1997-2021|1.0/4/65 1.0/3/80 1.5/4/105|27|F|12500|37
B|Ford|EcoSport|2003-2021|1.6/4/105 2.0/4/143 1.5/3/130|11|F|20500|28
B|Ford|Ranger|1998-2025|2.3/4/137 2.8/4/132D 3.2/5/200D|10|4|32000|21
B|Renault|Sandero|2008-2024|1.0/3/79 1.6/4/98|27|F|13500|36
B|Renault|Kwid|2017-2025|1.0/3/66|5|F|11000|45
B|Hyundai|HB20|2012-2025|1.0/3/75 1.6/4/122|27|F|15500|37
B|Toyota|Etios|2012-2021|1.3/4/84 1.5/4/92|27|F|15500|36
BAZSW|Toyota|Corolla|2002-2025|1.6/4/110 1.8/4/132 2.0/4/143|0|F|22500|31
M|Nissan|Tsuru|1992-2017|1.6/4/105|0|F|11500|32
MB|Volkswagen|Sedán|1984-2003|1.6/4/44|27|R|9500|28
M|Volkswagen|Pointer|1998-2010|1.0/4/65 1.8/4/99|27|F|12500|31
M|Chevrolet|Chevy C2|1994-2012|1.4/4/78 1.6/4/100|27|F|12000|33
M|Chevrolet|Aveo|2008-2020|1.6/4/103 1.5/4/107|27|F|13500|33
M|Nissan|Platina|2002-2010|1.6/4/110|27|F|13500|32
M|Nissan|March|2011-2020|1.6/4/106|27|F|12500|36
M|Nissan|NP300|2008-2020|2.4/4/134 2.5/4/158|8|R|18000|23
M|Volkswagen|Vento|2014-2020|1.6/4/105 1.6/4/105D|0|F|15500|35
A|Holden|Commodore|1988-1997|3.8/6/170 5.0/8/221|1|R|32000|20
A|Holden|Commodore|1998-2006|3.8/6/204 3.6/6/235 5.7/8/335|1|R|34000|20
A|Holden|Commodore|2007-2017|3.0/6/255 3.6/6/281 6.0/8/362|1|R|35000|21
A|Holden|Ute|2001-2017|3.6/6/235 6.0/8/362|8|R|31000|20
A|Holden|Astra|1996-2018|1.8/4/125 1.6/4/115 1.4/4/140T|0|F|21500|31
A|Holden|Barina|1995-2018|1.4/4/82 1.6/4/115|27|F|15500|34
A|Holden|Cruze|2009-2016|1.8/4/141 1.4/4/140T|0|F|20000|30
A|Holden|Colorado|2008-2021|3.6/6/210 2.8/4/200D|10|4|34000|23
A|Ford|Falcon|1988-2007|4.0/6/210 5.0/8/220 4.0/6/245|1|R|32000|19
A|Ford|Falcon|2008-2016|4.0/6/261 4.0/6/362T|1|R|34000|21
A|Ford|Falcon Ute|1999-2016|4.0/6/245 4.0/6/261|8|R|29500|20
A|Ford|Territory|2004-2016|4.0/6/245 2.7/6/188D|26|R|36000|21
AZS|Ford|Ranger|2007-2025|2.5/4/143D 3.0/4/156D 3.2/5/200D|10|4|36000|24
AZ|Mazda|BT-50|2007-2025|2.5/4/143D 3.0/4/156D 3.2/5/200D|10|4|34500|24
AZSB|Isuzu|D-Max|2008-2025|2.5/4/136D 3.0/4/163D|10|4|34500|25
A|Mitsubishi|Magna|1988-2005|2.6/4/126 3.0/6/188 3.5/6/208|2|F|28000|23
A|Toyota|Aurion|2007-2017|3.5/6/268|2|F|33000|23
Z|Volkswagen|Citi Golf|1984-2009|1.3/4/64 1.4/4/84 1.6/4/84|27|F|11000|32
Z|Toyota|Tazz|1988-2006|1.3/4/74 1.6/4/85|27|F|12000|33
Z|Toyota|Probox|2003-2020|1.3/4/88 1.5/4/109|13|F|16000|35
Z|Nissan|NP200|2008-2020|1.6/4/87 1.5/4/86D|8|F|14000|31
Z|Peugeot|504|1984-2004|1.8/4/79 2.0/4/96 2.3/4/70D|2|R|18000|24
SI|Toyota|Vios|2003-2025|1.3/4/84 1.5/4/109|27|F|16500|36
S|Toyota|Avanza|2004-2024|1.3/4/92 1.5/4/104|13|R|16500|32
S|Toyota|Fortuner|2005-2025|2.7/4/160 2.5/4/102D 2.4/4/150D|26|4|34000|22
S|Toyota|Innova|2004-2025|2.0/4/136 2.5/4/102D 2.8/4/174D|6|R|24500|25
S|Honda|City|1996-2025|1.3/4/95 1.5/4/118|0|F|17500|37
S|Honda|Jazz|2004-2025|1.3/4/83 1.5/4/118|27|F|17500|37
S|Perodua|Myvi|2005-2025|1.3/4/86 1.5/4/102|27|F|11500|37
S|Perodua|Kancil|1994-2009|0.66/3/31 0.8/3/50|5|F|6500|42
S|Perodua|Axia|2014-2025|1.0/3/66|5|F|8500|47
S|Proton|Saga|1986-2025|1.3/4/75 1.5/4/89 1.3/4/94|0|F|9500|33
S|Proton|Wira|1993-2009|1.3/4/75 1.5/4/90 1.6/4/113|0|F|12500|31
S|Isuzu|D-Max|2003-2025|2.5/4/116D 3.0/4/146D 1.9/4/150D|10|R|27000|25
S|Mitsubishi|Mirage|2012-2020|1.2/3/78|27|F|12500|43
S|Mitsubishi|Xpander|2018-2025|1.5/4/103|13|F|18000|32
S|Nissan|Almera|2012-2025|1.2/3/79 1.5/4/102|0|F|15000|36
C|Volkswagen|Santana|1986-2012|1.8/4/86 1.8/4/98|0|F|15500|28
C|Volkswagen|Lavida|2008-2020|1.6/4/105 1.5/4/112 1.4/4/130T|0|F|18500|34
C|Volkswagen|Jetta|1992-2020|1.6/4/75 1.6/4/93 1.5/4/112|0|F|14500|33
C|Volkswagen|Sagitar|2006-2020|1.6/4/105 1.4/4/131T|0|F|21500|34
C|Buick|Excelle|2003-2020|1.6/4/106 1.8/4/122 1.5/4/118|0|F|16500|31
C|Buick|GL8|2000-2020|2.5/6/152 3.0/6/174 2.4/4/186|6|F|37000|21
C|Wuling|Hongguang|2010-2020|1.2/4/82 1.5/4/99|6|R|8500|31
C|Haval|H6|2011-2020|1.5/4/150T 2.0/4/197T|11|F|16500|27
C|Geely|Emgrand|2009-2020|1.5/4/106 1.8/4/133|0|F|11500|33
C|Chery|QQ|2003-2015|0.8/3/51 1.1/4/68|5|F|6000|41
C|BYD|F3|2005-2020|1.5/4/107 1.6/4/100|0|F|9500|33
C|Great Wall|Wingle|2007-2020|2.4/4/136 2.0/4/143D|8|R|14500|23
C|Toyota|Corolla|2004-2020|1.6/4/122 1.8/4/132 1.2/4/116T|0|F|20500|34
C|Toyota|Vios|2002-2020|1.3/4/91 1.5/4/107|27|F|15000|35
C|Nissan|Sylphy|2006-2020|1.6/4/122 1.8/4/139|0|F|18500|34
C|Honda|Fit|2004-2020|1.3/4/82 1.5/4/131|27|F|14500|38
W|Nissan|Sunny|1990-2020|1.5/4/99 1.6/4/110|0|F|15500|33
W|Toyota|Yaris|2006-2020|1.3/4/85 1.5/4/107|27|F|16000|36
W|Mitsubishi|Lancer|1996-2017|1.3/4/82 1.6/4/98 2.0/4/145|0|F|17500|31
W|Hyundai|Accent|1996-2020|1.4/4/95 1.6/4/123|27|F|15500|34
W|Peugeot|405|1990-2008|1.6/4/95 1.9/4/110|2|F|17500|27`;
/* ---------- which part of the world a country buys its cars like ---------- */
const PART={G:'GB IE IM JE GG MT CY',J:'JP',K:'KR KP',I:'IN PK BD LK NP BT MV',M:'MX GT HN SV NI CR PA BZ CU DO JM HT',B:'BR AR CL CO PE UY PY BO EC VE GY SR GF',A:'AU NZ FJ PG NC SB VU',S:'TH MY SG ID PH VN KH LA MM BN TL',C:'CN TW HK MO MN',W:'AE SA QA KW OM BH JO LB IQ IR SY YE IL PS EG AF',E:'FR DE AT CH NL BE LU ES PT IT GR PL CZ SK HU SI HR RS BA ME MK AL XK BG RO MD UA BY RU LT LV EE FI SE NO DK IS TR GE AM AZ KZ UZ TM KG TJ AD MC SM LI FO GI VA'};
const part=c=>{if(!c||c==='US'||c==='CA'||c==='PR')return'';for(const k in PART)if(PART[k].split(' ').includes(c))return k;return'Z'};
/* what stays of the American table. Japanese and German cars were sold nearly everywhere, but not every model */
const WORLD='BMW|Mercedes-Benz|Audi|Volkswagen|Volvo|Saab|Porsche|MINI|smart|Fiat|Alfa Romeo|Jaguar|Land Rover|Toyota|Honda|Nissan|Mazda|Mitsubishi|Subaru|Suzuki|Hyundai|Kia|Lexus|Ferrari|Lamborghini|Maserati|Lotus|Bentley|Rolls-Royce|Aston Martin|McLaren Automotive|Jeep|Daewoo|Daihatsu|Isuzu'.split('|'),
 KEEP={G:WORLD,E:WORLD,J:WORLD,K:WORLD.concat('Genesis'),I:'Toyota|Honda|Hyundai|BMW|Mercedes-Benz|Audi|Volkswagen|Nissan|Jaguar|Land Rover|Volvo|MINI|Porsche|Mitsubishi'.split('|'),A:WORLD.concat('Chrysler'),S:WORLD,C:WORLD.concat('Buick','Cadillac'),Z:WORLD,W:WORLD.concat('Chevrolet','GMC','Ford','Dodge','Chrysler','Cadillac','Infiniti','Lincoln','Hummer','Genesis')},
 /* made for the American market, or sold under other names */NOT=/^(Tundra|Sequoia|Sienna|Avalon|4Runner|Tacoma|Venza|Highlander|Matrix|Echo|Tercel|Paseo|Solara|Camry Solara|Pickup|1-Ton|Cab.Chassis|Truck|T100|Van|Odyssey|Pilot|Passport|Ridgeline|Element|Fit|Insight|Crosstour|Altima|Maxima|Sentra|Versa|Rogue|Frontier|Titan|Armada|Quest|Xterra|Pathfinder Armada|200SX|240SX|Kicks|Atlas|Routan|Rabbit|Cabrio|Fox|Quantum|Dasher|New GTI|CC|Tribute|Navajo|B[1-9][0-9]00|CX-9|MPV|Protege|626|Millenia|Galant|Eclipse|Endeavor|Raider|Diamante|Montero|Mighty Max|Expo|Precis|Ascent|Baja|Tribeca|Telluride|Sedona|Sorento|Borrego|Amanti|Cadenza|Palisade|Entourage|Azera|XG|Veracruz|Equator|Forenza|Reno|Verona|Aerio|Esteem|Sidekick|Rodeo|Hombre|Ascender|Trooper|i-?290|i-?350|i-?280|i-?370|Oasis|Amigo|Axiom|GX|LX|Promaster|Postal|DJ Po)\b|USPS|Limited Edition Taxi/i,
 BIG=/Pickup/;
/* how often you see one, next to a car from the list above */
const SEEN={G:{BMW:.16,'Mercedes-Benz':.13,Audi:.16,Volkswagen:.08,Volvo:.08,MINI:.4,Toyota:.05,Honda:.12,Nissan:.05,Mazda:.12,Mitsubishi:.03,Subaru:.05,Hyundai:.05,Kia:.06,Jaguar:.3,'Land Rover':.35,Lexus:.06,Fiat:.05,smart:.3,Saab:.1,Suzuki:.05,Jeep:.03,Porsche:.03,'Alfa Romeo':.1},J:{Toyota:.05,Honda:.06,Nissan:.05,Mazda:.1,Subaru:.12,Mitsubishi:.04,Lexus:.2,BMW:.04,'Mercedes-Benz':.04,Audi:.03,Volkswagen:.03,MINI:.1,Volvo:.02,Porsche:.02,Jeep:.03,Suzuki:.02},K:{Hyundai:.6,Kia:.6,Genesis:.6,BMW:.05,'Mercedes-Benz':.05,Audi:.03,Toyota:.02,Lexus:.05},I:{Toyota:.04,Honda:.08,Hyundai:.03,BMW:.02,'Mercedes-Benz':.02,Audi:.02,Volkswagen:.03,Nissan:.01,'Land Rover':.02,Jaguar:.02},A:{Toyota:.25,Mazda:.45,Hyundai:.35,Honda:.25,Nissan:.15,Mitsubishi:.2,Subaru:.45,Kia:.25,Volkswagen:.15,BMW:.07,'Mercedes-Benz':.07,Audi:.06,Suzuki:.2,Lexus:.1,Jeep:.12,'Land Rover':.1,Volvo:.05},W:{Toyota:.7,Nissan:.5,Hyundai:.6,Kia:.6,Honda:.4,Lexus:.5,Chevrolet:.12,GMC:.12,Ford:.15,Dodge:.15,Mitsubishi:.4,BMW:.12,'Mercedes-Benz':.15,Infiniti:.3,Mazda:.3,Jeep:.3,'Land Rover':.5,Cadillac:.2}};SEEN.E=Object.assign({},SEEN.G,{Jaguar:.05,'Land Rover':.1,MINI:.25,'Alfa Romeo':.35,Fiat:.1,Honda:.06});SEEN.Z={Toyota:.35,Nissan:.15,Honda:.15,BMW:.09,'Mercedes-Benz':.12,Volkswagen:.12,Hyundai:.2,Kia:.15,Mazda:.15,Mitsubishi:.12,Audi:.05,Suzuki:.2,'Land Rover':.15,Subaru:.1};SEEN.S={Toyota:.25,Honda:.3,Nissan:.1,Mazda:.25,Mitsubishi:.15,Hyundai:.12,Kia:.1,BMW:.05,'Mercedes-Benz':.06,Suzuki:.2,Subaru:.05};SEEN.C={Volkswagen:.2,Toyota:.2,Honda:.35,Nissan:.15,Hyundai:.3,Kia:.2,Buick:.2,BMW:.12,'Mercedes-Benz':.1,Audi:.2,Mazda:.2,Cadillac:.08,Volvo:.08,'Land Rover':.05};SEEN.B={Toyota:.12,Honda:.25,Chevrolet:.03,Ford:.04,Volkswagen:.05,Fiat:.05,Nissan:.12,Hyundai:.15,Kia:.12,Mitsubishi:.1,BMW:.04,'Mercedes-Benz':.04,Audi:.03,Jeep:.12,Suzuki:.15};SEEN.M={Toyota:.35,Honda:.45,Nissan:.5,Chevrolet:.2,Ford:.25,Volkswagen:.5,Dodge:.2,Hyundai:.2,Kia:.3,Mazda:.4,Jeep:.35,GMC:.1,Chrysler:.2,BMW:.05,'Mercedes-Benz':.05,Audi:.05,Pontiac:.15,Mitsubishi:.2,Suzuki:.2,Ram:.3};
KEEP.B='Toyota|Honda|Nissan|Volkswagen|Fiat|Hyundai|Kia|Mitsubishi|BMW|Mercedes-Benz|Audi|Jeep|Suzuki|Ford|Chevrolet|Porsche|Volvo|Land Rover'.split('|');KEEP.M=null;
/* share of cars with a manual gearbox: up to 2010, and after */
const MAN={G:[.86,.68],E:[.88,.68],J:[.16,.03],K:[.3,.05],I:[.96,.82],B:[.9,.55],M:[.6,.42],A:[.35,.14],S:[.6,.25],C:[.75,.35],W:[.22,.06],Z:[.8,.6]},SP=(c)=>/^(ES|FR|IT|PT|PL|TR|GR|RO|BG)$/.test(c)?1.06:1;
const h01=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return((h^h>>>15)>>>0)/4294967296};
let US=null,USM=0,now='';
/* the car table for the country you live in. Called when a life starts, is loaded, or moves */
function use(c){if(!US){US=window.CF_CARS;USM=window.CF_MAKES.length}const p=part(c),k=p?p+SP(c):'';if(k===now)return false;now=k;window.CF_MAKES.length=USM;if(!p){window.CF_CARS=US;return true}
  const mi={},M=window.CF_MAKES;M.forEach((m,i)=>mi[m]=i);const mk=m=>mi[m]!=null?mi[m]:(mi[m]=M.push(m)-1),keep=KEEP[p]&&new Set(KEEP[p]),man=y=>MAN[p][y<2011?0:1]*SP(c),out=[];
  for(let i=0;i<US.length;i++){const r=US[i].split('|');if(keep){const m=M[+r[1]],small=p==='E'||p==='G'||p==='J'||p==='I'||p==='B';if(!keep.has(m)||p!=='W'&&NOT.test(r[2])||BIG.test(window.CF_CLASSES[+r[6]])&&p!=='W'||small&&/^(Jeep|Ford|Chevrolet)$/.test(m)&&+r[4]>4)continue}
    /* the same car with the gearbox people there order */const f=r[5];if(f[0]==='A'&&!/H/.test(f.slice(3))&&+r[3]<=6&&h01('g'+i)<man(1984+ +r[0])*(+r[3]>4?.25:.9))r[5]='M'+f.slice(1);out.push([+r[0],r.join('|')])}
  for(const l of T.split('\n')){const[w,make,model,ys,en,cl,dr,pr,mpg,iv]=l.split('|');if(!w.includes(p))continue;const[a,b]=ys.split('-').map(Number),E=en.split(' ').map(e=>/^([\d.]+)\/(\d+)\/(\d+)([DTH]?)$/.exec(e)),L0=+E[0][1];
    for(let y=Math.max(1984,a);y<=Math.min(2020,b);y++)for(let n=0;n<E.length;n++){const e=E[n],d=e[4]==='D',m2=Math.round(+mpg*Math.pow(L0/ +e[1],d?.2:.35)*(d?1.22:e[4]==='H'?1.35:1)),g=e[4]!=='H'&&h01(l.slice(0,24)+y+n)<man(y)*(/\|31\||\|8\|/.test('|'+cl+'|')?1.05:1)?'M':'A';
      out.push([y-1984,[y-1984,mk(make),model,e[2],e[1],g+dr+(d?'D':'G')+(d||e[4]==='T'?'T':'')+(e[4]==='H'?'H':''),cl,m2,e[3],Math.round(+pr*(1+(+e[3]/ +E[0][3]-1)*.25)/100)*100].concat(iv?[iv]:[]).join('|')])}}
  out.sort((a,b)=>a[0]-b[0]);window.CF_CARS=out.map(o=>o[1]);return true}
/* the whole table of another country, without moving there: cars as the game knows them (cf-import.js) */
const PO={};function pool(c){const p=part(c)||'U';if(PO[p])return PO[p];const was=now,cur=window.CF_CARS,n=window.CF_MAKES.length,mk=window.CF_MAKES.slice();now='~';use(c);const o=window.CF_CARS.map((_,i)=>specAt(i)).filter(s=>p==='U'||weight(s.make,s)>.02||s.w);now=was;window.CF_MAKES.length=0;window.CF_MAKES.push(...mk);window.CF_CARS=cur;return PO[p]=o}
const weight=(m,s)=>{const p=now[0];if(!p)return null;if(s&&s.w)return 1;const q=SEEN[p]&&SEEN[p][m];return q!=null?q:.004};
/* ---------- names. A few common ones for each language: first names, then how a last name starts ---------- */
const N={EN:'Jack Oliver Harry George Charlie James Thomas Daniel Matthew Lee Gary Dave Steve Paul Sarah Emma Olivia Sophie Chloe Lucy Rachel Claire Karen Nicola Gemma Katie Hannah Helen Mohammed Ayesha',DE:'Thomas Michael Andreas Stefan Peter Jürgen Uwe Klaus Lukas Felix Jonas Max Tobias Florian Sabine Petra Monika Claudia Susanne Anna Lena Laura Julia Katharina Mehmet Ayşe',FR:'Jean Pierre Michel Philippe Nicolas Julien Thomas Lucas Antoine Mathieu Karim Mehdi Marie Nathalie Isabelle Sylvie Camille Léa Manon Julie Sophie Chloé Fatima Émilie',ES:'Antonio Manuel José Francisco David Javier Daniel Carlos Miguel Alejandro Pablo María Carmen Ana Laura Cristina Marta Lucía Elena Sofía Paula Raquel',LA:'José Juan Luis Carlos Jorge Miguel Pedro Diego Andrés Javier Fernando Ricardo María Guadalupe Rosa Ana Patricia Claudia Valentina Camila Daniela Gabriela Sofía Lucía',PT:'João José António Pedro Paulo Carlos Lucas Mateus Rafael Bruno Thiago Felipe Gabriel Maria Ana Beatriz Juliana Fernanda Camila Letícia Patrícia Mariana Larissa',IT:'Giuseppe Marco Andrea Luca Francesco Antonio Paolo Matteo Alessandro Davide Giovanni Maria Anna Giulia Francesca Chiara Sara Valentina Elena Laura Martina',PL:'Piotr Krzysztof Andrzej Tomasz Paweł Jan Michał Marcin Jakub Adam Anna Maria Katarzyna Małgorzata Agnieszka Ewa Magdalena Karolina Zofia Natalia',NL:'Jan Peter Kees Henk Daan Sem Bram Lars Thijs Ruben Anna Emma Sanne Lisa Femke Marieke Eva Iris Lotte Fatima',ND:'Lars Anders Erik Per Johan Magnus Mikael Ole Jens Henrik Emil Oscar Anna Maria Karin Ingrid Sofia Emma Ida Astrid Kari Maja Elin Freja',FI:'Juha Matti Timo Mikko Jukka Antti Ville Eero Onni Anna Maria Liisa Päivi Tiina Emma Aino Sanna Kaisa',SL:'Ivan Dmitri Sergei Andrei Alexei Petr Pavel Jan Martin Tomáš Marko Nikola Milan Bogdan Olena Anna Elena Natalia Ivana Jana Kateřina Maria Oksana Jelena',HU:'László István József Zoltán Gábor Péter Attila Bence Máté Mária Erzsébet Katalin Ágnes Zsuzsanna Anna Réka Eszter',RO:'Ion Andrei Mihai Alexandru Cristian Gheorghe Vasile Radu Maria Elena Ana Ioana Andreea Cristina Mihaela',GR:'Giorgos Dimitris Kostas Yannis Nikos Panagiotis Vasilis Maria Eleni Katerina Vasiliki Sofia Anna Georgia',TR:'Mehmet Mustafa Ahmet Ali Hüseyin Hasan İbrahim Murat Emre Burak Fatma Ayşe Emine Hatice Zeynep Elif Merve Esra Selin',JP:'Takeshi Hiroshi Kenji Takashi Kazuya Daiki Shota Yuta Haruto Ren Makoto Kenta Yoko Keiko Yumi Ayumi Sakura Misaki Yui Hina Kaori Naoko',KR:'Minjun Seojun Jihoon Sungmin Donghyun Hyunwoo Junho Youngho Jiwoo Minji Soyeon Jiyoung Eunji Hyejin Yuna Sujin Seoyeon',ZH:'Wei Jun Lei Ming Qiang Tao Hao Bo Jian Feng Li Fang Na Jing Yan Xiu Mei Ying Hui Lin Yu Xin',IN:'Rahul Amit Sanjay Rajesh Vijay Suresh Arjun Rohan Vikram Anil Imran Deepak Priya Neha Pooja Anjali Sunita Kavita Divya Ananya Lakshmi Fatima Simran',AR:'Mohammed Ahmed Ali Omar Khalid Hassan Youssef Ibrahim Abdullah Tariq Karim Fatima Aisha Mariam Noor Layla Huda Salma Amina Yasmin',AF:'Kwame Emeka Chidi Tunde Musa Joseph John David Samuel Peter Daniel Ibrahim Grace Mary Amina Ngozi Zanele Thandi Wanjiru Akinyi Blessing Esther Faith',SE:'Somchai Anan Ahmad Budi Agus Rizal Jose Mark Minh Tuan Dewi Siti Nur Maria Angel Lan Mai Ploy Malee Putri Ayu Chai'};
const TONGUE={EN:'GB IE AU NZ IM JE GG JM BZ GY',DE:'DE AT CH LI',FR:'FR BE LU MC GF NC HT',ES:'ES AD',PT:'PT BR AO MZ CV',IT:'IT SM VA MT',PL:'PL',NL:'NL SR',ND:'SE NO DK IS FO',FI:'FI EE',HU:'HU',RO:'RO MD',GR:'GR CY',TR:'TR AZ TM',JP:'JP',KR:'KR KP',ZH:'CN TW HK MO SG',IN:'IN PK BD LK NP BT MV',AR:'AE SA QA KW OM BH JO LB IQ SY YE PS EG MA DZ TN LY IR SD MR AF IL',SE:'TH MY ID PH VN KH LA MM BN TL',LA:'MX GT HN SV NI CR PA CU DO AR CL CO PE UY PY BO EC VE',SL:'RU UA BY BG RS HR BA ME MK SI CZ SK LT LV GE AM KZ KG TJ UZ AL XK MN'};
let nc='',nl=null;function first(c){if(c===nc)return nl;nc=c;nl=null;if(part(c)){let k='AF';for(const t in TONGUE)if(TONGUE[t].split(' ').includes(c)){k=t;break}nl=N[k].split(' ')}return nl}
window.CFABR={use,pool,weight,first,part,rows:()=>T.split('\n').length,on:()=>!!now};
})();

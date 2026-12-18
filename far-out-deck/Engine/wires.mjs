// Pieces of the stations that continue out of the film gate. The junctions
// share the same scanlines as their live counterparts. Everything below this
// point is painted once into the long ascent plate, never per frame.
export function wires(c,n,m,lo,hi){
 if(n!==3&&n!==5)return
 c.save()
 c.lineJoin='round'
 const ink='#07061b',deep='#15112e',indigo='#363153',steel='#646282',tan='#c0754a',top='#ffda8a'
 function shape(q){
   c.beginPath();c.moveTo(q[0],q[1])
   for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
 }
 // Salt scars, enamel chips and gold at the high points of the rolled
 // plates. Bound the random texture to the silhouette of each metal part.
 let seed=8919
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function p(col,...q){
   shape(q);c.closePath();c.fillStyle=col;c.fill()
   c.strokeStyle=ink;c.lineWidth=2.2;c.stroke()
   let xs=q.filter((v,i)=>!(i%2)),ys=q.filter((v,i)=>i%2)
   let x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
   c.save();c.clip()
   for(let j=0;j<w*h*.007;j++){
     let a=x+Math.floor(rand()*w),b=y+Math.floor(rand()*h)
     const bright=rand()>.83
     for(let k=0;k<1+rand()*5;k++){
       let dx=a+Math.floor(rand()*6),dy=b+Math.floor(rand()*4)
       c.fillStyle=bright?'#ffac4988':'#120828a4';c.fillRect(dx,dy,2,2)
       c.fillStyle=bright?'#ffedb6aa':'#bc8e7799';c.fillRect(dx,dy+2,1,1)
     }
   }
   c.restore()
 }
 function l(col,w,...q){
   shape(q);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function dot(x,y,rx,ry,col,edge){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
   c.fillStyle=col;c.fill()
   if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
 }
 function linear(x,y,u,v,...colors){
   const g=c.createLinearGradient(x,y,u,v)
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function brass(x,y,u,v){return linear(x,y,u,v,tan,top,'#eb964c','#814441',indigo,deep,steel)}
 function cast(x,y,u,v){return linear(x,y,u,v,deep,steel,'#8e7381',indigo,deep,indigo,'#76566a',deep)}
 function rivet(x,y){
   dot(x,y,2.6,2.6,ink);dot(x+.1,y+.4,1.6,1.7,tan);dot(x-.6,y-.5,1,1,top)
 }
 function clip(img,dy,...q){
   c.save();shape(q);c.closePath();c.clip();c.drawImage(img,0,dy);c.restore()
 }
 function pipe(x,y,w,h){
   p(linear(x,y,x+w,y,indigo,'#916066','#ec9f5d','#976567','#71506a','#443051','#211937','#392d4e','#77627a',deep),x,y,x+w,y,x+w,y+h,x,y+h)
   if(w>25){
     l(ink,1.6,x+w*.8,y,x+w*.8,y+h)
     l(top,1.2,x+w*.17,y,x+w*.17,y+h)
     for(let j=15;j<h;j+=28)rivet(x+w*.55,y+j)
   }
   l(tan,1.5,x+w*.23,y,x+w*.23,y+h)
   l('#9bacd3',1,x+w*.9,y,x+w*.9,y+h)
   for(let j=0;j<h-3;j+=28){
     p(cast(x-2,y,x+w+2,y),x-2,y+j,x+w+2,y+j,x+w+2,y+j+5,x-2,y+j+5)
     l(top,1,x+2,y+j+1,x+w*.35,y+j+1)
   }
 }
 function beam(x,y,w,h=20){
   p(cast(x,y,x,y+h),x,y,x+w-5,y,x+w,y+4,x+w,y+h-4,x+w-5,y+h,x,y+h)
   l(tan,1.4,x+3,y+3,x+w-3,y+3)
   l('#b7a3ac',1.4,x+w-3,y+3,x+w-2,y+h-5)
   for(let j=8;j<w-3;j+=22)rivet(x+j,y+h*.52)
 }
 function cable(x,y,u,v,a,b){
   for(let [d,w,color] of [[0,7,ink],[0,3.3,'#825056'],[-1,1.15,top]]){
     c.beginPath();c.moveTo(x+d,y);c.quadraticCurveTo(u+d,v,a+d,b)
     c.lineWidth=w;c.strokeStyle=color;c.stroke()
   }
 }
 function beacon(x,y,h){
   pipe(x-3,y,6,h)
   const glow=c.createRadialGradient(x,y,0,x,y,21)
   glow.addColorStop(0,'#fffbbf');glow.addColorStop(.34,'#ff5f2fb0');glow.addColorStop(1,'#ff371100')
   dot(x,y,21,21,glow);dot(x,y,4,5,'#ffcc64');dot(x,y-1,2.7,3.1,'#fffef2')
 }
 // The flight deck above the old lower observatory.
 c.save();c.translate(0,145)
 const upper=(...q)=>clip(hi,-881,...q)
 if(n===3){
   // Lower elevator truck and maintenance loops.
   cable(15,51,56,240,135,58)
   cable(38,37,67,169,133,38)
   pipe(4,38,35,116)
   pipe(87,41,16,31)
   pipe(128,45,24,28)
   upper(0,-45,226,-45,153,19,151,59,129,59,129,22,100,47,103,59,0,59)
   beam(-15,54,88,23);beam(123,54,35,15);beam(83,66,24,9)
   p(cast(125,72,154,72),128,69,151,69,149,81,142,90,134,90,128,83)
   l(tan,2,132,70,133,81,137,88)
   beam(-9,114,56,15)
   p(cast(1,149,47,149),-5,142,37,142,43,149,42,164,35,170,-5,170)
   l(tan,2,1,144,37,144,41,149);rivet(30,157)
   // Copper conduit exits the bottom of the rock at the receiver.
   upper(1591,-48,1588,-9,1592,2,1593,8,1609,16,1613,42,1621,50,1620,59,1672,59,1672,-48)
   p(linear(1596,14,1667,34,'#f9a374','#d05349','#63264c',indigo,deep),1591,-1,1609,14,1624,46,1635,37,1643,9,1633,19,1632,7,1651,1,1672,6,1672,65,1662,54,1653,33,1619,50,1611,37,1607,16,1593,11)
   l('#db6865',2.4,1593,3,1607,12,1611,30,1621,44)
   p(cast(1627,25,1666,25),1625,25,1643,21,1665,24,1665,38,1648,41,1626,38)
   l(tan,2,1627,27,1643,23,1663,26)
   rivet(1634,32);rivet(1657,32)
   pipe(1639,37,14,31)
 }else{
   // Floor and service rail. The two gold ropes descend into the painted sky.
   upper(0,-48,150,-48,149,-20,107,1,104,10,267,10,267,-15,260,-22,260,-39,282,-41,287,-36,287,-18,280,-14,280,10,297,10,298,18,286,18,287,39,302,39,302,60,0,60)
   p(linear(130,81,150,99,steel,indigo,deep),60,52,88,53,83,100,100,107,165,57,206,57,89,135,25,135,21,71)
   l(tan,2,109,106,165,60,202,60)
   l(ink,2,62,74,62,104,72,112);l(top,1,64,74,64,103,76,112)
   rivet(74,79);rivet(73,101)
   pipe(0,50,48,127);beam(-4,57,307,14);beam(-6,119,108,23)
   beam(-7,155,61,16)
   for(let x of [57,81]){pipe(x-6,139,12,17);rivet(x,148)}
   // Replace the vacant end of the space lift with a suspended counterweight.
   upper(496,-44,515,-44,515,59,496,59)
   for(let i=0;i<5;i++)c.drawImage(hi,496,816,19,36,496,58+i*36,19,36)
   beam(483,222,45,18)
   p(brass(479,0,530,0),483,241,526,241,530,249,530,289,517,300,493,300,479,289,479,250)
   for(let i=0;i<4;i++)beam(476,251+10*i,58,10)
   pipe(496,297,18,13)
   dot(505,313,7,7,tan,ink);dot(505,313,4,4,deep)
   // The visible top half of the wheel and pipe continues below the gate.
   c.save();c.translate(0,66);c.scale(1,-1)
   const drum=[868,33,869,21,874,9,879,-4,890,-16,928,-30,958,-29,973,-25,1079,-14,1132,-42,1205,-49,1295,-55,1317,-42,1312,33]
   upper(...drum)
   shape(drum);c.closePath()
   c.fillStyle=linear(0,33,0,-50,'#09051b00','#26123d85','#0d0924ed')
   c.fill()
   c.restore()
   // A tapering skirt occupies the underside of the pressure vessel.
   p(linear(1300,65,1590,30,'#9d6553','#5b3647','#3c3154',deep),1291,33,1348,1,1672,1,1672,121,1607,138,1431,129,1321,92,1288,65)
   upper(846,-39,1007,-39,1013,-4,1024,-4,1025,-40,1044,-40,1044,-3,1054,-3,1054,-40,1672,-40,1672,60,1330,60,1318,33,867,33,870,18,847,17,845,8,869,8,869,4)
   l(ink,2,1100,33,1178,33,1214,35);l('#926475',1.5,1102,34,1178,34,1214,36)
   for(let x of [1113,1163,1199])rivet(x,38)
   // The underside of the station turns away from the sun.
   c.save();c.translate(0,17);c.scale(1,.78)
   p(linear(1331,62,1494,63,'#bd7458','#74435a',indigo,deep),1284,39,1326,42,1415,75,1532,87,1660,85,1672,122,1432,122,1358,94,1303,73)
   pipe(1450,58,181,70)
   beam(1406,68,265)
   p(linear(1290,56,1510,75,'#fbc072','#ae6652','#744456',indigo,deep),1286,56,1323,53,1410,93,1514,118,1636,117,1636,144,1455,144,1379,125,1323,93)
   p(linear(1296,73,1315,60,deep,indigo,tan),1296,68,1321,51,1346,62,1313,85)
   p(linear(1363,100,1382,83,indigo,deep,steel),1362,118,1386,82,1400,88,1380,126)
   l(ink,2,1423,130,1443,101);l(tan,1.6,1425,130,1445,101)
   l(tan,2,1303,65,1379,120,1456,137)
   for(let i=0;i<5;i++)rivet(1330+i*19,89+i*8)
   beam(1446,123,196,18)
   p(cast(1611,127,1622,189),1612,147,1661,128,1676,113,1679,88,1624,122)
   l(tan,1.5,1621,143,1660,127,1676,112)
   l(ink,2,1481,101,1608,101);l(steel,1,1481,103,1608,103)
   c.restore()
   // Funnel underneath the descending tether.
   beam(1005,35,58,16)
   pipe(1020,50,30,114)
   for(let j=0;j<3;j++)beam(1005+3*j,127+j*14,60-6*j,14)
   p(brass(1020,0,1050,0),1019,169,1050,169,1042,182,1028,182)
 }
 c.restore()
 c.save();c.translate(0,1527)
 const lower=(...q)=>clip(lo,-60,...q)
 if(n===3){
   // Retain the little illuminated cabin and its two beacons from High Blue.
   lower(0,43,159,43,159,31,133,28,130,8,117,1,100,-10,81,-7,57,-2,57,-34,44,-44,43,-62,0,-62)
   lower(1515,43,1514,14,1525,-6,1534,-7,1536,-20,1551,-32,1551,-64,1672,-64,1672,43)
   pipe(-10,-106,50,63)
   p(cast(-7,-106,41,-106),-10,-123,15,-123,32,-117,38,-109,38,-103,-10,-103)
   l(top,2,1,-122,15,-122,29,-117,35,-111)
   beam(-7,-106,52,12);beam(-5,-62,50,10)
   beacon(55,-50,36)
   l(ink,3,42,-27,56,-17);l(tan,1,42,-29,56,-19)
   beacon(143,5,21)
   // A high aqueduct above the falls. The roof line steps up from the moss.
   pipe(1635,-174,47,141)
   pipe(1577,-114,18,40)
   beam(1629,-181,51,14)
   beam(1640,-190,32,12)
   l(ink,2,1650,-194,1650,-188)
   p(cast(1648,-166,1671,-166),1647,-193,1661,-218,1672,-207,1672,-182,1651,-182)
   cable(1596,-88,1623,-48,1644,-153)
   p(linear(1543,-65,1604,-65,'#ffe3ad','#ffa55e','#cd5a49',indigo,deep),1548,-57,1548,-71,1557,-85,1573,-96,1597,-96,1607,-87,1610,-64,1601,-49)
   l(top,2.7,1550,-73,1561,-86,1573,-92,1597,-94)
   beam(1546,-65,69,11)
   p(linear(1605,-64,1659,-64,top,tan,steel,indigo,deep),1603,-34,1602,-66,1615,-86,1631,-93,1672,-93,1672,-53,1634,-53,1628,-34)
   beam(1602,-65,79,12)
   beacon(1585,-151,39)
   l(ink,2,1577,-95,1571,-79,1572,-66)
   l(top,1.5,1579,-95,1574,-78,1574,-66)
   l(ink,2,1638,-91,1622,-78,1619,-64)
   l(top,1.2,1641,-91,1624,-78,1621,-63)
   beam(1596,-42,78,11)
 }else{
   // Service cables hang from two eyelets on a reinforced gantry.
   pipe(2,-162,48,131);pipe(55,-126,25,72)
   lower(0,28,82,28,82,-29,104,13,121,17,143,21,173,20,195,12,223,-60,0,-60)
   beam(-6,-77,245,20)
   beam(-8,-139,73,19)
   p(cast(-5,-170,55,-170),-8,-178,32,-178,48,-162,48,-156,-8,-156)
   beam(-6,-161,60,12)
   beacon(32,-224,48)
   p(brass(102,-119,93,-100),36,-138,54,-143,176,-79,156,-74,48,-122)
   l(top,1.6,50,-141,168,-80);rivet(63,-130);rivet(143,-88)
   for(let x of [97,209])beam(x-13,-62,27,13)
   // Upper shoulder of the orb and cable reaching the ring bolt.
   lower(1206,46,1206,-4,1242,-5,1286,-46,1312,-47,1315,-60,1672,-60,1672,46)
   lower(1051,43,1047,-60,1067,-60,1079,43)
   cable(1059,-55,1063,-277,1274,-205)
   cable(1274,-205,1500,-138,1530,-133)
   pipe(1350,-164,48,121)
   pipe(1501,-126,55,78)
   pipe(1577,-127,95,77)
   beam(1320,-68,122,14)
   p(brass(1326,-162,1427,-162),1321,-143,1348,-180,1364,-186,1390,-186,1413,-178,1430,-144)
   beam(1315,-147,127,17)
   beam(1492,-141,190,25)
   beam(1497,-72,61,14);beam(1574,-72,102,14)
   beam(1567,-101,105,13)
   pipe(1560,-116,9,51)
   l(ink,2.5,1364,-184,1349,-160,1344,-146)
   l(top,1.8,1366,-184,1351,-160,1347,-146)
   l(ink,2.5,1390,-184,1405,-160,1409,-146)
   p(cast(1490,-90,1499,-48),1496,-117,1504,-117,1504,-95,1493,-92,1466,-104,1454,-115)
   l(tan,1.7,1459,-113,1492,-94,1502,-97)
   beacon(1380,-232,47)
   // A narrow hinged boom on the back of the dish.
   p(linear(1195,-126,1200,-97,tan,steel,indigo,deep),1040,-76,1045,-110,1318,-147,1329,-126,1062,-70)
   l(top,2,1047,-107,1319,-145)
   for(let j=0;j<11;j++)rivet(1062+23*j,-100-3*j)
   l(ink,8,1088,-80,1319,-131);l(tan,2,1088,-82,1319,-133)
   for(let j=0;j<6;j++){
     let x=1096+j*36
     p(brass(x,-96-j*7,x+10,-96-j*7),x,-111-j*5,x+6,-112-j*5,x+11,-81-j*8,x+4,-80-j*8)
   }
   p(cast(1027,-85,1085,-85),1035,-90,1049,-104,1077,-99,1085,-80,1079,-62,1065,-57,1041,-60)
   dot(1060,-82,15,15,brass(1044,-67,1075,-67),ink)
   dot(1060,-82,8,8,indigo,ink);rivet(1060,-82)
   beam(1050,-62,20,11)
 }
 c.restore()
 c.restore()
}

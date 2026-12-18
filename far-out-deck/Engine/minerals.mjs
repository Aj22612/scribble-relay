// Edge scenery for the ascent through the mine. Work at the final atlas
// resolution. The adjacent plates share a 205px apron with this drawing.
const night='#09081b', iron='#30233b', rust='#995044', orange='#e5974a', light='#ffe7a2', cool='#a6e7f2'
function kit(c,m,lo,hi){
 const path=q=>{c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])}
 const poly=(col,q,edge=night,w=2)=>{path(q);c.closePath();c.fillStyle=col;c.fill();if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
 const stroke=(col,w,...q)=>{path(q);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 const oval=(x,y,r,h,color,outline=night,width=1.7)=>{
  c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
  if(outline){c.lineWidth=width;c.strokeStyle=outline;c.stroke()}
 }
 const grad=(x,y,u,v,...colors)=>{const g=c.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 const pipe=(x,y,w)=>grad(x-w/2,y,x+w/2,y,night,'#674255',orange,light,rust,iron,'#744253',night)
 const glow=(x,y,r,col)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'d7');g.addColorStop(.22,col+'72');g.addColorStop(1,col+'00')
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 const bolt=(x,y,r=3)=>{oval(x,y,r,r,rust,night,1.4);oval(x-r*.25,y-r*.4,r*.52,r*.36,light,null)}
 function beam(x,y,X,Y,w=10){
  c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
  const d=Math.hypot(Y-y,X-x),r=w*.5
  poly(grad(0,-r,0,r,orange,'#985550','#493044',iron,'#724648'),[0,-r,d,-r,d,r,0,r])
  stroke('#ecad69',1.3,0,-r+1,d,-r+1)
  for(let i=10;i<d-5;i+=23)bolt(i,0,Math.min(w*.2,2.2))
  c.restore()
 }
 function cable(x,y,a,b,d,e,X,Y,w=5,col=rust){
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,X,Y)
  c.strokeStyle=night;c.lineWidth=w;c.stroke()
  c.save();c.translate(0,-1)
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,X,Y)
  c.strokeStyle=col;c.lineWidth=w*.29;c.stroke();c.restore()
 }
 function vent(x,y,w,h){
  const r=w/2
  poly(pipe(x,y,w),[x-r,y+h,x-r,y+8,x-r+6,y,x+r-4,y,x+r,y+5,x+r,y+h])
  for(let j=9;j<h;j+=28){
   stroke(night,4,x-r,y+j,x-2,y+j-1,x+r,y+j)
   stroke(orange,1.4,x-r+1,y+j-2,x-1,y+j-3,x+1,y+j-3)
  }
  oval(x,y+2,r+1,w*.17,grad(x-r,0,x+r,0,rust,light,orange,rust))
  oval(x,y+1,r*.69,w*.09,night,null)
 }
 // Carry just the facing rock or metal around each edge. Keep the
 // underlying film texture at its own scale, even on the tiny rivets.
 function lip(src,q){
  const lower=src===lo,y=lower?1467:0
  const xs=q.filter((v,i)=>i%2===0),x=Math.max(0,Math.min(...xs)-32),W=Math.min(1672,Math.max(...xs)+32)-x
  const H=205
  const canvas=(w,h)=>new c.canvas.constructor(w,h).getContext('2d')
  const a=canvas(W,H),b=canvas(W,H)
  a.translate(-x,-y);a.beginPath();a.moveTo(q[0],q[1])
  for(let j=2;j<q.length;j+=2)a.lineTo(q[j],q[j+1])
  a.closePath();a.fill()
  b.filter='blur(5px)';b.drawImage(a.canvas,0,0);b.filter='none'
  const mask=b.getImageData(0,0,W,H).data
  b.clearRect(0,0,W,H);b.drawImage(src,-x,lower?0:-736)
  const plate=b.getImageData(0,0,W,H),v=plate.data
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const p=(j*W+i)*4,d=lower?j:H-1-j
   const edge=Math.max(0,Math.min(1,d/13))
   const sky=Math.min(1,Math.max(0,(v[p]-4)/10))
   const m=mask[p+3]/255
   v[p+3]=255*Math.min(1,m*1.06)*edge*(sky+(1-sky)*Math.min(1,d/59))
  }
  b.putImageData(plate,0,0);c.drawImage(b.canvas,x,y)
 }
 function stone(src,q,sx,sy,sw,sh,flip=false){
  const X=q.filter((p,i)=>!(i%2)),Y=q.filter((p,i)=>i%2)
  const x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y
  c.save();path(q);c.closePath();c.clip()
  if(flip){c.translate(0,2*y+h);c.scale(1,-1)}
  c.drawImage(src,sx,sy,sw,sh,x,y,w,h);c.restore()
  path(q);c.closePath();c.lineWidth=1.6;c.strokeStyle=night;c.stroke()
 }
 return {poly,stroke,oval,grad,pipe,glow,bolt,beam,cable,vent,lip,stone}
}

// Mount the observatory on the copper service manifold. The deck above
// descends behind the dome, with a return hose and a pair of rocky teeth.
function limb(c,m,lo,hi,k){
 const {poly,stroke,oval,grad,pipe,glow,bolt,beam,cable,vent,lip,stone}=k
 stone(hi,[1308,98,1500,82,1494,171,1463,189,1458,210,1439,238,1425,242,1414,257,1408,250,1401,262,1377,253,1366,233,1349,228,1337,212,1328,209,1316,184],1302,751,199,182,true)
 stroke('#7194b0',2.3,1316,183,1329,209,1338,211,1349,226)
 stroke('#627896',1.55,1347,208,1367,224,1378,246,1398,254)
 stroke(night,3,1456,184,1440,194,1438,215,1426,221,1414,245)
 stroke('#704065',1.5,1444,190,1435,197,1434,212)
 cable(1497,132,1489,213,1391,248,1416,325,7,'#5e4265')
 cable(1506,133,1495,249,1406,204,1422,325,4,'#db8e55')
 beam(1618,98,1618,174,18)
 beam(1593,116,1648,182,10)
 lip(hi,[1286,0,1672,0,1672,151,1647,153,1623,148,1616,144,1597,150,1579,144,1552,145,1534,150,1511,166,1486,152,1479,167,1461,180,1443,177,1428,183,1414,164,1381,197,1358,171,1336,176,1318,160,1290,115])
 beam(1616,151,1672,151,12)
 // Crown of the lower relay. The conduits dive beneath its outer band.
 cable(1649,1180,1623,1321,1591,1233,1550,1452,7,'#865960')
 cable(1651,1180,1640,1310,1577,1282,1564,1444,4,orange)
 beam(1656,703,1656,1420,18)
 beam(1614,657,1656,812,12);bolt(1656,813,5)
 for(let y=805;y<=1155;y+=64)beam(1643,y,1672,y,9)
 cable(1652,848,1534,996,1645,1051,1649,1180,6,orange)
 for(let j=0;j<4;j++)beam(1643,1187+j*64,1672,1187+j*64,9)
 vent(1617,1344,28,115)
 vent(1645,1372,15,101)
 const skin=grad(1450,1411,1672,1515,'#554868','#a55842','#ebac52','#87413c','#3d2544',night)
 poly(skin,[1452,1470,1461,1459,1492,1442,1511,1439,1549,1416,1576,1411,1590,1392,1635,1387,1672,1377,1672,1552,1551,1517,1497,1497],night,3)
 for(let i=0;i<5;i++){
  const x=1473+i*43
  stroke(night,3,x,1473-16*i,x+19,1457-15*i,x+55,1439-12*i)
  stroke('#efb26d',1.4,x+3,1474-16*i,x+19,1459-15*i,x+54,1441-12*i)
 }
 poly(grad(1538,1398,1582,1482,night,'#382d48','#6e5770',iron,night),[1452,1469,1460,1458,1501,1446,1590,1430,1672,1424,1672,1493,1596,1481,1511,1474])
 stroke(cool,2.5,1458,1461,1497,1447,1582,1432,1672,1425)
 for(let i=0;i<7;i++)bolt(1482+i*30,1460-3.8*i,3.4)
 lip(lo,[1448,1467,1672,1467,1672,1672,1448,1672])
 stroke(night,6,1453,1467,1570,1467,1672,1467)
 stroke(cool,1.4,1454,1466,1570,1466,1672,1466)
}

// Broken gantry on the western face. The antenna on the opposite side
// rests on the same rock as the ore crane, just above its upper track.
function quarry(c,m,lo,hi,k){
 const {poly,stroke,oval,grad,pipe,glow,bolt,beam,cable,vent,lip,stone}=k
 beam(189,156,189,245,11)
 beam(232,150,231,209,9)
 beam(191,235,231,197,8)
 beam(185,194,231,197,7)
 beam(191,182,211,211,5)
 cable(219,202,223,246,185,235,186,279,5,'#7e5256')
 cable(198,207,195,243,163,232,174,252,3,'#c2957c')
 stone(m,[0,126,134,115,159,135,146,174,123,187,126,203,111,227,89,247,82,236,70,234,40,209,14,211,0,218],1108,978,142,114)
 stroke('#7b617a',1.8,155,138,138,175,116,189,112,218,89,242)
 lip(hi,[0,0,262,0,262,138,239,148,239,193,186,196,178,186,157,184,126,199,93,191,54,183,0,191])
 beam(183,197,239,197,10)
 cable(286,118,284,193,315,191,323,238,4,"#8b5963")
 cable(324,120,326,150,318,182,323,238,5,"#7f5860")
 beam(319,223,331,223,9)
 beam(484,117,484,188,10);beam(503,117,503,174,8)
 beam(483,188,506,157,7);beam(475,151,511,151,10)
 cable(488,179,459,210,500,254,461,294,5,"#6d5261")
 cable(497,175,501,198,490,203,497,225,4,"#ab7752")
 bolt(484,151,3);bolt(503,151,3)
 glow(312,159,100,"#00424f");glow(396,164,118,"#002333")
 cable(323,231,301,268,344,250,334,237,7,orange)
 bolt(323,223,3)
 // The drill beacon uses the same bolted triangular feet as the crane.
 beam(1388,197,1588,190,11)
 beam(1404,202,1588,266,10)
 beam(1500,194,1500,230,7)
 beam(1452,217,1496,195,6)
 cable(1437,195,1455,247,1533,243,1557,194,4,'#775066')
 beam(1402,155,1402,192,22)
 stone(m,[1595,90,1672,89,1672,236,1631,252,1612,246,1586,269,1581,245,1566,235,1569,203,1542,193,1539,153],1114,986,119,112)
 lip(hi,[1359,0,1672,0,1672,177,1656,192,1634,162,1611,192,1586,191,1541,173,1524,180,1503,201,1476,175,1456,190,1410,193,1360,190])
 beam(1382,191,1432,191,12)
 bolt(1391,191);bolt(1424,191)
 // Crown the lower tunnel with a ridge of hand-cut basalt. Use the
 // mineral face from this very tunnel, not a scaled-up distant asteroid.
 stone(lo,[0,1446,36,1432,58,1432,66,1422,82,1426,101,1405,127,1394,148,1399,159,1413,177,1416,190,1430,204,1438,217,1472,209,1501,195,1524,19,1513,0,1524],0,6,199,108)
 stroke(cool,2.2,81,1426,102,1406,126,1395,147,1400,158,1413,175,1418,191,1431)
 stroke('#84769b',2.3,69,1430,44,1446,33,1458,13,1466)
 stroke('#363353',2,92,1435,111,1417,131,1412,142,1414)
 stroke(night,3,107,1466,116,1458,122,1443,148,1430,153,1413)
 stroke('#89bcca',1.6,124,1442,146,1427)
 lip(lo,[0,1485,43,1478,53,1490,86,1484,99,1487,126,1467,231,1467,244,1481,283,1511,295,1672,0,1672])
 vent(1396,1381,25,107)
 vent(1371,1424,10,144)
 beam(1380,1439,1412,1439,8)
 cable(1397,1405,1460,1374,1405,1497,1503,1478,5,'#99605e')
 stone(m,[1485,1475,1519,1456,1524,1439,1540,1440,1556,1415,1590,1412,1598,1394,1615,1402,1626,1380,1672,1357,1672,1536,1554,1522,1521,1516],1109,980,142,109,true)
 stroke(cool,2.6,1486,1476,1519,1457,1525,1440,1541,1441,1557,1416,1589,1413)
 stroke('#69819c',2,1510,1485,1538,1468,1543,1453,1567,1437)
 stroke(night,3,1593,1414,1573,1449,1575,1461,1560,1470)
 lip(lo,[1342,1473,1437,1467,1544,1467,1564,1483,1577,1477,1596,1491,1617,1479,1636,1483,1672,1470,1672,1672,1342,1672])
}

// The crossing. A seam of cold quartz sits in front of the burnt strata.
// Lower down, the same mineral blooms that light the cave climb the wall.
function crossing(c,m,lo,hi,k){
 const {poly,stroke,oval,grad,pipe,glow,bolt,beam,cable,vent,lip,stone}=k
 cable(23,110,90,139,39,171,58,231,6,'#7a5e6f')
 lip(hi,[0,0,209,0,208,180,129,178,109,163,89,153,67,132,51,152,39,157,0,193])
 beam(14,174,59,174,9)
 bolt(20,174);bolt(51,174)
 // Slip the hot blade over the crag, following each blue crystal edge.
 lip(hi,[1259,0,1672,0,1672,160,1653,166,1632,173,1610,177,1582,195,1572,185,1533,195,1522,188,1508,183,1468,171,1442,196,1430,184,1410,192,1382,168,1306,173,1274,143])
 stroke('#718097',1.6,1616,173,1636,168,1654,159,1672,155)
 stroke('#f1ae75',1.6,1612,179,1623,176,1645,170,1649,167)
 stroke('#6f4159',1.7,1598,189,1636,178,1648,178)
 // Follow the mushrooms' offset trail up from the joint in the cave.
 stone(m,[0,1402,43,1386,64,1394,69,1406,91,1412,108,1430,108,1446,118,1458,114,1491,92,1522,0,1522],0,668,66,123)
 stone(lo,[45,1400,66,1394,88,1407,105,1427,116,1452,115,1484,75,1479,44,1444],85,9,27,56,true)
 lip(lo,[0,1488,10,1480,11,1467,108,1467,117,1475,121,1486,157,1500,218,1519,242,1546,249,1672,0,1672])
 for(const [x,y,r] of [[56,1469,11],[47,1453,7],[63,1443,5],[51,1438,3],[44,1427,4],[37,1418,2]]){
  stroke('#247787',2,x,y,x+1,y+r*.96)
  poly(grad(x,y-r,x,y,'#8df5a7','#22b691','#05686c'),[x-r,y,x-r*.55,y-r*.75,x,y-r*.9,x+r*.73,y-r*.52,x+r,y,x,y+r*.25],night,1)
  stroke('#b6ffc0',1.4,x-r*.43,y-r*.55,x,y-r*.79)
  glow(x,y,r*2.1,'#33e574')
 }
 stone(m,[1469,1497,1481,1474,1493,1469,1496,1456,1524,1435,1543,1414,1581,1424,1597,1451,1672,1441,1672,1557,1474,1557],1127,1010,127,107,true)
 stroke('#f9dc89',1.9,1473,1491,1485,1474,1495,1468,1497,1456,1519,1440)
 lip(lo,[1438,1511,1482,1478,1516,1467,1580,1467,1613,1470,1632,1467,1672,1467,1672,1672,1438,1672])
}

// The derelict ship. Finish the copper arch on the garden side, then
// bring the two cut chimneys and the conning tower up out of its hull.
function garden(c,m,lo,hi,k){
 const {poly,stroke,oval,grad,pipe,glow,bolt,beam,cable,vent,lip,stone}=k
 // The arch is partly buried behind the overhanging cliff.
 c.save();c.translate(119,241);c.rotate(-.42)
 for(const [r,col,w] of [[118,night,35],[118,'#402938',31],[126,'#a35e46',13],[132,'#efbd7a',2],[119,night,2],[108,'#75505c',3]]){
  c.beginPath();c.arc(0,0,r,-1.32,1.96);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=0;i<9;i++){
  const a=i*.29-.65,u=Math.cos(a),v=Math.sin(a)
  stroke(night,2,103*u,103*v,132*u,132*v);bolt(125*u-3*v,125*v+3*u,2.6)
 }
 c.restore()
 lip(hi,[0,0,284,0,287,195,207,192,168,176,112,193,106,190,99,166,82,154,60,169,0,177])
 // Foreground leaves overlap the buried end of the rim.
 c.save();c.beginPath();c.moveTo(0,217);c.lineTo(71,230);c.lineTo(86,204);c.lineTo(88,236);c.lineTo(110,227);c.lineTo(128,252);c.lineTo(185,278);c.lineTo(198,331);c.lineTo(226,335);c.lineTo(285,401);c.lineTo(0,401);c.clip()
 c.drawImage(m,0,0,1672,1672);c.restore()
 stone(hi,[1491,165,1551,125,1672,91,1672,350,1631,354,1610,366,1601,336,1597,327,1594,297,1566,272,1544,271,1545,249,1527,240,1514,212,1482,203],1501,689,171,245)
 stroke('#8ca6bb',1.7,1482,202,1514,211,1527,240,1544,247,1545,270,1569,270)
 stroke("#374967",3,1546,249,1568,242,1582,221,1589,194)
 stroke("#858799",1.3,1548,248,1568,240,1573,231)
 stroke("#363259",2,1596,294,1617,278,1632,259,1633,243)
 lip(hi,[1402,0,1672,0,1672,165,1640,175,1611,174,1586,190,1561,172,1528,185,1512,183,1450,199,1406,177])
 // The copper pipes poke above the old quay with a disused cable between.
 cable(208,1399,269,1428,296,1411,323,1331,6,'#7b5e4b')
 cable(232,1375,251,1445,302,1439,320,1366,4,'#a05c37')
 vent(239,1369,35,116)
 vent(310,1314,30,171)
 beam(218,1472,259,1472,10);beam(288,1471,334,1471,12)
 beam(219,1410,260,1410,11)
 beam(290,1336,331,1336,11)
 lip(lo,[0,1498,33,1472,52,1467,144,1467,161,1478,226,1472,262,1472,284,1467,352,1467,360,1672,0,1672])
 // Commander’s cupola and signal mast.
 vent(1438,1393,10,92)
 vent(1460,1420,5,73)
 vent(1383,1352,9,101)
 poly(grad(1354,1426,1415,1466,'#fb9266','#ad4337','#5d2530',night),[1348,1473,1358,1446,1377,1431,1399,1423,1409,1436,1416,1473,1371,1489])
 stroke('#fff4ad',2.4,1349,1470,1359,1446,1377,1432,1398,1424)
 stroke(night,3,1359,1464,1379,1443,1400,1435)
 bolt(1392,1451);bolt(1378,1456)
 stroke("#ab5644",2,1365,1469,1388,1460,1412,1456)
 glow(1383,1352,29,'#ff620d');oval(1383,1352,3,3,light,null)
 stone(lo,[1482,1472,1497,1446,1523,1438,1541,1438,1556,1422,1586,1426,1600,1400,1604,1367,1633,1331,1672,1300,1672,1553,1593,1534,1535,1506,1513,1516],1576,6,96,159,true)
 stroke('#9b85a1',2.2,1485,1468,1498,1446,1523,1440,1543,1440,1556,1424,1586,1427)
 stroke('#343149',3,1601,1400,1614,1390,1619,1373,1629,1369,1654,1321)
 lip(lo,[1275,1467,1505,1467,1521,1483,1546,1499,1574,1485,1587,1477,1622,1482,1647,1469,1672,1473,1672,1672,1275,1672])
}
export function minerals(c,n,m,lo,hi){
 if(n<7||n>10)return
 c.save()
 c.lineCap=c.lineJoin='round'
 try{[limb,quarry,crossing,garden][n-7](c,m,lo,hi,kit(c,m,lo,hi))}
 finally{c.restore()}
}

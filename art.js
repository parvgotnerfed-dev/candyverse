// All scenery and characters are drawn in world coordinates.
let c,t=0,night=false,area=0,festival=false,seed=1;
const ink='#583249',brown='#8d4956',white='#fffdf0',colors=['#ff5676','#ff954c','#ffdb4c','#87df72','#42dcd4','#5994fc','#b779ff'];
const {sin,cos,PI,abs,min,max,round,hypot}=Math, tau=2*PI;
let rand=()=>((seed=seed*16807%2147483647)/2147483647);
function at(x,y,s,fn,a=0,sy=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);fn();c.restore()}
function paint(f,l,w){if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke()}}
function oval(x,y,r,h,f,l,w=4,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,tau);paint(f,l,w)}
function dot(x,y,r,f,l,w){oval(x,y,r,r,f,l,w)}
function box(x,y,w,h,r,f,l,b=4){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l,b)}
function path(d,f,l,b=4){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=b;c.stroke(p)}}
function line(x,y,X,Y,l,w=4){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,l,w)}
function grad(y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function txt(v,x,y,size,col=ink,stroke,w=4){c.fillStyle=col;c.font='bold '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.strokeText(v,x,y)}c.fillText(v,x,y)}
function star(x,y,r,col,l,w=3,n=5,q=.58){c.beginPath();for(let i=0;i<n*2;i++){let a=i*PI/n,b=i%2?r*q:r;c.lineTo(x+b*sin(a),y-b*cos(a))}c.closePath();paint(col,l,w)}
function shine(x,y,r){star(x,y,r,white,null,0,4,.3)}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
function shadow(x,y,r){oval(x,y,r,r*.22,'#62264c29')}
function berry(x,y,s,a=0){at(x,y,s,()=>{
 path('M0 29 C-10 29 -40 -10 -17 -19 Q0 -25 17 -19 C40 -10 10 29 0 29','#ff4764','#a33655',3);
 path('M-2 -16 Q-8 -33 -24 -24 L-14 -18 -20 -11 Q-8 -10 -2 -15 Q8 -5 18 -14 L12 -18 20 -25 Q8 -27 2 -20 L2 -29 -4 -29Z','#74cd72','#417966',2.5);
 for(let i=-1;i<2;i++)oval(i*12,-4,1.9,3,'#fff596');oval(-6,8,2,3,'#ffda8e');oval(6,8,2,3,'#fff596')
},a)}
function candy(x,y,s,col,a=0,kind=0){at(x,y,s,()=>{
 for(let d of [-1,1])at(0,0,d,()=>{path('M12 0 L31 -14 Q36 -16 35 -6 L40 0 35 6 Q36 17 31 14Z',col,ink,3);line(21,0,30,0,'#ffffffb0',3)},0,1);
 dot(0,0,20,col,ink,3.4);oval(-7,-10,7,3,'#ffffffbb',null,0,-.5);
 if(kind===1)star(1,1,11,white);if(kind===2)dot(0,1,8,null,white,4);if(kind===3)box(-7,-6,14,14,3,white)
},a)}
function flower(x,y,s,col=white){at(x,y,s,()=>{for(let i=0;i<5;i++)dot(7*sin(i*tau/5),7*cos(i*tau/5),5.7,col);dot(0,0,4.5,'#ffb839')})}
function face(x,y,s,mood='smile',blink=false){at(x,y,s,()=>{
 for(let d of [-1,1]){
 oval(d*30,9,9,5,'#ff92a0');
 if(blink||mood==='joy')at(d*21,0,1,()=>path('M-5 2 Q0 -6 5 2',null,ink,3.3));
 else{oval(d*21,-1,5,7,ink);dot(d*21-1,-4,1.65,'#fff')}
 }
 if(mood==='sad')path('M-5 9Q0 4 5 9',null,ink,3);
 else if(mood==='talk'||mood==='joy')path('M-6 4 Q0 6 6 4 Q4 19 0 15 Q-5 15 -6 4','#f4777b',ink,2.7)
 else path('M-7 5 Q-5 11 0 6 Q5 11 7 5',null,ink,2.9)
})}
function actor(type,x,y,scale=1,dir=1,walking=false,mood='smile',portrait=false){
 let phase=t*12,step=walking?sin(phase):0,bob=walking?abs(step)*6:sin(t*3+type)*2.1;
 let fur=[white,'#fff2ec','#86edbc','#ffdd67','#c4b7ff','#e2e3ff'][type],edge=ink;
 if(!portrait)shadow(x,y,54*scale);
 at(x,y,scale*dir,()=>{
 if(type===5){
 at(0,-75+bob*2,1,()=>{
 path('M-43 29 C-78 29 -76 -16 -49 -15 C-46 -52 -1 -66 18 -37 C43 -46 51 -20 49 -14 C77 -13 79 27 48 28 Q28 44 7 31 Q-19 46 -43 29Z',grad(-54,90,'#fff','#d4ddff','#baa5f5'),edge,4);
 star(32,-29,13,'#ffdd6b',ink,3);face(0,-1,1,mood,sin(t*2.4)>.984);
 if(mood==='sad')oval(22,11,3,6,'#68c6ff');
 });return}
 if(type===0)at(-22,-29,1,()=>{path('M-5 13 Q-44 10 -41 -14 Q-39 -28 -28 -20 L-20 -6 4 -5','#ffad52',ink,4);line(-33,-4,-25,-9,white,6)},-.2+sin(t*4)*.13);
 if(type===2)path('M-10 -11 Q-62 -6 -67 -36 Q-44 -27 -30 -57Z',fur,edge,4);
 for(let d of [-1,1])oval(d*17+step*d*7,-9-7*max(d*step,0),13,9,fur,edge,4);
 at(0,-bob,1,()=>{
 box(-32,-62,65,49,22,type===0?'#3ebbbb':type===1?'#ff7a92':type===3?'#ff8c50':fur,edge,4);
 if(type===0){line(-21,-52,20,-19,'#994d47',7);box(5,-37,23,19,6,'#ffbc55',edge,3);dot(17,-29,2,edge)}
 else oval(0,-30,17,11,'#fff5ca');
 for(let d of [-1,1])oval(d*32,-37+d*step*6,9,13,fur,edge,3.4,d*.38);
 at(2,-82,1,()=>{
 if(type===1)for(let d of [-1,1])at(d*22,-28,1,()=>{oval(0,-28,13.5,32,fur,edge,4);oval(0,-28,7,23,'#ffa0af')},d*.21);
 if(type===0)for(let d of [-1,1])at(0,0,d,()=>{
 path('M13 -30 Q24 -51 38 -53 Q45 -53 46 -16Z',d===1?'#ffb361':white,edge,4);path('M25 -32 L38 -44 39 -25Z','#ff9290')
 },0,1);
 if(type===2)for(let j=0;j<3;j++)oval(-38+j*15,-23-j*6,11,15,'#ffc550',ink,4,-.6);
 if(type===4)for(let d of [-1,1]){dot(d*36,-28,15,fur,edge);dot(d*36,-28,8,'#f397b1')}
 let head='M-52 1 C-52 -26 -32 -41 0 -41 S52 -26 52 1 C55 45 -55 45 -52 1Z';
 path(head,fur);c.save();c.clip(new Path2D(head));
 oval(2,37,54,11,'#ad486121');
 if(type===0){oval(26,-35,23,32,'#ffba63');oval(4,-40,15,21,'#ffba63')}
 if(type===4)oval(0,15,35,20,'#fff1e3');
 c.restore();path(head,null,edge,4);
 if(type===0)for(let d of [-1,1])for(let k of [0,1])line(d*43,7+k*7,d*55,4+k*11,ink,2.7);
 if(type===1)berry(31,-33,.65,.35);
 if(type===3){path('M-24 -35 L-28 -50 C-51 -57 -37 -81 -17 -74 C-7 -92 18 -84 20 -73 C45 -78 45 -53 29 -48 L26 -34Z',white,ink,4);line(-24,-48,24,-48,'#ecbebb',3)}
 if(type===4)star(-34,-25,13,'#fff34c',brown,3);
 face(5,2,.99,mood,sin(t*2.2+type*2)>.988);
 if(type===3)oval(5,10,9,5,'#ff992e',brown,2.7)
 },step*.05)
 })
 },0,scale)
}
function cloud(x,y,s,col,shadowColor){at(x,y,s,()=>{
 let d='M-79 21 C-110 17 -101 -22 -68 -15 C-71 -41 -40 -52 -22 -36 C-8 -77 58 -62 48 -22 C86 -38 102 14 72 20 Q56 30 30 24 Q4 40 -25 25 Q-54 36 -79 21Z';
 path(d,grad(-50,85,col,col,shadowColor));oval(-13,-37,17,6,'#ffffff55',null,0,-.68)
})}
function sky(){
 box(-500,0,2280,800,0,night?grad(0,430,'#312969','#724db9','#fc8bc0'):grad(0,425,'#74dbff','#a5f0ff','#fff4cb'));
 let x=area===4?920:775;
 glow(x,130,119,night?'#ffdf9188':'#fffcdcaa');dot(x,130,49,'#fff192');if(night)dot(x+19,111,42,'#573f9a');
 seed=46;
 for(let i=0;i<110;i++){let x=rand()*1800-250,y=rand()*360; if(night||i<19)shine(x,y,rand()*5+1)}
 for(let j=0;j<12;j++)cloud(-450+j*211+rand()*55,110+rand()*155,.68+rand()*.82,night?'#a078ec':j%2?'#fff9eb':'#ffdfec',night?'#5447ad':j%2?'#ffe8b9':'#ffa6d1');
 if(area===4&&festival)for(let j=0;j<7;j++){
 c.beginPath();c.arc(640,460,390-21*j,PI,tau);paint(null,colors[j],23);
 c.beginPath();c.arc(640,460,397-21*j,PI,tau);paint(null,'#ffffff77',4)
 }
 seed=975;
 for(let i=0;i<17;i++){
 let x=i*139-450,y=245+rand()*118;
 at(x,y,1,()=>{
 path('M-130 210 L-54 32 Q0 -62 54 32 L130 210Z',night?['#6753b0','#885bbd','#7453ae'][i%3]:['#a5c1fb','#ffaec8','#bfadfa'][i%3]);
 path('M-66 54 L-54 32 Q0 -62 54 32 L67 55 Q52 77 33 54 Q13 88 -10 58 Q-27 44 -36 66 Q-55 80 -66 54',night?'#c295ec':'#fff7e9')
 })}
 for(let i=-3;i<11;i++)oval(i*160,442,164,96+rand()*60,night?i%2?'#565ab6':'#4e50a0':i%2?'#62daba':'#72e3c0');
}
function bush(x,y,s,hue=0){
 let p=(night?[['#6941a9','#359ec1','#60ded9'],['#7141aa','#aa61dc','#ee8aff'],['#3d388f','#6e69de','#b28bfd']]:[['#439e89','#64d394','#aff480'],['#c8679d','#ff91bd','#ffcecf'],['#4d9fb2','#67d7c3','#bdffac']])[hue];
 at(x,y,s,()=>{
 for(let j=-2;j<=2;j++){
 let X=j*21,Y=abs(j)*10;
 dot(X,Y,26,p[0]);dot(X,Y-5,24,p[1]);oval(X-5,Y-21,9,4,p[2],null,0,-.5)
 }
 for(let i=0;i<9;i++)oval(rand()*88-44,rand()*24-5,4,7,p[2],null,0,rand()*2-1)
 })
}
function lolly(x,y,s,col,a=0){at(x,y,s,()=>{
 box(-6,-110,12,113,6,white,brown,3);dot(0,-111,40,col,brown,3);
 c.beginPath();for(let i=0;i<=160;i++){let r=35*i/160;c.lineTo(r*cos(i*.095),-111+r*sin(i*.095))}paint(null,white,6);
 oval(-19,-132,9,4,'#ffffffcc',null,0,-.69);
 path('M0 -67 Q-31 -87 -21 -56 Q-19 -50 0 -64 Q30 -47 22 -72 Q19 -80 0 -67','#ff7198',brown,3);dot(0,-66,6,'#ff94ac',brown,2)
 },a)}
function tree(x,y,s,flavor=0){
 at(x,y,s,()=>{
 shadow(0,0,108);
 let trunk='M-47 0 Q-10 -48 -37 -211 L31 -211 Q17 -52 45 0 Q21 12 -47 0Z';
 path(trunk,'#fff1ce');c.save();c.clip(new Path2D(trunk));for(let j=0;j<6;j++)line(-50,-j*42+28,50,-j*42-22,flavor===2?'#ad6361':'#ff7a89',21);c.restore();path(trunk,null,brown,4);
 let [hi,base,low,edge]=(night?[['#ffc1ef','#de69cb','#ad49c2','#513787'],['#8ceaea','#529ada','#745bcc','#40368c'],['#f69cc9','#bb63cc','#924285','#472e84']]:[['#ffdddb','#ff94bb','#ed6096','#b74070'],['#ddff98','#7be2a9','#4bc498','#368673'],['#ffce86','#f69b6d','#ce675f','#993e56']])[flavor];
 let shape='M-53 -173 C-103 -135 -148 -188 -127 -223 C-172 -256 -143 -320 -105 -318 C-114 -358 -55 -384 -35 -363 C-8 -408 58 -390 64 -352 C107 -362 138 -320 119 -285 C169 -260 142 -196 108 -198 C102 -151 57 -145 26 -166 Q-14 -132 -53 -173Z';
 path(shape,low,edge,5);c.save();c.clip(new Path2D(shape));at(0,-26,1,()=>path(shape,grad(-360,185,hi,base)));
 for(let i=0;i<50;i++){let x=rand()*250-125,y=-392+rand()*210;oval(x,y,8,4,i%2?hi:low,null,0,rand()*3)}
 c.restore();
 for(let [X,Y] of [[-87,-298],[24,-325],[76,-218],[-22,-240]])berry(X,Y,.75,.45*sin(X));
 flower(-63,-212,1.15);flower(85,-292,1.4);flower(-37,-340,1.25,'#fff195');
 for(let d of [-1,1]){line(94*d,-189,94*d,-120,edge,3);dot(94*d,-118,5,'#ffde58',brown,2)}
 })
}
function fence(x,y,n){
 at(x,y,1,()=>{
 for(let i of [-48,-22])box(-4,i,n*51,16,6,'#ffc58d','#ae655c',3);
 for(let i=0;i<=n;i++){let X=i*50;box(X-13,-74,28,81,12,grad(-75,85,'#fff4c1','#ffa97c'),'#ad605b',3);dot(X,-42,3,'#bc7364')}
 })
}
function meadow(){
 seed=421;
 box(-500,394,2280,410,0,night?grad(394,420,'#60b8bb','#7164be','#423d9e'):grad(394,420,'#c8f277','#b6ea81','#7cd997'));
 for(let i=-5;i<=18;i++)bush(i*88,378+rand()*19,1.3,i%3===0?2:0);
 let turf=night?'#75c6c4':'#6cca82';
 for(let i=0;i<350;i++){
 let x=rand()*2050-400,y=410+rand()*390;oval(x,y,5,2,i%2?turf:'#ffffff72');
 if(!(i%4)){line(x,y,x+5,y-7,turf,3);line(x-3,y,x-6,y-5,turf,3)}
 }
 let p='M-450 545 Q-80 474 320 553 T915 523 Q1240 450 1760 563';
 path(p,null,night?'#5049a4':'#9ed676',172);path(p,null,night?'#b593cd':'#fff2bd',157);path(p,null,night?'#a181cb':'#ffdda2',143);
 for(let i=0;i<110;i++)oval(rand()*2000-320,494+rand()*75,rand()*14+3,rand()*4+2,i%3?'#fff7dd5e':'#c870732c');
 for(let i=0;i<80;i++){let x=rand()*1820-300,y=i%2?648+rand()*104:408+rand()*37;flower(x,y,rand()*.6+.34,[white,'#ff79a1','#ffe466'][i%3])}
}
function edge(){
 seed=342;
 for(let i=-5;i<20;i++){
 let x=i*93,y=738+sin(i*1.2)*18;
 bush(x,y,1.4+rand()*.56,i%4===0?1:2);
 for(let j=0;j<3;j++){let X=x-42+rand()*91,Y=y+rand()*28;
 if(i%3===1)berry(X,Y,.78,rand()-.5);else flower(X,Y,1+rand()*.5,j%2?'#ffdf74':white)}
 }
 for(let i=-6;i<22;i++)bush(i*85,802+rand()*25,1.6,0)
}
function grove(){
 fence(-130,449,8);fence(930,437,11);
 for(let i=0;i<9;i++)if(i!==5)lolly(i*210-228,422,.7+rand()*.42,colors[i%7],sin(i)*.22);
 tree(-78,482,1.15,1);tree(222,445,1.04);tree(1035,400,.84,1);tree(1358,453,1.2);
 bush(94,456,1.18);bush(1160,422,1.2,1);bush(850,425,1.02);
 lolly(9,493,1.07,colors[6],-.12);lolly(1210,452,1.13,colors[0],.25);
}
function water(x,width,soda=false){
 at(x,0,1,()=>{
 let p='M0 335 Q-34 441 10 568 T-32 900';
 path(p,null,night?'#654294':'#71b881',width+53);path(p,null,'#bd7569',width+36);path(p,null,'#f8bd8d',width+16);
 path(p,null,soda?grad(345,455,'#55e9eb','#4481e6','#83eeef'):grad(345,455,'#b97453','#864044','#b86050'),width);
 for(let j=0;j<60;j++){let x=(rand()-.5)*(width-65),y=388+rand()*400;oval(x,y,rand()*20+4,rand()*3+1,'#fff5c74d')}
 if(!soda){
 path('M-215 362 L-158 243 Q-144 212 -95 218 L115 218 Q159 219 173 269 L211 364Z','#ad5f5d',brown);
 box(-162,216,326,65,28,'#ffcc9c',brown,4);
 path('M-148 228 Q-10 196 148 228 L154 257 Q92 284 12 254 Q-35 282 -96 251 Q-169 270 -148 228','#fff2cd',brown,4);
 path('M-128 373 Q-92 325 -105 239 Q0 205 106 239 Q94 310 131 373Z',grad(225,150,'#844046','#cc8055','#995050'),brown,4);
 for(let i=0;i<9;i++)oval(-130+i*32,372+rand()*18,35,17,'#ffe4b5')
 }
 })
}
function burger(x,y,s){
 at(x,y,s,()=>{
 shadow(0,0,186);
 box(-147,-142,294,142,37,'#ffda89',brown,5);
 for(let i of [-93,93]){dot(i,-60,32,brown);dot(i,-60,27,night?'#fff17d':'#87e7ed');line(i,-85,i,-36,brown);line(i-26,-60,i+26,-60,brown)}
 box(-39,-85,78,90,[34,34,4,4],'#df6b49',brown,5);dot(20,-31,6,'#ffe175',ink,3);
 box(-166,-161,332,58,26,'#944343',ink,5);
 path('M-163 -175 L-159 -137  -98 -138 -57 -110 -32 -138 54 -138 98 -106 123 -138 160 -138 160 -177Z','#ffcd39',brown,4);
 for(let i=-3;i<=3;i++)oval(i*47,-167,36,22,'#81df6f','#458566',4);
 box(-156,-207,312,38,20,'#fe6458',brown);
 path('M-163 -193 C-168 -341 168 -341 163 -193Z',grad(-302,112,'#ffe195','#ff9c46'),brown,5);
 for(let i=0;i<20;i++)oval(sin(i*13)*119,-216-rand()*51,8,3,white,null,0,i*.41);
 line(0,-305,0,-368,brown,6);path('M2 -372L64 -351 2 -331Z','#ff536d',brown,3)
 })
}
function pizza(x,y,s){at(x,y,s,()=>{
 shadow(0,0,105);box(-6,-172,12,167,5,'#ffda98',brown,3);
 path('M-132 -128 L58 -227 Q112 -187 134 -122 L55 -126 Q53 -76 39 -101 L35 -126 -61 -126 Q-68 -83 -78 -126Z','#ffdd56',brown,4);
 path('M58 -219 Q113 -185 130 -127',null,brown,29);path('M58 -219 Q113 -185 130 -127',null,'#f39953',21);
 for(let [x,y] of [[-53,-145],[42,-185],[75,-146],[7,-152]])oval(x,y,17,10,'#ff594e','#b94c48',2);
 box(-95,-43,190,44,13,'#ffe3ae',brown,4);
 for(let i=-4;i<=4;i++)box(i*20-10,-42,20,24,6,i%2?'#ff6175':white)
},0)}
function palace(x,y){
 at(x,y,1,()=>{
 shadow(0,0,218);
 for(let d of [-1,1])at(155*d,0,1,()=>{
 box(-53,-187,106,193,12,'#ffcae7',brown,5);
 path('M-70 -177 L0 -306 70 -177Z','#b487ff',brown,5);
 star(0,-306,21,'#ffcf58',brown);box(-18,-144,36,57,17,'#fff799',brown,4)
 });
 box(-110,-209,220,218,15,'#fff1cc',brown,5);
 path('M-121 -201 L0 -300 121 -201Z','#ff7daa',brown,6);
 star(0,-277,32,'#ffdc61',brown,4);box(-57,-127,114,138,[55,55,5,5],festival?'#fffca4':'#ad68bf',brown,5);
 for(let j=0;j<7;j++)dot((j-3)*29,-164,12,festival?colors[j]:'#fff',brown,3)
 })
}
function sign(x,y,side){
 at(x,y,side,()=>{shadow(0,0,45);box(-9,-91,18,91,4,'#df8d62',brown);path('M-46 -96 H25 L53 -65 25 -35 H-46Z','#ffc877',brown,4);path('M-24 -66H24M5 -83L24 -66 5 -49',null,white,9)},0,1)
}
function cave(x,y){
 at(x,y,1,()=>{
 path('M-152 0 Q-145 -93 -110 -135 Q-108 -206 -34 -213 Q10 -280 86 -204 Q116 -180 113 -135 Q159 -67 154 0Z',grad(-228,218,'#cd9afe','#755bb1'),ink,5);
 path('M-88 0 Q-92 -164 0 -161 Q91 -155 88 0Z',grad(-158,158,'#392664','#704291'),ink,5);
 for(let i=0;i<5;i++)star(i*48-96,-201+abs(i-2)*23,14,night?'#fff872':'#fff2d0',brown,3);
 for(let d of [-1,1])at(d*94,0,d,()=>{path('M0 0L-18 -48 0 -86 18 -42 13 -18 35 -64 48 -44 40 0Z','#69d8f9',ink,3);line(0,-70,4,-15,white,4)},0,1)
 })
}
function scenery(){
 sky();meadow();
 if(area===0)grove();
 else{
 tree(-20,432,1.04,area%3);tree(1322,443,1.06,(area+1)%3);
 fence(48,431,5);fence(991,434,5);lolly(251,436,1.2,colors[4],-.21);lolly(1113,440,1.07,colors[5],.22);
 if(area===1){tree(963,394,.77,2);water(666,295)}
 if(area===2){burger(519,428,.95);pizza(901,439,.99)}
 if(area===3){
 oval(515,426,298,87,'#469d9c');oval(515,424,288,78,grad(345,140,'#65f9ee','#5197f8'));
 for(let i=0;i<6;i++){let x=318+i*76,y=400+sin(i*2)*31;oval(x,y,32,14,'#fff4a6',white,3);for(let j=0;j<6;j++)line(x,y,x+28*cos(j*PI/3),y+12*sin(j*PI/3),'#ffbe54',3)}
 cave(966,440)
 }
 if(area===4)palace(640,421);
 for(let i of [74,1170])bush(i,442,1.33,1)
 }
 seed=435;
 for(let x of area===0?[190,282,1058,1113]:[36,140,1144,1245]){
 let y=x>850?417:450;
 if(area!==0)y=452;
 bush(x,y,.74,0);
 for(let j=0;j<5;j++)flower(x-40+rand()*80,y+rand()*28,.64+rand()*.54,j%2?white:'#ffc455')
 }
 if(night){box(-500,0,2280,800,0,grad(110,590,'#5225b004','#441b9760','#240e7244'))}
}
function hang(){
 let trees=area===0?[[222,445,1.04],[1035,400,.84]]:[[-20,432,1.04],[1322,443,1.06]];
 for(let [x,y,s] of trees)for(let d of [-1,1]){
 let X=x+94*s*d,Y=y-120*s;
 if(night)glow(X,Y,70,'#ffde6999');
 candy(X,Y,s*.83,d===1?'#54e3ef':'#ffce3d',sin(t*2+x+d)*.19)
 }
 if(area===1)for(let i=0;i<16;i++){let a=(i/16+t*.56)%1;line(583+i*11,246+a*93,583+i*11,265+a*93,'#ffecc774',4)}
 if(area===1||area===3)for(let i=0;i<26;i++){
 let a=(t*.22+i/26)%1,b=sin(i*13.3);
 if(area===1)oval(652+b*112+cos(t+i)*10,406+a*412,14,4,'#ffe6bb88');
 else{let x=505+202*b+cos(t+i)*8,y=440-a*111;dot(x,y,(1-a)*11,'#ffffff40','#d1ffffad',2)}
 }
}
function basket(x,y,s=1){
 at(x,y,s,()=>{
 path('M-30 0 Q-31 -85 0 -75 Q34 -82 30 0',null,brown,8);
 berry(-24,-31,.6,-.35);berry(15,-34,.78,.45);berry(-4,-32,.68);
 path('M-44 -27L-35 4H35L44 -27Z','#ffaf57',brown,4);
 for(let i=-2;i<=2;i++)line(i*13,-24,i*12,0,'#bd6e49',3);
 box(-47,-34,94,12,5,'#ffcf77',brown,3);line(-37,-10,37,-10,brown,3)
 })
}
function sweet(x,y,i,s=1){
 at(x,y,s,()=>{
 let f=colors[i];
 if(i===0)berry(0,0,.78,.1);
 if(i===1)candy(0,0,.78,f,-.4,2);
 if(i===2)star(0,0,24,f,ink,3);
 if(i===3){line(-12,23,2,0,brown,5);dot(4,-5,16,f,ink,3);dot(4,-5,8,null,white,3)}
 if(i===4){box(-19,-16,38,32,11,f,ink,3);box(-19,-4,38,8,4,white,ink,2)}
 if(i===5){path('M0 -23Q37 21 0 22Q-36 21 0 -23Z',f,ink,3);dot(-6,6,4,white)}
 if(i===6){path('M0 -10C26 -35 38 3 0 22C-38 3 -26 -35 0 -10Z',f,ink,3);dot(-10,-6,4,white)}
 })
}
function cake(x,y,k,s=1){
 at(x,y,s,()=>{
 if(k===0)path('M-59 0C-61 -51 61 -51 59 0Z','#ffb456',brown,4);
 if(k===1)box(-58,-20,116,20,10,'#9b5040',ink,3);
 if(k===2)path('M-58 -19H58V-6L14 -5 -11 7 -28 -6H-58Z','#ffde42',brown,3);
 if(k===3)for(let i=-2;i<=2;i++)oval(i*22,-8,17,10,'#7fd55b','#387c50',2.5,i*.14);
 if(k===4)box(-56,-18,112,18,9,'#ff6759','#9c324e',3);
 if(k===5)box(-56,-18,112,23,11,'#ffb456',brown,3);
 if(k===0)for(let j=-2;j<=2;j++)oval(16*j,-21+abs(j)*4,4,2,white)
 })
}
function particles(){
 for(let i=0;i<44;i++){
 let x=(i*113+sin(t*.55+i)*22+1940)%1940-330,y=765-((t*14+i*179)%706);
 if(night){glow(x,y,27,'#ffef7b6b');dot(x,y,3,'#fffbb5')}
 else if(i%2)oval(x,y,6,3,i%3?'#ffb3c7':'#fff7e8',null,0,t+i);else shine(x,y,4+3*sin(i+t*3))
 }
}
// Hand-lettered title
function logo(x,y,s){
 const letters=[
 [72,'M63 17C42 -4 9 9 9 45S44 92 64 69'],
 [58,'M49 36V78M49 56C49 24 7 26 7 57C7 89 49 86 49 56'],
 [57,'M8 35V78M8 58C8 26 48 22 48 53V78'],
 [59,'M50 8V78M50 56C50 24 8 26 8 57C8 89 50 86 50 56'],
 [58,'M6 35L29 77M51 35L16 103'],
 [56,'M6 35L28 78 50 35'],
 [55,'M9 58H47C50 25 7 26 7 57Q9 90 46 75'],
 [42,'M7 35V78M7 58Q10 34 35 34'],
 [50,'M42 38C23 26 2 40 12 51S51 56 40 72Q31 86 7 74'],
 [55,'M9 58H47C50 25 7 26 7 57Q9 90 46 75']];
 at(x,y,s,()=>{
 for(let n=0;n<5;n++){
 let left=-318;
 for(let [i,[w,d]] of letters.entries()){
 let a=left+w*.5;at(left,a*a*.00039+([2,-1,3,0,0,1,0,2,1,2][i])+(n===0?9:n===3?-3:0),1,()=>{
 let color=[ink,ink,white,i<5?'#ff5a89':'#835add','#ffffff7a'][n];
 if(n===4)path(i===0?'M21 20L26 17':i===3?'M50 10V14':i===4||i===5?'M7 36L9 40':i===6||i===9?'M17 39L21 37':i===8?'M15 40L19 38':'M9 37L9 41',null,color,5);
 else path(d,null,color,[43,43,35,20][n])
 },a*.00063);left+=w+(i===4?19:7)
 }}
 for(let d of [-1,1]){star(348*d,56,24,'#ffdc56',ink,5);shine(320*d,9,13);shine(373*d,104,11)}
 path('M-211 132L-242 139 -221 158 -234 182 -177 173V137 M211 132L242 139 221 158 234 182 177 173V137','#ff7491',ink,4);
 path('M-201 117Q0 92 201 117V170Q0 147 -201 170Z','#ffdb67',ink,5);
 let words='THE MISSING RAINBOW';for(let i=0;i<words.length;i++){let a=(i-9)*18;at(a,133+a*a*.0003,1,()=>txt(words[i],0,0,24,ink,ink,.65),a*.0006)}
 })
}

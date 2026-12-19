'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),talk=$('talk'),panel=$('panel'),key='candyverse:rainbow:2';
const places=['Strawberry Woods','Cocoa River','Foodie Village','Moonlight Lagoon','Rainbow Palace'];
const friends=['Miso','Pip','Sprout','Sunny','Lumi','Nimbus'];
const charms=['Berry heart','Orange fizz','Lemon star','Lime pop','Mint macaron','Soda drop','Violet hug'];
const quests=[
 ['Meet Pip the rabbit.','Tap Pip or walk up and press Space.'],
 ['Ring the sweets in Pip’s order.','Tap the hanging candies. Match Pip’s tune from left to right.'],
 ['Pick up Pip’s basket.','Look for the basket under the pink tree.'],
 ['Find Sprout at Cocoa River.','Use the right sign or the travel map, then talk to the green dinosaur.'],
 ['Fix the marshmallow bridge.','Tap each marshmallow to straighten its chocolate stripe. Connect the two banks.'],
 ['Meet Sunny in Foodie Village.','Cross the bridge, then take the right sign. Look for a little chef.'],
 ['Make the festival burger.','Talk to Sunny again. Remember the three fillings from bottom to top.'],
 ['Find Lumi at Moonlight Lagoon.','Take the next sign. Lumi is by the lemonade.'],
 ['Follow the first glowing prints.','Choose Night. Start near Lumi and follow the glowing trail.'],
 ['Follow the prints across the shore.','Look near the middle of the path at night.'],
 ['Follow the prints to the cave.','At night, look just outside the crystal cave.'],
 ['Search the crystal cave.','Tap the cave entrance at night to follow the trail.'],
 ['Find the cloud at Rainbow Palace.','Take the right sign and talk to Nimbus.'],
 ['Give Nimbus an invitation.','Talk to Nimbus. Make room at the picnic for one more friend.'],
 ['Light the rainbow at the palace.','Tap the star above the palace door.'],
 ['Enjoy the Midnight Festival!','Tap a friend to celebrate, or the palace to see your keepsake.']
];
let state={step:0,area:0,night:false,muted:false,notes:[],tiles:[1,2,1],tune:[0,2,1],order:[3,2,1],started:false};
try{let old=JSON.parse(localStorage.getItem(key));if(old&&old.started)Object.assign(state,old)}catch{}
const save=()=>{state.area=area;state.night=night;try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
let home=true,back=null,W,H,D,scale,cam,span,camY,player={x:472,y:575,dir:1},target=null,keys=new Set(),spots=[],confetti=[],toastID,audio,dialogEnd,lines=[],bridgeTimer=0;
const step=()=>state.step,won=()=>step()===15,open=()=>talk.open||panel.open;
const unlocked=()=>[3,5,7,12].filter(k=>step()>=k).length;
const amount=()=>[3,3,5,7,7,12,14].filter(k=>step()>=k).length;
const clamp=(v,a,b)=>max(a,min(b,v));
function notes(...melody){
 if(state.muted)return;
 try{audio??=new AudioContext();audio.resume();
 melody.forEach((f,i)=>{let osc=audio.createOscillator(),gain=audio.createGain(),a=audio.currentTime+i*.15;osc.type='sine';osc.frequency.value=f;gain.gain.setValueAtTime(.001,a);gain.gain.exponentialRampToValueAtTime(.105,a+.023);gain.gain.exponentialRampToValueAtTime(.001,a+.44);osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+.45)})}catch{}
}
function toast(msg){clearTimeout(toastID);$('toast').textContent=msg;$('toast').classList.add('on');toastID=setTimeout(()=>$('toast').classList.remove('on'),2600)}
function drawing(el,fn){let old=c;c=el.getContext('2d');c.lineJoin=c.lineCap='round';c.clearRect(0,0,el.width,el.height);fn();c=old}
function icon(w,h,fn){let el=document.createElement('canvas');el.width=w;el.height=h;drawing(el,fn);return el}
function update(){
 $('waves').setAttribute('d',state.muted?'M17 9l7 8m0-8-7 8':'M17 9q4 4 0 8m3-11q7 7 0 14');
 $('mute').setAttribute('aria-pressed',!state.muted);
 $('hud').hidden=$('quest').hidden=home;$('start').hidden=!home;
 $('play').firstChild.textContent=state.started?won()?'Visit festival':'Continue':'Start adventure';
 if(home)return;
 $('locationName').textContent=places[area];$('chapter').textContent='Map  /  '+(area+1)+' of 5';
 $('task').textContent=won()?'Festival diary':'Quest diary  ·  Tap for a hint';
 $('goal').textContent=area<unlocked()&&!won()?'Travel to '+places[unlocked()]+'.':step()>=8&&step()<=11&&!night?'Switch to Night to reveal the trail.':quests[step()][0];
 ['day','night'].forEach((n,i)=>{$(n).classList.toggle('active',!!i===night);$(n).setAttribute('aria-pressed',!!i===night)});
 $('count').replaceChildren(icon(64,64,()=>candy(32,32,.77,'#ff789f',-.4,1)));
 let num=document.createElement('span');num.id='num';num.textContent=amount()+' / 7';$('count').append(num);save()
}
function progress(n){state.step=n;update()}
function say(script,after){
 keys.clear();target=null;lines=script.slice();dialogEnd=after;
 $('toast').classList.remove('on');talk.showModal();nextLine()
}
function nextLine(){
 if(!lines.length){talk.close();let f=dialogEnd;dialogEnd=null;f?.();return}
 let [who,msg,cta,mood]=lines.shift();
 $('speaker').textContent=friends[who];$('story').textContent=msg;$('next').textContent=cta||(lines.length?'Next  ›':'Okay!');
 drawing($('portrait'),()=>actor(who,100,who===5?204:235,1.56,1,false,mood||'talk',true));notes(400+who*45,510+who*43)
}
talk.oncancel=e=>e.preventDefault();$('next').onclick=nextLine;
function card(tag,title){
 keys.clear();target=null;
 $('kicker').textContent=tag;$('heading').textContent=title;$('pages').replaceChildren();
 if(!panel.open)panel.showModal()
}
function add(text,fn,parent=$('pages'),cls=''){let el=document.createElement(fn?'button':'p');el.textContent=text;el.className=cls;if(fn)el.onclick=fn;parent.append(el);return el}
$('close').onclick=()=>panel.close();
function travel(){
 card('Candyverse','Travel map');
 places.forEach((name,i)=>{
 let el=add((i+1)+'   '+name,()=>{panel.close();go(i,i<area?1000:300)});el.disabled=i>unlocked();el.classList.toggle('current',i===area);
 let b=document.createElement('b');b.textContent=i>unlocked()?'Locked':i===area?'Here':i<unlocked()||won()?'Revisit':'Go  →';el.append(b)
 });
 add('Back to title',()=>{panel.close();home=true;area=0;night=festival=false;back=null;update()})
}
function collection(){
 card('Rainbow sweets','The festival arch');
 let row=document.createElement('div');row.className='row';row.style.cssText='gap:2px;flex-wrap:wrap';$('pages').append(row);
 charms.forEach((name,i)=>{let el=icon(88,88,()=>{dot(44,44,41,'#f8e4cf');if(i<amount())sweet(44,44,i,1.36);else txt('?',44,44,42,'#c29186')});el.title=i<amount()?name:'Missing';el.className='medal';row.append(el)});
 add(amount()===7?'All seven colors are back!':amount()+' of 7 found. Each sweet brings back one color of the gummy rainbow.');
 for(let [i,n] of ['Pip’s basket','The cocoa bridge','Sunny’s kitchen','The crystal cave','A new friend'].entries())if(step()>=[3,5,7,12,14][i])add(n+'   ·   '+[['Berry heart','Orange fizz'],['Lemon star'],['Lime pop','Mint macaron'],['Soda drop'],['Violet hug']][i].join(' + '));
 add('Close',()=>panel.close(),$('pages'),'action')
}
function diary(){
 card('Miso’s quest diary',won()?'Seven colors, six friends':'The Missing Rainbow');
 add(won()?'We saved the festival. Next year we’re sending an invitation to every cloud.':'The seven sweets that light the gummy rainbow went missing. Bring them back so the Midnight Festival can begin.');
 let n=step();
 if(n>=3)add('Pip found a torn invitation in her basket.');
 if(n>=5)add('Sprout saw a cloud hurry toward the village.');
 if(n>=7)add('Someone set an extra plate at Sunny’s picnic.');
 if(n>=12)add('The missing guest lives at Rainbow Palace.');
 if(!won())add('Hint • '+(area!==unlocked()?'Open the map and travel to '+places[unlocked()]+'.':quests[n][1]));
 add('Tap to walk or interact. On a keyboard, use arrows or WASD and Space. Use 1, 2, 3 for the bells and bridge.');
 add(won()?'Festival keepsake':'Travel map',won()?ending:travel,$('pages'),'action')
}
$('where').onclick=travel;$('count').onclick=collection;$('quest').onclick=diary;
function switchTime(v){
 if(night===v)return;night=v;back=null;target=null;notes(...(night?[784,659,523]:[523,659,784]));update();
 if(area===3&&night&&step()>=8&&step()<=11)toast('The soda bubbles light up a trail!')
}
$('day').onclick=()=>switchTime(false);$('night').onclick=()=>switchTime(true);
$('mute').onclick=()=>{state.muted=!state.muted;update();notes(659);toast(state.muted?'Sound off':'Sound on')};
function go(i,x=340){
 area=i;festival=won();player.x=x;player.y=572;target=null;keys.clear();back=null;cam=x;centerCamera(true);update();
 if(step()===0)intro();else if(i===unlocked()&&!won()&&step()!==1)toast(quests[step()][0])
}
function begin(){
 home=false;state.started=true;night=state.night;
 let spawn=[490,297,315,304,440][state.area];if(step()===2)spawn=412;if(step()===9)spawn=520;if(step()===10)spawn=760;if(step()===11)spawn=855;if(step()>=14)spawn=640;if(state.area===1&&step()>=5)spawn=939;go(state.area,spawn)
}
$('play').onclick=begin;
function intro(){
 say([[1,'Miso! Look up. The gummy rainbow is gone!',null,'sad'],
 [1,'Seven sweets light it up. A little cloud pulled them out of the arch and flew away. How can we start the Midnight Festival now?'],
 [0,'I’ll bring them back. Did you see where they fell?'],
 [1,'Two landed in my basket. It’s stuck up in the pink tree! Ring the candy bells in this order to shake it loose.','Play the tune']],()=>{progress(1);playTune()})
}
const pitches=[523,659,784];
function playTune(){notes(...state.tune.map(i=>pitches[i]))}
function ringBell(i){
 if(step()!==1)return;
 notes(pitches[i]);if(state.tune[state.notes.length]!==i){state.notes=[];toast('Try again from the first candy.');save();return}
 state.notes.push(i);save();if(state.notes.length===3){progress(2);burst(335,424);toast('The basket fell! Pick it up.')}
}
function getBasket(){
 progress(3);burst(334,446);notes(523,659,784,1047);
 say([[1,'You found the Berry Heart and Orange Fizz! What’s this little piece of paper?',null,'joy'],[0,'It’s a festival invitation. The name is torn off.'],[1,'Sprout might know who dropped it. Follow the sign to Cocoa River.','To Cocoa River  →']],()=>go(1))
}
function bridge(){
 if(step()===3)say([[2,'That cloud flew so low over the cocoa that all three marshmallows spun around.'],[2,'Turn them until the chocolate stripes make a straight line across the river. I saw something yellow sparkling underneath!','Fix the bridge']],()=>progress(4));
 else if(step()===4)toast('Tap to rotate the stripes until they run sideways.');
 else say([[2,'I saved you a seat by the chocolate fountain.','Thanks, Sprout!','joy']])
}
function turn(i){
 if(step()===3)return bridge();if(step()!==4)return;
 state.tiles[i]=(state.tiles[i]+1)%4;notes(420+i*100);save();
 if(state.tiles.every(v=>v===0)){
 progress(5);burst(666,514);notes(523,659,784,1047);
 say([[2,'The Lemon Star! It was wedged between the marshmallows.','Catch it!','joy'],[2,'The cloud went to Sunny’s kitchen. I heard it asking about a seat at the picnic.','Cross the bridge']],()=>walk(990,531,()=>go(2)))
 }
}
const fillings=['Bun','Patty','Cheese','Lettuce','Tomato'];
function cook(){
 if(step()>6)return say([[3,'Your burger is the talk of the picnic!',null,'joy']]);
 if(step()===5)say([[3,'A cloud left me a burger order, then vanished before I could ask its name.'],[3,'I found two rainbow sweets on its plate. Help me finish the order and I’ll pack them up for you.','Read the order']],()=>{progress(6);recipe()});
 else recipe()
}
function recipe(){
 let chosen=[];
 card('Sunny’s kitchen','One festival burger');
 add('Stack from the bottom up. Remember the order!');
 function stack(a,done){
 let b=icon(302,226,()=>{cake(151,215,5,1.6);a.forEach((k,i)=>cake(151,187-i*32,k,1.6));if(done)cake(151,88,0,1.6)});b.id='ingredients';return b
 }
 $('pages').append(stack(state.order,true));add(state.order.map(k=>fillings[k]).join('  →  '));
 add('Ready!',()=>{
 card('Sunny’s kitchen','Build the burger');let d=add('Choose the first filling.');$('pages').append(stack([],false));let r=document.createElement('div');r.id='recipe';$('pages').append(r);
 for(let i=1;i<=4;i++){let btn=add(fillings[i],()=>{
 if(state.order[chosen.length]!==i){chosen=[];d.textContent='Oops! Start over or peek at the order.';notes(330,247)}
 else{chosen.push(i);d.textContent=chosen.length===1?'Next, the middle layer.':'Last filling!';notes(440+chosen.length*110)}
 $('ingredients').replaceWith(stack(chosen,false));
 if(chosen.length===3){panel.close();progress(7);burst(640,420);say([[3,'Perfect! Here are the Lime Pop and Mint Macaron.',null,'joy'],[3,'I’m keeping the extra plate. The cloud looked hungry. Lumi saw it near the lagoon.','Visit the lagoon']],()=>go(3))}
 },r);btn.prepend(icon(144,80,()=>cake(72,56,i,1.05)))}
 add('Peek at order',recipe)
 },$('pages'),'action')
}
function lumi(){
 if(step()===7)say([[4,'The cloud came through here crying soda bubbles. They left tiny marks all along the shore.'],[4,'The marks only shine at night. Follow them to find the cloud’s hiding place.',night?'Follow the trail':'Find the moon']],()=>progress(8));
 else if(step()<12)toast(night?'Follow the sparkling prints.':'Tap the moon to see the trail.');
 else say([[4,'Look at the sky! I think we’re almost ready.']])
}
function searchCave(){
 if(step()!==11||!night)return toast('Follow the trail at night first.');
 progress(12);burst(963,403);say([[0,'A Soda Drop and the rest of Pip’s invitation! It says “To Nimbus, Rainbow Palace.”'],[0,'Wait. This invitation never made it to Nimbus. The envelope is still sealed!','Go to the palace']],()=>go(4))
}
function nimbus(){
 if(step()===12)say([[5,'I thought everyone forgot me. I took the sweets so the festival would have to wait for me.',null,'sad'],[5,'Then I dropped them everywhere. I’m sorry. I kept the violet one safe.','Show the invitation','sad']],()=>{progress(13);invite()});
 else if(step()===13)invite();
 else say([[5,'Place the sweets in the arch. I’ll help you lift them!','Let’s go!','joy']])
}
function invite(){
 card('A letter for Nimbus','You’re invited!');
 add('Dear Nimbus, we saved you the best seat in the sky. Come light the rainbow with us at midnight. Love, Pip and friends.');
 add('Give Nimbus the invitation',()=>{panel.close();progress(14);burst(790,470);say([[5,'That extra plate was for me? I’ll put everything back. Here’s the Violet Hug!',null,'joy'],[0,'All seven! Let’s light up the palace together.','To the arch']])},$('pages'),'action')
}
function finale(){
 night=festival=true;back=null;progress(15);player.x=640;player.y=584;centerCamera(true);notes(523,587,659,698,784,880,988,1047);burst(640,340,112);
 toast('The Midnight Festival has begun!');
 setTimeout(()=>{if(!open()&&!home&&area===4&&won())say([[5,'I can see all seven colors from up here! Next year I’m delivering the invitations myself.',null,'joy'],[1,'After dinner, Nimbus. Your burger’s getting cold!','Celebrate!','joy']],ending)},3250)
}
function ending(){
 card('Festival keepsake','Rainbow Keeper');
 let el=icon(650,195,()=>{for(let i=0;i<6;i++)actor(i,55+i*107,182,.88,i<3?1:-1,false,'joy')});el.style.width='100%';$('pages').append(el);
 add('Seven sweets recovered. Six friends at the table. One very full cloud.');
 add('Stay at the festival',()=>{panel.close();burst(640,430)},$('pages'),'action');
 add('Start a new adventure',()=>{card('New game','Play again?');add('This replaces your saved festival with a fresh tune and burger order.');add('Keep my festival',ending);add('Start over',()=>{panel.close();let shuffle=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);Object.assign(state,{step:0,notes:[],tiles:[1,3,2],tune:shuffle([0,1,2]),order:shuffle([1,2,3,4]).slice(0,3),area:0,night:false});begin()},$('pages'),'action')})
}
function resize(){
 W=innerWidth;H=innerHeight;D=min(2,devicePixelRatio||1);
 canvas.width=W*D;canvas.height=H*D;canvas.style.width=W+'px';canvas.style.height=H+'px';
 scale=H/800;span=W/scale;camY=0;
 if(span<332){scale=W/332;span=332;camY=-(H/scale-800)*.42}
 if(span>2050){scale=W/2050;span=2050;camY=clamp(465-H/scale*.5,0,310)}
 back=null;centerCamera(true)
}
function centerCamera(now=false){
 let limit=min(640,span*.5-24),wanted=home?640:clamp(player.x,limit,1280-limit);
 if(span>1280)wanted=640;
 if(!home&&area===1&&step()===4)wanted=664;
 if(!home&&area===0&&step()===1&&span<750)wanted=590;
 cam=now?wanted:cam+(wanted-cam)*.105
}
function walk(x,y,fn){
 if(area===1&&step()<=4&&x>461){x=455;y=535;if(!fn)fn=bridge}
 target={x:clamp(x,54,1226),y:clamp(y,476,649),fn}
}
function updateWalk(dt){
 if(open()||home)return;
 let dx=(keys.has('d')||keys.has('arrowright'))-(keys.has('a')||keys.has('arrowleft')),dy=(keys.has('s')||keys.has('arrowdown'))-(keys.has('w')||keys.has('arrowup'));
 if(!target&&(dx||dy)){walk(player.x+dx*130,player.y+dy*130,()=>{});target.keyboard=true}
 if(!target)return;
 let X=target.x-player.x,Y=target.y-player.y,dist=hypot(X,Y),v=dt*475;
 if(abs(X)>4)player.dir=X<0?-1:1;
 if(dist<=v+.1){let f=target.fn;player.x=target.x;player.y=target.y;target=null;f?.()}
 else{player.x+=v*X/dist;player.y+=v*Y/dist}
}
function burst(x,y,n=27){for(let j=0;j<n;j++)confetti.push({x,y,u:(Math.random()-.5)*740,v:-120-Math.random()*490,l:1+Math.random(),i:j%7})}
function marker(x,y,ch='!',s=1){
 at(x,y+sin(4*t)*4,s,()=>{
 path('M-9 17L0 32 10 17','#fff3bb',ink,4);
 dot(0,0,23,'#fff3bb',ink,3.5);txt(ch,0,1,30,'#e44361','#e44361',1)
 })
}
function spot(x,y,w,h,fn,tx,ty,goal=false){
 spots.push({x,y,w,h,fn,tx,ty,goal})
}
const positions=[[738,521],[335,503],[737,514],[277,562],[799,522]];
const npcActions=[
 ()=>{if(!step())intro();else if(step()===1){playTune();toast('Match the three candy symbols, in order.')}else if(step()===2)toast('My basket is under the pink tree!');else say([[1,'Keep that invitation safe, Miso!']])},bridge,cook,lumi,nimbus
];
function environment(){
 if(!back){
 back=document.createElement('canvas');let f=min(1.65,max(1,scale*D));back.width=2200*f;back.height=800*f;
 drawing(back,()=>{c.scale(f,f);c.translate(460,0);scenery()})
 }
 c.drawImage(back,-460,0,2200,800);
 hang();
}
function ringArt(i,x,y){
 let cord=180-60*((x-590)/490)**2;
 line(x,cord,x,y,brown,3);dot(x,cord,6,'#ffcb49',brown,2);

 if(night)glow(x,y,80,'#fff577aa');
 candy(x,y,min(1.31,span/366),[colors[0],colors[4],colors[6]][i],sin(t*2+i)*.1,i+1);
 if(state.notes.includes(i))shine(x,y-40,13);
 spot(x,y,63,53,()=>ringBell(i),x+35,533,true)
}
function puzzle(){
 let n=step();
 if(area===0){
 if(n<=1){
 basket(275,227,.85);
 if(n===1){
 path('M100 120 Q590 240 1080 120',null,brown,5);
 for(let j=0;j<10;j++){let x=154+j*98;dot(x,180-60*((x-590)/490)**2,7,colors[j%7],brown,2)}
 for(let i=0;i<3;i++)ringArt(i,590+(i-1)*min(155,span*.29),287+sin(i*3+t)*4)
 }
 }else if(n===2){shadow(330,458,55);basket(330,456);marker(330,341);spot(330,422,70,55,getBasket,405,535,true)}
 }
 if(area===1){
 for(let i=0;i<3;i++){
 let x=554+i*111,y=539;
 at(x,y,1,()=>{
 shadow(0,22,58);box(-51,-35,102,75,18,'#ffb7ba',brown,4);box(-51,-47,102,74,18,'#fff3dc',brown,4);
 let a=state.tiles[i]*PI/4;line(-45*cos(a),-10-31*sin(a),45*cos(a),-10+31*sin(a),state.tiles[i]?'#a75845':'#36b88b',10);
 if(n===4&&state.tiles[i]){at(0,-78,.72,()=>{c.beginPath();c.arc(0,0,17,-.65,4.5);paint(null,ink,9);paint(null,white,5);path('M2 -16L19 -4 23 -24Z',white,ink,3)})}
 });
 if(n<=4)spot(x,y,55,67,()=>turn(i),451,542,n===4)
 }
 }
 if(area===3&&night&&n>=8&&n<=11){
 let trail=[[443,540],[643,609],[839,519]];
 for(let i=0;i<min(n-7,3);i++){
 let [x,y]=trail[i],on=i===n-8;
 if(on)glow(x,y,67+sin(t*5)*8,'#ffffaad0');
 for(let j of [-1,1])at(x+19*j,y+9*j,1,()=>{
 let col=on?'#fff68e':'#87f0ee';oval(0,4,10,8,col,ink,2);for(let k=-1;k<=1;k++)dot(k*9,-7+abs(k)*4,4.5,col,ink,1.4)
 },1.13);
 if(on){shine(x+32,y-28,12);spot(x,y,54,49,()=>{notes(659+i*70,880);burst(x,y,9);progress(n+1)},x-51,y+31,true)}
 }
 if(n===11){marker(971,331);glow(967,381,86,'#87fbffaf');spot(966,369,124,96,searchCave,934,505,true)}
 }
 if(area===4){
 if(n===14){
 marker(640,204,'★');glow(640,315,90,'#ffdb6daa');
 spot(640,308,116,151,finale,640,501,true)
 }
 if(won()){
 spot(640,299,130,166,ending,640,519);
 for(let i=0;i<7;i++)sweet(438+i*67,210+sin(i+t*3)*13, i,.94)
 }
 }
}
function tuneCard(){
 let x=clamp(590,cam-span/2+164,cam+span/2-164);
 at(x,165,min(.87,span/345),()=>{
 box(-157,-43,314,86,33,'#fff9e5',ink);
 for(let i=0;i<3;i++){let k=state.tune[i];if(i===state.notes.length)dot(i*100-100,0,35,'#ffdf7c');c.globalAlpha=i<state.notes.length?.35:1;candy(i*100-100,0,1,[colors[0],colors[4],colors[6]][k],0,k+1);c.globalAlpha=1}
 })
}
function drawFriends(){
 let group=[],n=step();
 if(area===4&&won()){
 for(let [j,x] of [342,486,771,929,642].entries()){
 let y=j===4?398:518+cos(j*3)*29;
 group.push([j+1,x,y,1,x>640?-1:1]);spot(x,y-69,60,76,()=>{burst(x,y);notes(523,659,784);say([[j+1,['Nimbus got frosting on every cloud!','Marshmallow race after dessert?','I made seven-layer rainbow cake!','The stars are dancing on the soda.','My first festival with all of you!'][j],'Celebrate!','joy']])},x-59,y+83)
 }
 }else{
 let [x,y]=positions[area],active=[0,3,5,7,12][area]===n||n===6&&area===2||n===13&&area===4;
 group.push([area+1,x,y,1.04,x<550?1:-1]);
 if(active)marker(x,y-(area===0?230:area===4?163:199));
 spot(x,y-74,69,98,npcActions[area],x+(x<550?131:-131),y+59,active);
 }
 group.push([0,player.x,player.y,1.04,player.dir]);
 for(let [type,x,y,s,d] of group.sort((a,b)=>a[2]-b[2])){
 actor(type,x,y,s,d,!type&&!!target,won()?'joy':type===5&&n<14?'sad':'smile')
 }
}
function routeSigns(){
 for(let d of [-1,1]){
 let i=area+d;if(i<0||i>unlocked())continue;
 let x=d===1?1175:100;sign(x,568,d);
 if(i===unlocked()&&!won())marker(x,430,'›');
 spot(x,504,68,93,()=>go(i,d===1?290:985),x-d*62,568,i===unlocked()&&!won())
 }
}
function edgeGuides(){
 if(home||open())return;
 for(let d of [-1,1]){
 let boundary=cam+d*span*.5;
 let next=spots.filter(o=>o.goal&&(o.x-boundary)*d>0).sort((a,b)=>d*(a.x-b.x))[0];
 if(!next||step()===4&&area===1||step()===1&&area===0)continue;
 let x=boundary-d*41,y=420;marker(x,y,d===1?'›':'‹',1.25);
 spot(x,y,42,50,()=>{},next.tx,next.ty)
 }
}
function scene(dt){
 c=canvas.getContext('2d');c.lineCap=c.lineJoin='round';c.setTransform(D*scale,0,0,D*scale,(span/2-cam)*D*scale,-camY*D*scale);
 spots=[];if(camY<0){box(-460,camY,2200,1-camY,0,night?'#312969':'#74dbff');box(-460,797,2200,800,0,night?'#433878':'#4aa78c')}environment();
 if(home){
 if(span<855){tree(cam-span*.5-16,449,.78);tree(cam+span*.5+14,442,.85,1)}
 let gap=min(153,span*.299),sz=min(1,gap/141);
 actor(1,640-gap,550,1.12*sz,1,false,'joy');actor(2,640+gap,550,1.1*sz,-1,false,'joy');actor(0,640,574,1.34*sz);
 actor(5,640+gap*1.14,417+sin(t*2)*5,.77,-1,false,'sad');
 }else{routeSigns();puzzle();drawFriends()}
 particles();
 if(!front){
 front=document.createElement('canvas');front.width=2200;front.height=190;drawing(front,()=>{c.translate(460,-610);edge()})
 }
 c.drawImage(front,-460,610);
 if(home){logo(640,camY+max(48,102-camY*.25)+sin(t*1.7)*4,min(1.13,span/805,(H/scale)/510))}
 else{if(area===0&&step()===1)tuneCard();edgeGuides()}
 if(won()&&!home&&area===4&&Math.random()<.12)burst(300+Math.random()*680,170+Math.random()*83,3);
 confetti=confetti.filter(v=>v.l>0);
 for(let v of confetti){v.x+=v.u*dt;v.y+=v.v*dt;v.v+=699*dt;v.l-=dt;star(v.x,v.y,9,colors[v.i],white,1.7)}
}
let front=null;
function pick(e){
 let x=e.clientX/scale+cam-span/2,y=e.clientY/scale+camY;
 let found=spots.filter(p=>abs(p.x-x)<=p.w&&abs(p.y-y)<=p.h).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))[0];return {x,y,found}
}
function engage(p){keys.clear();walk(p.tx,p.ty,p.fn)}
canvas.onpointerdown=e=>{
 if(home||open())return;
 let {x,y,found}=pick(e);if(found)engage(found);else walk(x,y)
};
canvas.onpointermove=e=>{canvas.style.cursor=!home&&pick(e).found?'pointer':'default'};
onkeydown=e=>{
 let k=e.key.toLowerCase();if(open())return;
 if(!home&&['1','2','3'].includes(k)&&!e.repeat){
 if(area===0&&step()===1)ringBell(Number(k)-1);
 if(area===1&&step()===4)turn(Number(k)-1);
 return
 }
 if(k===' '||k==='enter'){
 if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&k==='enter')return;
 e.preventDefault();if(e.repeat)return;
 if(home)return begin();
 let list=spots.filter(p=>p.goal);if(!list.length)list=spots;
 

 let dist=p=>hypot(player.x-p.x,player.y-p.y);
 let p=list.sort((a,b)=>dist(a)-dist(b))[0];if(p)engage(p);
 }else if(['arrowup','arrowdown','arrowleft','arrowright','a','s','d','w'].includes(k)){e.preventDefault();keys.add(k);if(target?.keyboard)target=null}
};
onkeyup=e=>{keys.delete(e.key.toLowerCase());if(!keys.size&&target&&target.keyboard)target=null};
onblur=()=>keys.clear();
let prev=0;
function frame(now){
 let dt=min(.05,(now-prev)/1000);t=now/1000;prev=now;
 updateWalk(dt);centerCamera();scene(dt);requestAnimationFrame(frame)
}
onresize=resize;resize();update();requestAnimationFrame(frame)

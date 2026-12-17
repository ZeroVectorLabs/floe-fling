const $=id=>document.getElementById(id),ice=$('ice'),g=ice.getContext('2d')
g.scale(2,2)
const ink='#102c52',colors=['#ffcf33','#ff684e']
function sea(){
 const c=$('sea'),s=c.getContext('2d'),w=c.width=innerWidth*2,h=c.height=innerHeight*2
 for(let i=0;i<w*h/7300;i++){
  const x=Math.random()*w,y=Math.random()*h
  s.strokeStyle=i%3?'#b0ffff40':'#185e9e30';s.lineWidth=4
  s.beginPath();s.moveTo(x,y);s.quadraticCurveTo(x+11,y+9,x+22,y);s.quadraticCurveTo(x+32,y+9,x+42,y);s.stroke()
 }
 for(let i=0;i<16;i++){
  s.save();s.translate(i%2?w-Math.random()*w*.13:Math.random()*w*.13,Math.random()*h)
  s.rotate(Math.random());s.scale(1+Math.random()*2,1.2)
  for(let k of [1,0]){
   s.fillStyle=k?'#39a9d3':'#a6f5f7';s.beginPath()
   ;[[-24,-6],[2,-26],[26,-16],[24,12],[-3,23],[-23,15]].forEach(([x,y])=>s.lineTo(x,y+k*9))
   s.fill()
  }
  s.restore()
 }
}
sea();addEventListener('resize',sea)
function paint(fill,stroke,width=3){
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function oval(x,y,r,h,c,s,w){
 g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);paint(c,s,w)
}
function poly(points,c,s,w){
 g.beginPath();points.forEach(v=>g.lineTo(...v));if(c)g.closePath();paint(c,s,w)
}
function island(){
 g.lineJoin=g.lineCap='round'
 const shift=n=>edge.map(([x,y])=>[x,y+n])
 poly(shift(18),'#116ca1','#83f4f5',19)
 for(let i=0;i<edge.length;i++){
 const a=edge[i],b=edge[(i+1)%edge.length]
 poly([a,b,[b[0],b[1]+23],[a[0],a[1]+23]],['#3296d5','#6bd9fa','#47b2ec'][i%3])
 }
 const grad=g.createLinearGradient(100,50,610,540)
 grad.addColorStop(0,'#f4ffff');grad.addColorStop(.55,'#c2f4fe');grad.addColorStop(1,'#93ddf7')
 poly(edge,grad,'#f2ffff',9)
 g.save();g.clip()
 edge.forEach(([x,y],i)=>{
 const dx=(480-x)*.18,dy=(300-y)*.24
 poly([[x,y],[x+dx*.6-10,y+dy*.6],[x+dx*.55+9,y+dy*.65],[x+dx,y+dy]],null,'#fff9',4)
 })
 for(let i=0;i<45;i++){
 const x=53+(i*293)%880,y=50+(i*187)%530
 poly([[x,y],[x+22,y-14],[x+54,y-14],[x+31,y]],'#ffffff38')
 }
 g.setLineDash([7,14]);poly([[480,0],[480,600]],null,'#70bfd677',4);g.setLineDash([])
 oval(480,300,76,76,'#f3ffff40','#fff9',6)
 for(let i=0;i<6;i++){
 g.save();g.translate(480,300);g.rotate(i*Math.PI/3)
 poly([[0,0],[0,-51]],null,'#72c5e399',6);poly([[-14,-38],[0,-26],[14,-38]],null,'#72c5e399',6);g.restore()
 }
 g.restore()
}
function animal(p,time){
 g.save();g.translate(p.x,p.y);g.scale(p.r/40,p.r/40)
 const seal=p.team,c=colors[seal],body=seal?'#a0b6d4':'#17375a'
 oval(0,9,43,37,'#18638e44')
 oval(0,3,41,39,c,ink,2.5)
 g.rotate(Math.sin(time*.003+p.id*7)*.048+Math.max(-.25,Math.min(.25,p.vx*.05)))
 g.translate(0,Math.sin(time*.004+p.id)*1.3-3)
 for(let s of [-1,1]){
 g.save();g.translate(s*31,7);g.rotate(-s*.45)
 oval(0,0,9,18,body,ink);g.restore()
 oval(s*14,30,10,6,seal?'#819fc7':'#ffac31',ink,2)
 }
 oval(0,0,33,35,body,ink)
 if(!seal){
 oval(0,7,26,25,'white')
 for(let s of [-1,1])oval(s*11,-5,15,19,'white')
 }else{
 for(let s of [-1,1])oval(s*8,9,13,10,'#e9f3ff')
 }
 for(let s of [-1,1]){
 oval(s*13,-3,4.7,6,ink);oval(s*13-1,-5,1.7,1.7,'white')
 oval(s*21,5,5,3,'#ff9b93')
 if(seal)for(let j=0;j<3;j++)poly([[s*15,9+j*2],[s*34,6+j*5]],null,ink,1.6)
 }
 if(seal){
 oval(0,4,6,4,ink)
 poly([[-6,13],[0,9],[6,13]],null,ink,2)
 }else poly([[-9,5],[0,1],[9,5],[0,12]],'#ffb125',ink,2)
 poly([[-17,23],[15,21],[29,29],[18,31],[10,27],[-16,30]],c,ink,2)
 if(p.r>39){
 oval(0,-39,7,7,'white',ink,2)
 oval(0,-29,24,10,c,ink)
 poly([[-25,-27],[24,-27],[26,-19],[-26,-19]],c,ink,2)
 }
 g.restore()
}
let fx=[]
function effect(type,x,y,value){
 fx.push({x,y,type,t:performance.now()})
 tone(type==='hit'?240+value*34:125)
}
function frame(time){
 g.clearRect(0,0,960,620);island()
 for(let p of units)if(p.alive){
 if(!moving&&!over&&p.team===side){
 oval(p.x,p.y,p.r+6+Math.sin(time/300)*2,p.r+6+Math.sin(time/300)*2,null,'#fff',4)
 }
 animal(p,time)
 }
 if(aim){
 const {id,x,y}=aim,p=units[id],len=Math.hypot(x,y),power=Math.min(1,len/155)
 if(len>4){
 g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(y,x))
 g.setLineDash([5,10]);poly([[0,0],[-Math.min(len,155),0]],null,ink,4);g.setLineDash([])
 const l=42+power*134
 poly([[p.r,-8],[l,-8],[l,-20],[l+28,0],[l,20],[l,8],[p.r,8]],power>.8?'#ff7956':'#ffda44',ink,4)
 g.restore()
 }
 }
 fx=fx.filter(o=>time-o.t<620)
 for(let {x,y,t,type} of fx){
 const u=Math.max(0,(time-t)/620)
 g.save();g.globalAlpha=1-u
 if(type==='splash')oval(x,y,16+u*63,11+u*43,null,'white',7)
 for(let i=0;i<11;i++){
 const a=i*2.4,r=(type==='hit'?40:80)*u
 oval(x+r*Math.cos(a),y+r*Math.sin(a)-Math.sin(u*Math.PI)*24,6,6,type==='hit'?'#ffba31':'white')
 }
 g.restore()
 }
 requestAnimationFrame(frame)
}

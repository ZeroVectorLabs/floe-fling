const edge=[[20,68],[34,34],[68,20],[892,20],[926,34],[940,68],[940,552],[926,586],[892,600],[68,600],[34,586],[20,552]]
function inside(x,y){
 let on=false
 for(let i=0,j=edge.length-1;i<edge.length;j=i++){
  const [a,b]=edge[i],[c,d]=edge[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)on=!on
 }
 return on
}
function lineup(){
 const units=[]
 for(let team=0;team<2;team++){
  for(let [x,y,r] of [[126,106,44],[133,242,50],[133,387,50],[126,515,44],[273,118,43],[320,254,42],[320,391,42],[273,518,43]]){
   units.push({id:units.length,team,x:team?960-x:x,y,r,vx:0,vy:0,m:(r/35)**2,alive:true})
  }
 }
 return units
}
// Normalize pulls before sending them so screen size never changes a replay.
const FULL_POWER=155
function powerPercent(x,y){
 return Math.min(100,Math.round(Math.hypot(x,y)*100/FULL_POWER))
}
function pullShot(dx,dy,room){
 const distance=Math.hypot(dx,dy)
 if(distance<8)return {x:0,y:0}
 const fullDrag=Math.min(96,Math.max(12,room*.8))
 const strength=Math.min(1,(distance-7)/(fullDrag-7))
 const scale=FULL_POWER*strength/distance
 return {x:dx*scale,y:dy*scale}
}
function launch(p,x,y){
 const scale=10.8/Math.max(FULL_POWER,Math.hypot(x,y))/Math.sqrt(p.m)
 p.vx=x*scale;p.vy=y*scale
}
function tick(units,event){
 const active=units.filter(p=>p.alive)
 for(const p of active){p.x+=p.vx;p.y+=p.vy}
 for(const a of active)for(const b of active){
  if(a.id>=b.id)continue
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,overlap=a.r+b.r-d
  if(overlap<=0)continue
  dx/=d;dy/=d
  const speed=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy,total=a.m+b.m
  for(const [p,k] of [[a,-b.m/total],[b,a.m/total]]){
   p.x+=dx*k*overlap;p.y+=dy*k*overlap
   if(speed>0){p.vx+=1.91*speed*dx*k;p.vy+=1.91*speed*dy*k}
  }
  if(speed>1)event?.('hit',a.x+dx*a.r,a.y+dy*a.r,speed)
 }
 for(const p of active){
  if(!inside(p.x,p.y)){p.alive=false;event?.('splash',p.x,p.y,p.team);continue}
  const speed=Math.hypot(p.vx,p.vy)
  const drag=speed>.11?.994-.058/speed:0
  p.vx*=drag;p.vy*=drag
 }
 return active.some(p=>p.alive&&(p.vx||p.vy))
}
function plan(units){
 let best=-Infinity,choice
 for(const p of units.filter(p=>p.team&&p.alive))for(const t of units.filter(p=>!p.team&&p.alive)){
  const angle=Math.atan2(t.y-p.y,t.x-p.x)
  for(const offset of [0,.062,-.062])for(const power of [FULL_POWER*.65,FULL_POWER*.85]){
   let x=Math.cos(angle+offset)*power,y=Math.sin(angle+offset)*power
   const test=units.map(s=>({...s}))
   launch(test[p.id],x,y)
   for(let k=0;k<240&&tick(test);k++);
   const score=test.reduce((n,s)=>n+(s.team?1:-1)*(s.alive?100-Math.hypot(s.x-480,s.y-300)/26:0),0)+Math.random()*10
   if(score>best){best=score;choice={id:p.id,x,y}}
  }
 }
 return choice
}

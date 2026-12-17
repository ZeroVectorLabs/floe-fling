const assert=require('node:assert/strict')
const {lineup,resolveRescues,launch,tick,plan,bank,inside}=require('node:vm').runInNewContext(
 require('node:fs').readFileSync(__dirname+'/physics.js','utf8')+';({lineup,resolveRescues,launch,tick,plan,bank,inside})'
)
function eliminate(a,shooter,ids,enabled=true){
 for(const i of ids)Object.assign(a[i],{alive:false,out:true})
 return resolveRescues(a,a[shooter],enabled)
}
for(let seed=10;seed<1010;seed++){
 const a=lineup(seed)
 assert.deepEqual(a,lineup(seed))
 for(let side of [0,1])for(let q=0;q<4;q++){
  assert.equal(a.filter(p=>p.team===side&&Number(p.x>480)+2*Number(p.y>310)===q).length,2)
 }
 for(const p of a){
  for(const q of a)if(p!==q)assert(Math.hypot(p.x-q.x,p.y-q.y)>p.r+q.r)
 }
}
const a=lineup(65)
eliminate(a,0,[8,9])
assert.equal(a[8].heldBy,0)
Object.assign(a[12],{x:a[8].x,y:a[8].y})
assert.equal(eliminate(a,10,[0]).length,2)
for(const p of [a[8],a[9]]){
 assert(p.alive&&p.heldBy===null&&inside(p.x,p.y))
 for(const q of a)if(q.alive&&p!==q)assert(Math.hypot(p.x-q.x,p.y-q.y)>p.r+q.r)
}
assert.equal(eliminate(a,1,[10]).length,1)
assert(a[0].alive)
const off=lineup()
eliminate(off,0,[8],false)
assert.equal(eliminate(off,9,[0],false).length,0)
assert(!off[8].alive)
const rail={x:260,y:60,r:50,vx:0,vy:-8}
bank(rail);assert(rail.vy>0)
const gap={x:480,y:60,r:50,vx:0,vy:-8}
bank(gap);assert.equal(gap.vy,-8)
let shots=0,returns=0
for(let i=0;i<25;i++){
 const left=lineup(i),right=lineup(i)
 for(let turn=0;turn<120;turn++){
  const friends=left.filter(p=>p.alive&&p.team===turn%2)
  const targets=left.filter(p=>p.alive&&p.team!==turn%2)
  if(!friends.length||!targets.length)break
  const p=friends[(turn+i)%friends.length],q=targets[(turn*11+i)%targets.length]
  const shot={id:p.id,x:q.x-p.x,y:q.y-p.y}
  for(const board of [left,right]){
   const s=JSON.parse(JSON.stringify(shot))
   launch(board[s.id],s.x,s.y)
   for(let k=0;k<320&&tick(board);k++);
   const revived=resolveRescues(board,board[s.id],true)
   if(board===left)returns+=revived.length
  }
  shots++;assert.deepEqual(left,right)
 }
}
assert(returns>0)
console.log('1000 mixed layouts, '+shots+' synchronized shots, '+returns+' rescues passed')

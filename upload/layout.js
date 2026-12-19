function gridSlots(grid){
 const n=grid.length,slots=[]
 for(const down of [false,true]){
  for(let i=0;i<n;i++){
   let cells=[]
   for(let j=0;j<=n;j++){
    const c=down?j*n+i:i*n+j
    if(j<n&&grid[Math.floor(c/n)][c%n]==='.')cells.push(c)
    else{
     if(cells.length>1)slots.push({down,cells})
     cells=[]
    }
   }
  }
 }
 return slots.sort((a,b)=>Number(a.down)-Number(b.down)||a.cells[0]-b.cells[0])
}
if(typeof module!=='undefined')module.exports=gridSlots

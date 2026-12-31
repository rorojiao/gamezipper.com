// The guide only reads the published solution lists. It never interacts with the game frame.
(() => {
  const panel=document.querySelector('.sort-coach');
  if(!panel)return;
  const level=panel.querySelector('select'), back=panel.querySelector('.sort-prev'), next=panel.querySelector('.sort-next');
  const board=panel.querySelector('.sort-board'), status=panel.querySelector('output');
  const routes=Array.from(document.querySelectorAll('.sort-routes'),el=>({
    start:JSON.parse(el.dataset.start),
    moves:Array.from(el.querySelectorAll('li'),item=>item.textContent.match(/\d+/g).map(n=>Number(n)-1)),
    step:0
  }));
  const colors=['#ef4444','#3b82f6','#22c55e','#eab308','#a855f7','#ec4899','#f97316','#06b6d4','#84cc16','#8b5cf6'];
  function draw(){
    const {start,moves,step}=routes[level.selectedIndex];
    const tubes=start.map(tube=>tube.slice());
    for(const [from,to] of moves.slice(0,step)){
      const a=tubes[from],b=tubes[to],color=a[a.length-1];
      while(a.length && a[a.length-1]===color && b.length<4)b.push(a.pop());
    }
    const [from,to]=moves[step] || [];
    const done=step===moves.length;
    board.style.setProperty('--cols',tubes.length<=6?6:tubes.length/2);
    board.replaceChildren(...tubes.map((layers,index)=>{
      const cell=document.createElement('div');
      cell.className='sort-tube'+(index===from?' from':index===to?' to':'');
      const tube=document.createElement('i');
      for(const color of layers){
        const fill=document.createElement('span');
        fill.style.setProperty('--liquid',colors[color]);
        fill.textContent=String.fromCharCode(65+color);
        tube.append(fill);
      }
      const num=document.createElement('em');
      num.textContent=index+1;
      cell.append(tube,num);
      return cell;
    }));
    status.textContent=done?'Solved in '+step+' pours.': 'Pour '+(step+1)+' of '+moves.length+' · Tube '+(from+1)+' to '+(to+1);
    back.disabled=!step;
    next.textContent=done?'Start over':step===moves.length-1?'See solution':'Next pour';
  }
  back.addEventListener('click',()=>{routes[level.selectedIndex].step--;draw()});
  next.addEventListener('click',()=>{
    const route=routes[level.selectedIndex];
    route.step=(route.step+1)%(route.moves.length+1);
    draw();
  });
  level.addEventListener('change',draw);
  draw();
  panel.hidden=false;
})();

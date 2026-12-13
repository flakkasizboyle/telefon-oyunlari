

let phoneCurrentPage=0;
let phoneDrag=null;
let phoneSuppressClick=false;
function setPhonePage(page,animate=true){
 phoneCurrentPage=page?1:0;
 const track=document.getElementById('phonePageTrack');
 const shell=document.getElementById('phoneShell');
 if(track&&shell){
  track.style.transition=animate?'transform .32s cubic-bezier(.22,.75,.25,1)':'none';
  track.style.transform=`translateX(${-phoneCurrentPage*shell.clientWidth}px)`;
 }
 const dots=document.querySelectorAll('#phonePageIndicator span');
 dots.forEach((dot,i)=>dot.classList.toggle('active',i===phoneCurrentPage));
}
(function enablePhoneDrag(){
 const shell=document.getElementById('phoneShell');
 const track=document.getElementById('phonePageTrack');
 if(!shell||!track)return;
 shell.addEventListener('pointerdown',e=>{
  if(!document.getElementById('phoneScreen').classList.contains('active'))return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.target.closest('.phone-app-view,.phone-navigation,input,textarea,select,.sudoku-board,.snake-canvas-wrap,#puzzleRoot'))return;
  phoneDrag={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,dx:0,moved:false};
  track.style.transition='none';
 });
 window.addEventListener('pointermove',e=>{
  if(!phoneDrag||e.pointerId!==phoneDrag.id)return;
  const dx=e.clientX-phoneDrag.startX,dy=e.clientY-phoneDrag.startY;
  if(!phoneDrag.moved&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.15){phoneDrag.moved=true;}
  if(phoneDrag.moved){
   e.preventDefault();
   const w=shell.clientWidth;
   const base=-phoneCurrentPage*w;
   const next=Math.max(-w,Math.min(0,base+dx));
   track.style.transform=`translateX(${next}px)`;
   phoneDrag.dx=dx;
  }
  phoneDrag.lastX=e.clientX;
 },{passive:false});
 const finish=e=>{
  if(!phoneDrag||e.pointerId!==phoneDrag.id)return;
  const moved=phoneDrag.moved,dx=phoneDrag.dx;
  phoneDrag=null;
  if(moved){
   phoneSuppressClick=true;
   setPhonePage(dx < -shell.clientWidth*.16?1:dx > shell.clientWidth*.16?0:phoneCurrentPage,true);
   setTimeout(()=>{phoneSuppressClick=false;},350);
  }else setPhonePage(phoneCurrentPage,true);
 };
 window.addEventListener('pointerup',finish);
 window.addEventListener('pointercancel',finish);
 shell.addEventListener('click',e=>{
  if(phoneSuppressClick){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}
 },true);
 window.addEventListener('resize',()=>setPhonePage(phoneCurrentPage,false));
})();

function showScreen(id){document.getElementById(id).classList.add('active')}
function closeScreen(id){document.getElementById(id).classList.remove('active')}
function openPhone(){
 stopSnake();
 setPhonePage(0);
 puzzleStage=null;
 document.getElementById('phoneAppView').classList.remove('active');
 showScreen('phoneScreen');
}

function closePhone(){
 if(window.parent!==window){
  if(typeof window.parent.closeGamePage==='function'){
   window.parent.closeGamePage();
  }else{
   window.parent.postMessage('boc-phone-close-page','*');
  }
 }else{
  window.location.href='index.html';
 }
}

function phoneBack(){
 stopSnake();

 /* Yapboz açıkken önce görsel seçimine dön */
 if(
  document.getElementById('phoneAppView').classList.contains('active') &&
  document.getElementById('phoneAppTitle').textContent.indexOf('Yapboz')!==-1
 ){
  puzzleBack();
  return;
 }

 document.getElementById('phoneAppView').classList.remove('active');
}



function openPhoneApp(name,icon){
 stopSnake();
 puzzleStage=null;

 document.getElementById('phoneAppTitle').textContent=icon+' '+name;
 const content=document.getElementById('phoneAppContent');
 if(name==='Satranc2' || name==='Gemi Oyunu'){
  const gameFile=name==='Satranc2'?'chess.html':'ship.html';
  content.innerHTML='<iframe class="integrated-game-frame" title="'+name+'" src="'+gameFile+'"></iframe>';
  document.getElementById('phoneAppView').classList.add('active');
  return;
 }


 if(name==='Mesajlar'){
  content.innerHTML=
   '<div class="chat">Her şeyi tek bir yerde bırakmak istemedim.</div>'+
   '<div class="chat mine">Peki, şifreyi nasıl bulacak?</div>'+
   '<div class="chat">Dört rakamı doğru sıraya koyması yeterli. Ama önce fotoğrafa dikkatlice bakmalı.</div>'+
   '<div class="chat">Sıra şu şekilde: <strong>4 - 1 - 3 - 2</strong></div>'+
   '<div class="chat mine">Ya anlayamazsa?</div>'+
   '<div class="chat">O zaman biraz daha dikkatli bakması gerekir. 🙂</div>';
 }else if(name==='Sudoku'){
  renderSudoku();
 }else if(name==='Snake'){
  renderSnake();
 }else if(name==='Yapboz'){
  renderPuzzle();
 }else{
  content.innerHTML=
   '<div class="placeholder"><div class="placeholder-icon">'+icon+'</div>'+
   '<h3>'+name+'</h3><p>Bu uygulamayı henüz hazırlamadık.</p>'+
   '<p>Bir sonraki geliştirmelerde buraya yeni özellikler ekleyeceğiz.</p></div>';
 }

 document.getElementById('phoneAppView').classList.add('active');
}

/* SUDOKU */
let sudokuState=null,sudokuTimer=null,sudokuSeconds=0;

function shuffleArray(a){
 const r=a.slice();
 for(let i=r.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [r[i],r[j]]=[r[j],r[i]];
 }
 return r;
}

function createSudokuSolution(){
 const bands=shuffleArray([0,1,2]),rows=[];
 bands.forEach(b=>shuffleArray([0,1,2]).forEach(o=>rows.push(b*3+o)));

 const stacks=shuffleArray([0,1,2]),cols=[];
 stacks.forEach(s=>shuffleArray([0,1,2]).forEach(o=>cols.push(s*3+o)));

 const digits=shuffleArray([1,2,3,4,5,6,7,8,9]);

 return rows.map(r=>cols.map(c=>digits[(r*3+Math.floor(r/3)+c)%9]));
}

function renderSudoku(){
 document.getElementById('phoneAppContent').innerHTML=
 '<div class="sudoku-wrap">'+
 '<div class="sudoku-top"><strong>KLASİK SUDOKU</strong>'+
 '<select class="sudoku-select" id="sudokuLevel">'+
 '<option value="easy">Kolay</option><option value="medium" selected>Orta</option><option value="hard">Zor</option></select></div>'+
 '<div class="sudoku-info"><span id="sudokuTime">Süre: 00:00</span><span id="sudokuRemaining">Kalan: 0</span></div>'+
 '<div class="sudoku-board" id="sudokuBoard"></div>'+
 '<div class="sudoku-numbers">'+[1,2,3,4,5,6,7,8,9].map(n=>'<button onclick="sudokuEnter('+n+')">'+n+'</button>').join('')+'</div>'+
 '<div class="sudoku-actions"><button onclick="sudokuErase()">Sil</button><button onclick="sudokuCheck()">Hataları Kontrol Et</button><button onclick="newSudoku()">Yeni Oyun</button></div>'+
 '<div class="sudoku-status" id="sudokuStatus">Bir kare seç ve sayı yerleştir.</div></div>';

 document.getElementById('sudokuLevel').addEventListener('change',newSudoku);
 newSudoku();
}

function newSudoku(){
 clearInterval(sudokuTimer);
 sudokuSeconds=0;

 const level=document.getElementById('sudokuLevel').value;
 const solution=createSudokuSolution();
 const puzzle=solution.map(r=>r.slice());
 const removeCount=level==='easy'?36:level==='hard'?54:46;

 shuffleArray(Array.from({length:81},(_,i)=>i)).slice(0,removeCount).forEach(i=>{
  puzzle[Math.floor(i/9)][i%9]=0;
 });

 sudokuState={
  solution,
  board:puzzle.map(r=>r.slice()),
  given:puzzle.map(r=>r.map(v=>v!==0)),
  selected:null,
  wrong:new Set()
 };

 drawSudoku();
 document.getElementById('sudokuStatus').textContent='Bir kare seç ve sayı yerleştir.';

 sudokuTimer=setInterval(()=>{
  sudokuSeconds++;
  updateSudokuInfo();
 },1000);
}

function drawSudoku(){
 const board=document.getElementById('sudokuBoard');
 if(!board||!sudokuState)return;

 board.innerHTML='';

 for(let r=0;r<9;r++){
  for(let c=0;c<9;c++){
   const i=r*9+c,v=sudokuState.board[r][c],b=document.createElement('button');

   b.className='s-cell';
   b.textContent=v||'';

   if(sudokuState.given[r][c])b.classList.add('given');

   if(sudokuState.selected===i)b.classList.add('selected');

   if(sudokuState.selected!==null){
    const sr=Math.floor(sudokuState.selected/9),sc=sudokuState.selected%9;

    if(i!==sudokuState.selected&&(r===sr||c===sc||(Math.floor(r/3)===Math.floor(sr/3)&&Math.floor(c/3)===Math.floor(sc/3))))
     b.classList.add('related');

    const sv=sudokuState.board[sr][sc];
    if(sv&&v===sv&&i!==sudokuState.selected)b.classList.add('same-number');
   }

   if(sudokuState.wrong.has(i))b.classList.add('wrong');

   b.onclick=()=>{
    sudokuState.selected=i;
    drawSudoku();
   };

   board.appendChild(b);
  }
 }

 updateSudokuInfo();
}

function sudokuEnter(n){
 if(!sudokuState||sudokuState.selected===null){
  document.getElementById('sudokuStatus').textContent='Önce bir kare seçmelisin.';
  return;
 }

 const i=sudokuState.selected,r=Math.floor(i/9),c=i%9;

 if(sudokuState.given[r][c]){
  document.getElementById('sudokuStatus').textContent='Bu sayı başlangıçta verilmiş, değiştirilemez.';
  return;
 }

 sudokuState.board[r][c]=n;
 sudokuState.wrong.delete(i);
 drawSudoku();

 if(sudokuIsComplete())finishSudoku();
 else document.getElementById('sudokuStatus').textContent='Sayı yerleştirildi.';
}

function sudokuErase(){
 if(!sudokuState||sudokuState.selected===null)return;

 const i=sudokuState.selected,r=Math.floor(i/9),c=i%9;

 if(sudokuState.given[r][c]){
  document.getElementById('sudokuStatus').textContent='Başlangıç sayısı silinemez.';
  return;
 }

 sudokuState.board[r][c]=0;
 sudokuState.wrong.delete(i);
 drawSudoku();
 document.getElementById('sudokuStatus').textContent='Kare temizlendi.';
}

function sudokuCheck(){
 if(!sudokuState)return;

 sudokuState.wrong.clear();
 let errors=0,empty=0;

 for(let r=0;r<9;r++){
  for(let c=0;c<9;c++){
   const v=sudokuState.board[r][c];
   if(!v)empty++;
   else if(v!==sudokuState.solution[r][c]){
    sudokuState.wrong.add(r*9+c);
    errors++;
   }
  }
 }

 drawSudoku();

 if(errors)document.getElementById('sudokuStatus').textContent=errors+' hatalı sayı bulundu.';
 else if(empty)document.getElementById('sudokuStatus').textContent='Şu ana kadar hata yok. '+empty+' boş kare kaldı.';
 else finishSudoku();
}

function sudokuIsComplete(){
 for(let r=0;r<9;r++){
  for(let c=0;c<9;c++){
   if(sudokuState.board[r][c]!==sudokuState.solution[r][c])return false;
  }
 }
 return true;
}

function finishSudoku(){
 clearInterval(sudokuTimer);
 document.getElementById('sudokuStatus').textContent='Tebrikler! Sudoku tamamlandı. 🎉';
}

function updateSudokuInfo(){
 if(!sudokuState)return;

 const m=String(Math.floor(sudokuSeconds/60)).padStart(2,'0');
 const s=String(sudokuSeconds%60).padStart(2,'0');
 const t=document.getElementById('sudokuTime');
 const rem=document.getElementById('sudokuRemaining');

 if(t)t.textContent='Süre: '+m+':'+s;

 if(rem){
  let n=0;
  sudokuState.board.forEach(row=>row.forEach(v=>{if(!v)n++}));
  rem.textContent='Kalan: '+n;
 }
}

/* SNAKE */
let snakeTimer=null,snake=[],snakeFood={x:10,y:10},snakeDirection='right',nextSnakeDirection='right',snakeScore=0,snakeOver=false,snakePaused=false,snakeSpeed=150,snakeCanvas=null,snakeCtx=null;
const SNAKE_SIZE=20,SNAKE_CELLS=16;

function renderSnake(){
 document.getElementById('phoneAppContent').innerHTML=
 '<div class="snake-wrap">'+
 '<div class="snake-top"><span>PIXEL SNAKE</span><span>SKOR: <strong id="snakeScore">0</strong></span></div>'+
 '<div class="snake-canvas-wrap"><canvas id="snakeCanvas" width="320" height="320"></canvas></div>'+
 '<div class="snake-status" id="snakeStatus">Yön tuşlarıyla yılanı hareket ettir.</div>'+
 '<div class="snake-controls"><button class="empty"></button><button onclick="changeSnakeDirection(\'up\')">▲</button><button class="empty"></button>'+
 '<button onclick="changeSnakeDirection(\'left\')">◀</button><button onclick="changeSnakeDirection(\'down\')">▼</button><button onclick="changeSnakeDirection(\'right\')">▶</button></div>'+
 '<div class="snake-actions"><button onclick="toggleSnakePause()" id="snakePauseButton">Duraklat</button><button onclick="startSnake()">Yeniden Başlat</button></div>'+
 '<div class="muted" style="text-align:center;margin-top:10px;font-size:10px">Yön tuşlarını kullan veya oyun alanında parmağını kaydır.</div></div>';

 snakeCanvas=document.getElementById('snakeCanvas');
 snakeCtx=snakeCanvas.getContext('2d');
 snakeCanvas.addEventListener('pointerdown',snakePointerDown);
 snakeCanvas.addEventListener('pointerup',snakePointerUp);
 startSnake();
}

function startSnake(){
 clearInterval(snakeTimer);
 snake=[{x:5,y:8},{x:4,y:8},{x:3,y:8}];
 snakeDirection=nextSnakeDirection='right';
 snakeScore=0;
 snakeOver=snakePaused=false;
 snakeSpeed=150;
 placeSnakeFood();
 updateSnakeScore();
 drawSnake();

 const st=document.getElementById('snakeStatus');
 if(st)st.textContent='Yılan hareket ediyor!';

 const pb=document.getElementById('snakePauseButton');
 if(pb)pb.textContent='Duraklat';

 snakeTimer=setInterval(snakeTick,snakeSpeed);
}

function stopSnake(){
 clearInterval(snakeTimer);
 snakeTimer=null;
}

function placeSnakeFood(){
 do{
  snakeFood={x:Math.floor(Math.random()*SNAKE_CELLS),y:Math.floor(Math.random()*SNAKE_CELLS)};
 }while(snake.some(p=>p.x===snakeFood.x&&p.y===snakeFood.y));
}

function changeSnakeDirection(d){
 if(snakeOver||snakePaused)return;

 const opp={up:'down',down:'up',left:'right',right:'left'};
 if(d!==opp[snakeDirection])nextSnakeDirection=d;
}

function snakeTick(){
 if(snakeOver||snakePaused)return;

 snakeDirection=nextSnakeDirection;
 const h={...snake[0]};

 if(snakeDirection==='up')h.y--;
 if(snakeDirection==='down')h.y++;
 if(snakeDirection==='left')h.x--;
 if(snakeDirection==='right')h.x++;

 const eating=h.x===snakeFood.x&&h.y===snakeFood.y;

 if(h.x<0||h.x>=SNAKE_CELLS||h.y<0||h.y>=SNAKE_CELLS){
  endSnake();
  return;
 }

 const body=eating?snake:snake.slice(0,-1);
 if(body.some(p=>p.x===h.x&&p.y===h.y)){
  endSnake();
  return;
 }

 snake.unshift(h);

 if(eating){
  snakeScore+=10;
  placeSnakeFood();
  updateSnakeScore();

  const ns=Math.max(65,150-Math.floor(snakeScore/30)*10);

  if(ns!==snakeSpeed){
   snakeSpeed=ns;
   clearInterval(snakeTimer);
   snakeTimer=setInterval(snakeTick,snakeSpeed);
  }
 }else{
  snake.pop();
 }

 drawSnake();
}

function drawSnake(){
 if(!snakeCtx)return;

 const ctx=snakeCtx,cell=SNAKE_SIZE;
 ctx.fillStyle='#050a07';
 ctx.fillRect(0,0,320,320);
 ctx.strokeStyle='#142419';
 ctx.lineWidth=1;

 for(let i=0;i<=SNAKE_CELLS;i++){
  ctx.beginPath();
  ctx.moveTo(i*cell,0);
  ctx.lineTo(i*cell,320);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0,i*cell);
  ctx.lineTo(320,i*cell);
  ctx.stroke();
 }

 ctx.fillStyle='#ff4545';
 ctx.fillRect(snakeFood.x*cell+3,snakeFood.y*cell+3,14,14);
 ctx.fillStyle='#ffaaaa';
 ctx.fillRect(snakeFood.x*cell+5,snakeFood.y*cell+5,4,4);

 snake.forEach((p,i)=>{
  ctx.fillStyle=i===0?'#b5ff83':'#4eae56';
  ctx.fillRect(p.x*cell+1,p.y*cell+1,18,18);

  if(i===0){
   ctx.fillStyle='#102014';

   if(snakeDirection==='right'||snakeDirection==='left'){
    ctx.fillRect(p.x*cell+(snakeDirection==='right'?12:4),p.y*cell+4,3,3);
    ctx.fillRect(p.x*cell+(snakeDirection==='right'?12:4),p.y*cell+12,3,3);
   }else{
    ctx.fillRect(p.x*cell+4,p.y*cell+(snakeDirection==='down'?12:4),3,3);
    ctx.fillRect(p.x*cell+12,p.y*cell+(snakeDirection==='down'?12:4),3,3);
   }
  }
 });

 if(snakeOver||snakePaused){
  ctx.fillStyle='#000b';
  ctx.fillRect(0,0,320,320);
  ctx.fillStyle=snakeOver?'#ff7777':'#fff';
  ctx.font='bold 24px monospace';
  ctx.textAlign='center';
  ctx.fillText(snakeOver?'OYUN BİTTİ':'DURAKLATILDI',160,165);

  if(snakeOver){
   ctx.fillStyle='#fff';
   ctx.font='15px monospace';
   ctx.fillText('Skor: '+snakeScore,160,195);
  }
 }
}

function endSnake(){
 snakeOver=true;
 clearInterval(snakeTimer);
 const s=document.getElementById('snakeStatus');
 if(s)s.textContent='Oyun bitti! Yeniden başlatabilirsin.';
 drawSnake();
}

function updateSnakeScore(){
 const s=document.getElementById('snakeScore');
 if(s)s.textContent=snakeScore;
}

function toggleSnakePause(){
 if(snakeOver)return;

 snakePaused=!snakePaused;
 const b=document.getElementById('snakePauseButton');
 const s=document.getElementById('snakeStatus');

 if(snakePaused){
  clearInterval(snakeTimer);
  if(b)b.textContent='Devam Et';
  if(s)s.textContent='Oyun duraklatıldı.';
 }else{
  if(b)b.textContent='Duraklat';
  if(s)s.textContent='Yılan hareket ediyor!';
  snakeTimer=setInterval(snakeTick,snakeSpeed);
 }

 drawSnake();
}

let snakeTouchStart=null;

function snakePointerDown(e){
 snakeTouchStart={x:e.clientX,y:e.clientY};
}

function snakePointerUp(e){
 if(!snakeTouchStart)return;

 const dx=e.clientX-snakeTouchStart.x;
 const dy=e.clientY-snakeTouchStart.y;

 if(Math.abs(dx)>Math.abs(dy)){
  if(dx>12)changeSnakeDirection('right');
  if(dx< -12)changeSnakeDirection('left');
 }else{
  if(dy>12)changeSnakeDirection('down');
  if(dy< -12)changeSnakeDirection('up');
 }

 snakeTouchStart=null;
}

document.addEventListener('keydown',e=>{
 if(!document.getElementById('phoneScreen').classList.contains('active')||
 !document.getElementById('phoneAppView').classList.contains('active')||
 document.getElementById('phoneAppTitle').textContent.indexOf('Snake')===-1)return;

 const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};

 if(keys[e.key]){
  e.preventDefault();
  changeSnakeDirection(keys[e.key]);
 }
});

/* =====================================================
   YAPBOZ OYUNU - TELEFON İÇİ ENTEGRASYONU
===================================================== */

let puzzleStage=null;
let puzzleImg=null;
let puzzlePieces=[];
let puzzleSelected=null;
let puzzlePlacedCount=0;
let puzzleCellW=100;
let puzzleCellH=100;
let puzzleTab=20;
let puzzleSourceCanvas=null;
let puzzleSourceW=500;
let puzzleSourceH=1000;
let puzzleEdges=null;
let puzzleDragState=null;
let puzzleImageUrl='';

const PUZZLE_COLS=5;
const PUZZLE_ROWS=10;
const PUZZLE_TOTAL=50;

const PUZZLE_IMAGES=[
 {url:'https://i.hizliresim.com/0pmppmku.jpg',name:'Fantastik Mağara'},
 {url:'https://i.hizliresim.com/ug6hmw6q.jpg',name:'Gizemli Dünya'},
 {url:'https://i.hizliresim.com/unsjcdqm.jpg',name:'Yıldızlı Kamp'},
 {url:'https://i.hizliresim.com/4zzvnngk.jpg',name:'Büyülü Şelale'},
 {url:'https://i.hizliresim.com/id6jc0tz.jpg',name:'Kayıp Vaha'}
];

function renderPuzzle(){
 puzzleFinaleReset();
 puzzleStage='selection';

 const content=document.getElementById('phoneAppContent');

 content.innerHTML=`
 <div id="puzzleRoot">

  <div id="puzzleSelectionScreen">
   <h3>YAPBOZ OYUNU</h3>
   <p>Oynamak istediğin görseli seç</p>

   <div class="pz-image-choices">
    ${PUZZLE_IMAGES.map((im,i)=>`
     <div class="pz-image-choice" data-index="${i}">
      <img src="${im.url}" alt="${im.name}">
      <span>${im.name}</span>
     </div>
    `).join('')}
   </div>
  </div>

  <div id="puzzleApp">

   <div class="pz-header">
    <h3 id="puzzleGameTitle">FANTASTİK MAĞARA</h3>
    <div id="puzzleCount">0 / 50 parça</div>
   </div>

   <div id="puzzleProgress"><div id="puzzleBar"></div></div>

   <div id="puzzleInstruction">Bir parçaya dokun, ardından tahtadaki yerine dokun.</div>

   <div id="puzzleBoardWrap">
    <div id="puzzleBoard">
     <img id="puzzleReference" src="" alt="">
     <div id="puzzleSlots"></div>
     <div id="puzzlePlaced"></div>
    </div>
   </div>

   <div id="puzzleTrayLabel">
    <span>PARÇALAR</span>
    <span>Yatay kaydır</span>
   </div>

   <div id="puzzleTray"></div>

   <div class="pz-actions">
    <button id="puzzleShuffle">Parçaları karıştır</button>
    <button id="puzzleRestart">Baştan başla</button>
   </div>

   <div id="puzzleComplete" hidden></div>

  </div>
 </div>`;

 content.querySelectorAll('.pz-image-choice').forEach(choice=>{
  choice.addEventListener('click',()=>{
   const index=Number(choice.dataset.index);
   puzzleChooseImage(index);
  });
 });
}

function puzzleBack(){
 if(puzzleStage==='game'){
  puzzleStage='selection';

  const selection=document.getElementById('puzzleSelectionScreen');
  const app=document.getElementById('puzzleApp');
  const complete=document.getElementById('puzzleComplete');

  if(selection)selection.style.display='flex';
  if(app)app.style.display='none';
  if(complete)complete.classList.remove('show');

  puzzleDragState=null;
  puzzleSelected=null;
  return;
 }

 if(puzzleStage==='selection'){
  puzzleStage=null;
  document.getElementById('phoneAppView').classList.remove('active');
 }
}

function puzzleChooseImage(index){
 const chosen=PUZZLE_IMAGES[index];
 if(!chosen)return;

 puzzleStage='game';
 puzzleImageUrl=chosen.url;

 document.getElementById('puzzleSelectionScreen').style.display='none';
 document.getElementById('puzzleApp').style.display='flex';

 document.getElementById('puzzleGameTitle').textContent=chosen.name.toLocaleUpperCase('tr-TR');
 document.getElementById('puzzleReference').src=chosen.url;
 document.getElementById('puzzleInstruction').textContent='Görsel yükleniyor...';

 puzzleImg=new Image();
 puzzleImg.onload=()=>{
  if(puzzleStage==='game')puzzleInit();
 };
 puzzleImg.onerror=()=>{
  const instruction=document.getElementById('puzzleInstruction');
  if(instruction)instruction.textContent='Görsel yüklenemedi. Bağlantıyı kontrol et.';
 };
 puzzleImg.src=chosen.url;
}

function puzzleBuildEdges(){
 const horizontal=Array.from({length:PUZZLE_ROWS+1},()=>Array(PUZZLE_COLS).fill(0));
 const vertical=Array.from({length:PUZZLE_ROWS},()=>Array(PUZZLE_COLS+1).fill(0));

 for(let r=1;r<PUZZLE_ROWS;r++){
  for(let c=0;c<PUZZLE_COLS;c++){
   horizontal[r][c]=Math.random()<.5?1:-1;
  }
 }

 for(let r=0;r<PUZZLE_ROWS;r++){
  for(let c=1;c<PUZZLE_COLS;c++){
   vertical[r][c]=Math.random()<.5?1:-1;
  }
 }

 return {horizontal,vertical};
}

function puzzleEdgePath(ctx,x1,y1,x2,y2,sign){
 const dx=x2-x1;
 const dy=y2-y1;
 const len=Math.hypot(dx,dy);

 if(!sign){
  ctx.lineTo(x2,y2);
  return;
 }

 const nx=-dy/len;
 const ny=dx/len;
 const depth=puzzleTab*sign;

 function point(t,offset=0){
  return {
   x:x1+dx*t+nx*depth*offset,
   y:y1+dy*t+ny*depth*offset
  };
 }

 const start=point(.28);
 const neckStart=point(.36,.12);
 const shoulderStart=point(.40,.65);
 const bulbStart=point(.45,1);
 const bulbMiddle=point(.50,1.10);
 const bulbEnd=point(.55,1);
 const shoulderEnd=point(.60,.65);
 const neckEnd=point(.64,.12);
 const finish=point(.72);

 ctx.lineTo(start.x,start.y);

 ctx.bezierCurveTo(
  point(.32,0).x,point(.32,0).y,
  neckStart.x,neckStart.y,
  shoulderStart.x,shoulderStart.y
 );

 ctx.bezierCurveTo(
  point(.42,.90).x,point(.42,.90).y,
  point(.43,1).x,point(.43,1).y,
  bulbStart.x,bulbStart.y
 );

 ctx.bezierCurveTo(
  point(.47,1.12).x,point(.47,1.12).y,
  point(.48,1.12).x,point(.48,1.12).y,
  bulbMiddle.x,bulbMiddle.y
 );

 ctx.bezierCurveTo(
  point(.52,1.12).x,point(.52,1.12).y,
  point(.53,1.12).x,point(.53,1.12).y,
  bulbEnd.x,bulbEnd.y
 );

 ctx.bezierCurveTo(
  point(.57,1).x,point(.57,1).y,
  point(.58,.90).x,point(.58,.90).y,
  shoulderEnd.x,shoulderEnd.y
 );

 ctx.bezierCurveTo(
  neckEnd.x,neckEnd.y,
  point(.68,0).x,point(.68,0).y,
  finish.x,finish.y
 );

 ctx.lineTo(x2,y2);
}

function puzzleTracePiece(ctx,r,c){
 const x=puzzleTab;
 const y=puzzleTab;
 const w=puzzleCellW;
 const h=puzzleCellH;

 ctx.beginPath();
 ctx.moveTo(x,y);

 puzzleEdgePath(ctx,x,y,x+w,y,
  r===0?0:-puzzleEdges.horizontal[r][c]);

 puzzleEdgePath(ctx,x+w,y,x+w,y+h,
  c===PUZZLE_COLS-1?0:puzzleEdges.vertical[r][c+1]);

 puzzleEdgePath(ctx,x+w,y+h,x,y+h,
  r===PUZZLE_ROWS-1?0:puzzleEdges.horizontal[r+1][c]);

 puzzleEdgePath(ctx,x,y+h,x,y,
  c===0?0:-puzzleEdges.vertical[r][c]);

 ctx.closePath();
}

function puzzleMakePiece(r,c,drawOutline=true){
 const canvas=document.createElement('canvas');

 canvas.width=puzzleCellW+puzzleTab*2;
 canvas.height=puzzleCellH+puzzleTab*2;

 const ctx=canvas.getContext('2d');

 ctx.save();
 puzzleTracePiece(ctx,r,c);
 ctx.clip();

 // Her parça aynı ana görsel koordinat sisteminden kesilir.
 // Kaynak canvas yeniden ölçeklenmez: sadece parça penceresinin altına
 // kaydırılır; böylece komşu parçaların kenarları piksel piksel örtüşür.
 ctx.drawImage(
  puzzleSourceCanvas,
  puzzleTab-c*puzzleCellW,
  puzzleTab-r*puzzleCellH
 );

 ctx.restore();

 if(drawOutline){
  ctx.save();
  puzzleTracePiece(ctx,r,c);
  ctx.strokeStyle='#f3e8cf';
  ctx.lineWidth=2.1;
  ctx.stroke();
  ctx.restore();
 }

 return canvas;
}

function puzzleMakeSlotShape(r,c){
 const canvas=document.createElement('canvas');

 canvas.width=puzzleCellW+puzzleTab*2;
 canvas.height=puzzleCellH+puzzleTab*2;

 const ctx=canvas.getContext('2d');

 puzzleTracePiece(ctx,r,c);
 ctx.fillStyle='rgba(220,235,250,0.035)';
 ctx.fill();
 ctx.strokeStyle='rgba(220,235,250,0.24)';
 ctx.lineWidth=2.2;
 ctx.stroke();

 return canvas;
}

function puzzleKey(r,c){
 return r*PUZZLE_COLS+c;
}

function puzzleUpdateCount(){
 const countEl=document.getElementById('puzzleCount');
 const bar=document.getElementById('puzzleBar');

 if(countEl)countEl.textContent=puzzlePlacedCount+' / '+PUZZLE_TOTAL+' parça';
 if(bar)bar.style.width=(puzzlePlacedCount/PUZZLE_TOTAL*100)+'%';
}

function puzzleSetSelected(id){
 puzzleSelected=id;

 document.querySelectorAll('#puzzleRoot .pz-piece.selected')
 .forEach(e=>e.classList.remove('selected'));

 document.querySelectorAll('#puzzleRoot .pz-slot.selected')
 .forEach(e=>e.classList.remove('selected'));

 const instruction=document.getElementById('puzzleInstruction');

 if(id!==null){
  const p=document.querySelector('#puzzleRoot .pz-piece[data-id="'+id+'"]');
  if(p)p.classList.add('selected');

  const piece=puzzlePieces[id];

  if(piece.location==='board'){
   const s=document.querySelector(
    '#puzzleRoot .pz-slot[data-index="'+puzzleKey(piece.targetRow,piece.targetCol)+'"]'
   );
   if(s)s.classList.add('selected');
  }

  if(instruction)instruction.textContent='Parçayı sürükleyebilir veya hedef alana dokunabilirsin.';
 }else{
  if(instruction)instruction.textContent='Bir parçaya dokun, ardından tahtadaki yerine dokun.';
 }
}

function puzzleCreateDragGhost(piece,x,y){
 const ghost=document.createElement('div');
 ghost.className='pz-drag-ghost';

 const canvas=piece.canvas.cloneNode(true);
 ghost.appendChild(canvas);

 document.body.appendChild(ghost);
 puzzleMoveDragGhost(ghost,x,y);

 return ghost;
}

function puzzleMoveDragGhost(ghost,x,y){
 ghost.style.left=x+'px';
 ghost.style.top=y+'px';
}

function puzzleStartPieceInteraction(holder,piece){
 holder.addEventListener('click',e=>{
  e.stopPropagation();

  if(piece.location==='board'&&!piece.correct){
   const now=Date.now();

   if(piece.lastTap&&now-piece.lastTap<400){
    piece.lastTap=0;
    puzzleReturnToTray(piece);
    return;
   }

   piece.lastTap=now;
   puzzleSetSelected(piece.id);

   const instruction=document.getElementById('puzzleInstruction');
   if(instruction)instruction.textContent='Parçayı geri almak için aynı parçaya bir kez daha hızlıca dok.';
   return;
  }

  if(!puzzleDragState)puzzleSetSelected(piece.id);
 });

 holder.addEventListener('pointerdown',e=>{
  if(piece.correct)return;
  if(e.button!==undefined&&e.button!==0)return;

  e.preventDefault();
  e.stopPropagation();

  puzzleSetSelected(piece.id);

  puzzleDragState={
   piece,
   startX:e.clientX,
   startY:e.clientY,
   startScrollLeft:document.getElementById('puzzleTray').scrollLeft,
   pointerType:e.pointerType,
   moved:false,
   mode:'pending',
   ghost:null
  };

  document.addEventListener('pointermove',puzzleOnPointerMove);
  document.addEventListener('pointerup',puzzleOnPointerUp,{once:true});
 });
}

function puzzleOnPointerMove(e){
 if(!puzzleDragState)return;

 const dx=e.clientX-puzzleDragState.startX;
 const dy=e.clientY-puzzleDragState.startY;
 const tray=document.getElementById('puzzleTray');

 if(puzzleDragState.mode==='scroll'){
  tray.scrollLeft=puzzleDragState.startScrollLeft-dx;
  puzzleDragState.moved=true;
  return;
 }

 if(puzzleDragState.mode==='pending'&&Math.hypot(dx,dy)>8){
  if(
   puzzleDragState.piece.location==='tray'&&
   puzzleDragState.pointerType==='touch'&&
   Math.abs(dx)>Math.abs(dy)*1.15
  ){
   puzzleDragState.mode='scroll';
   tray.scrollLeft=puzzleDragState.startScrollLeft-dx;
   puzzleDragState.moved=true;
   return;
  }

  puzzleDragState.mode='drag';
  puzzleDragState.moved=true;

  puzzleDragState.ghost=puzzleCreateDragGhost(
   puzzleDragState.piece,
   e.clientX,
   e.clientY
  );
 }

 if(puzzleDragState.mode==='scroll'){
  tray.scrollLeft=puzzleDragState.startScrollLeft-dx;
  return;
 }

 if(puzzleDragState.mode==='drag'&&puzzleDragState.ghost){
  puzzleMoveDragGhost(puzzleDragState.ghost,e.clientX,e.clientY);
 }
}

function puzzleOnPointerUp(e){
 document.removeEventListener('pointermove',puzzleOnPointerMove);

 if(!puzzleDragState)return;

 const state=puzzleDragState;
 puzzleDragState=null;

 if(state.ghost)state.ghost.remove();
 if(state.mode==='scroll')return;
 if(!state.moved)return;
 if(!state.piece)return;

 const board=document.getElementById('puzzleBoard');
 const rect=board.getBoundingClientRect();

 if(
  e.clientX>=rect.left&&
  e.clientX<=rect.right&&
  e.clientY>=rect.top&&
  e.clientY<=rect.bottom
 ){
  const c=Math.min(PUZZLE_COLS-1,Math.floor((e.clientX-rect.left)/rect.width*PUZZLE_COLS));
  const r=Math.min(PUZZLE_ROWS-1,Math.floor((e.clientY-rect.top)/rect.height*PUZZLE_ROWS));

  puzzlePlaceSelected(r,c);
 }else{
  const instruction=document.getElementById('puzzleInstruction');
  if(instruction)instruction.textContent='Parçayı tahtadaki bir hedef alanın üzerine bırak.';
 }
}

function puzzleAddToTray(piece){
 const holder=document.createElement('div');

 holder.className='pz-piece';
 holder.dataset.id=piece.id;
 holder.appendChild(piece.canvas);

 document.getElementById('puzzleTray').appendChild(holder);

 piece.holder=holder;
 piece.location='tray';

 puzzleStartPieceInteraction(holder,piece);
}

function puzzleAddToBoard(piece,r,c,wrong){
 const holder=document.createElement('div');

 holder.className='pz-piece-on-board';
 holder.dataset.id=piece.id;
 holder.dataset.row=r;
 holder.dataset.col=c;

 const geometry=puzzleGetPieceGeometry(r,c);
 if(geometry){
  holder.style.left=geometry.left+'px';
  holder.style.top=geometry.top+'px';
  holder.style.width=geometry.width+'px';
  holder.style.height=geometry.height+'px';
 }

 holder.appendChild(piece.canvas);
 document.getElementById('puzzlePlaced').appendChild(holder);

 piece.holder=holder;
 piece.location='board';
 piece.targetRow=r;
 piece.targetCol=c;

 if(wrong){
  holder.classList.add('wrong-glow');

  const slot=document.querySelector(
   '#puzzleRoot .pz-slot[data-index="'+puzzleKey(r,c)+'"]'
  );

  slot.classList.add('wrong');
  setTimeout(()=>slot.classList.remove('wrong'),500);
 }

 puzzleStartPieceInteraction(holder,piece);
 requestAnimationFrame(puzzleSyncTrayPieceSizes);
}

function puzzleReturnToTray(piece){
 if(piece.correct)return;

 if(piece.holder)piece.holder.remove();

 const slot=document.querySelector(
  '#puzzleRoot .pz-slot[data-index="'+puzzleKey(piece.targetRow,piece.targetCol)+'"]'
 );

 if(slot){
  slot.dataset.occupied='0';
  slot.dataset.id='';
 }

 piece.holder=null;
 piece.location='tray';
 piece.targetRow=null;
 piece.targetCol=null;
 piece.lastTap=0;

 puzzleAddToTray(piece);

 if(puzzleSelected===piece.id)puzzleSetSelected(null);

 const instruction=document.getElementById('puzzleInstruction');
 if(instruction)instruction.textContent='Parça tepsiye geri döndü.';
}

function puzzlePlaceSelected(r,c){
 if(puzzleSelected===null)return;

 const piece=puzzlePieces[puzzleSelected];
 if(!piece||piece.correct)return;

 const slot=document.querySelector(
  '#puzzleRoot .pz-slot[data-index="'+puzzleKey(r,c)+'"]'
 );

 if(!slot||slot.dataset.occupied==='1')return;

 if(piece.location==='board'){
  const oldSlot=document.querySelector(
   '#puzzleRoot .pz-slot[data-index="'+puzzleKey(piece.targetRow,piece.targetCol)+'"]'
  );

  if(oldSlot){
   oldSlot.dataset.occupied='0';
   oldSlot.dataset.id='';
  }
 }

 if(piece.holder)piece.holder.remove();

 const correct=piece.r===r&&piece.c===c;

 puzzleSetSelected(null);

 slot.dataset.occupied='1';
 slot.dataset.id=piece.id;

 puzzleAddToBoard(piece,r,c,!correct);

 if(correct){
  piece.correct=true;
  piece.lastTap=0;
  puzzlePlacedCount++;
  puzzleUpdateCount();

  const slotCanvas=slot.querySelector('canvas');
  if(slotCanvas)slotCanvas.remove();

  const cleanCanvas=puzzleMakePiece(piece.r,piece.c,false);
  piece.canvas=cleanCanvas;

  piece.holder.replaceChild(cleanCanvas,piece.holder.firstChild);

  piece.holder.classList.remove('wrong-glow');
  piece.holder.classList.add('correct-glow');

  setTimeout(()=>{
   if(piece.holder){
    piece.holder.classList.remove('correct-glow');
    piece.holder.style.filter='none';
   }
  },1250);

  piece.holder.style.pointerEvents='none';
  piece.holder.style.zIndex='2';

  if(puzzlePlacedCount===PUZZLE_TOTAL){
   puzzleStartFinale();
  }
 }else{
  piece.correct=false;
  piece.lastTap=0;

  const instruction=document.getElementById('puzzleInstruction');
  if(instruction)instruction.textContent='Yanlış yer! Kırmızı ışık yanıyor. İki kez dokunarak tepsiye geri alabilirsin.';
 }
}

function puzzleBuildBoard(){
 const slotsEl=document.getElementById('puzzleSlots');
 const placedEl=document.getElementById('puzzlePlaced');

 slotsEl.innerHTML='';
 placedEl.innerHTML='';

 for(let r=0;r<PUZZLE_ROWS;r++){
  for(let c=0;c<PUZZLE_COLS;c++){
   const s=document.createElement('div');

   s.className='pz-slot';
   s.dataset.index=puzzleKey(r,c);
   s.dataset.occupied='0';

   const shape=puzzleMakeSlotShape(r,c);
   s.appendChild(shape);

   s.addEventListener('click',()=>{
    if(!puzzleDragState)puzzlePlaceSelected(r,c);
   });

   slotsEl.appendChild(s);
  }
 }
}

let puzzleBoardResizeObserver=null;

/*
  Bütün yapboz ölçüleri gerçek grid hücrelerinden alınır.
  getBoundingClientRect() ekran/transform ölçüsünü verir; CSS left/top ise
  yerel layout pikseli ister. Bu yüzden ekran ölçüsü layout ölçüsüne çevrilir.
  Böylece telefon arayüzü ölçeklense bile parça ile yuva aynı geometride kalır.
*/
function puzzleGetPieceGeometry(r,c){
 const board=document.getElementById('puzzleBoard');
 const slot=document.querySelector('#puzzleRoot .pz-slot[data-index="'+puzzleKey(r,c)+'"]');
 if(!board||!slot)return null;

 const boardRect=board.getBoundingClientRect();
 const slotRect=slot.getBoundingClientRect();
 const layoutW=board.clientWidth;
 const layoutH=board.clientHeight;
 if(!boardRect.width||!boardRect.height||!layoutW||!layoutH||!slotRect.width||!slotRect.height)return null;

 const scaleX=layoutW/boardRect.width;
 const scaleY=layoutH/boardRect.height;
 const cellW=slotRect.width*scaleX;
 const cellH=slotRect.height*scaleY;
 const tabX=puzzleTab*(cellW/puzzleCellW);
 const tabY=puzzleTab*(cellH/puzzleCellH);
 const left=(slotRect.left-boardRect.left)*scaleX-tabX;
 const top=(slotRect.top-boardRect.top)*scaleY-tabY;

 return {
  cellW,cellH,tabX,tabY,left,top,
  width:cellW+2*tabX,
  height:cellH+2*tabY
 };
}

function puzzleSyncTrayPieceSizes(){
 const board=document.getElementById('puzzleBoard');
 const tray=document.getElementById('puzzleTray');
 if(!board||!tray||!board.clientWidth||!board.clientHeight)return;

 const sample=puzzleGetPieceGeometry(0,0);
 if(!sample)return;

 // Tepsideki parçalar gerçek hücre ölçüsüne göre ölçeklenir.
 document.querySelectorAll('#puzzleRoot .pz-piece').forEach(holder=>{
  holder.style.width=sample.width+'px';
  holder.style.height=sample.height+'px';
 });

 // Her yuvanın kendi gerçek ölçüsü kullanılır; yüzde 140 gibi yaklaşık
 // CSS ölçüleri ile JavaScript piksel ölçülerinin çakışması engellenir.
 document.querySelectorAll('#puzzleRoot .pz-slot').forEach(slot=>{
  const canvas=slot.querySelector('canvas');
  if(!canvas)return;
  const index=Number(slot.dataset.index);
  const r=Math.floor(index/PUZZLE_COLS);
  const c=index%PUZZLE_COLS;
  const g=puzzleGetPieceGeometry(r,c);
  if(!g)return;
  canvas.style.left=(-g.tabX)+'px';
  canvas.style.top=(-g.tabY)+'px';
  canvas.style.width=g.width+'px';
  canvas.style.height=g.height+'px';
 });

 // Tahtaya bırakılmış parçalar da aynı hücreden hesaplanır.
 document.querySelectorAll('#puzzleRoot .pz-piece-on-board').forEach(holder=>{
  const r=Number(holder.dataset.row);
  const c=Number(holder.dataset.col);
  const g=puzzleGetPieceGeometry(r,c);
  if(!g)return;
  holder.style.left=g.left+'px';
  holder.style.top=g.top+'px';
  holder.style.width=g.width+'px';
  holder.style.height=g.height+'px';
 });
}

function puzzleObserveBoardSize(){
 const board=document.getElementById('puzzleBoard');
 if(!board)return;
 if(puzzleBoardResizeObserver)puzzleBoardResizeObserver.disconnect();
 if('ResizeObserver' in window){
  puzzleBoardResizeObserver=new ResizeObserver(()=>{
   requestAnimationFrame(puzzleSyncTrayPieceSizes);
  });
  puzzleBoardResizeObserver.observe(board);
 }
 requestAnimationFrame(()=>requestAnimationFrame(puzzleSyncTrayPieceSizes));
}

function puzzleShuffleTray(){
 const inTray=puzzlePieces.filter(p=>p.location==='tray');

 for(let i=inTray.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [inTray[i],inTray[j]]=[inTray[j],inTray[i]];
 }

 inTray.forEach(p=>document.getElementById('puzzleTray').appendChild(p.holder));
}

function puzzleInit(){
 puzzleFinaleReset();
 // Kaynak görseli KIRPMADAN ve en-boy oranını bozmadan tahtaya yerleştir.
 // Tahtanın oranı görselin oranıyla aynı olduğundan görsel her yönden
 // eşit ölçeklenir; hiçbir kenar sündürülmez veya kesilmez.
 const imageRatio=puzzleImg.naturalWidth/puzzleImg.naturalHeight;
 if(imageRatio>=0.5){
  puzzleSourceW=500;
  puzzleSourceH=Math.max(1,Math.round(500/imageRatio));
 }else{
  puzzleSourceH=1000;
  puzzleSourceW=Math.max(1,Math.round(1000*imageRatio));
 }

 puzzleSourceCanvas=document.createElement('canvas');
 puzzleSourceCanvas.width=puzzleSourceW;
 puzzleSourceCanvas.height=puzzleSourceH;
 const ctx=puzzleSourceCanvas.getContext('2d');
 ctx.clearRect(0,0,puzzleSourceW,puzzleSourceH);
 ctx.drawImage(puzzleImg,0,0,puzzleSourceW,puzzleSourceH);

 const board=document.getElementById('puzzleBoard');
 if(board)board.style.aspectRatio=puzzleSourceW+' / '+puzzleSourceH;
 // Tahta referansı aynı orana sahip orijinal görseldir; canvas dataURL
 // kullanılmaz, böylece uzak görsellerde CORS nedeniyle parçalar kaybolmaz.
 const reference=document.getElementById('puzzleReference');
 if(reference){
  reference.src=puzzleImageUrl;
  reference.style.objectFit='fill';
 }

 puzzleCellW=puzzleSourceW/PUZZLE_COLS;
 puzzleCellH=puzzleSourceH/PUZZLE_ROWS;
 puzzleTab=Math.max(8,Math.min(puzzleCellW,puzzleCellH)*0.20);

 puzzleEdges=puzzleBuildEdges();

 puzzleBuildBoard();

 const tray=document.getElementById('puzzleTray');
 tray.innerHTML='';

 puzzlePieces=[];
 puzzlePlacedCount=0;
 puzzleSelected=null;
 puzzleDragState=null;

 document.getElementById('puzzleComplete').classList.remove('show');

 puzzleUpdateCount();

 for(let r=0;r<PUZZLE_ROWS;r++){
  for(let c=0;c<PUZZLE_COLS;c++){
   const id=puzzleKey(r,c);

   const piece={
    id,
    r,
    c,
    location:'tray',
    correct:false,
    targetRow:null,
    targetCol:null,
    lastTap:0,
    canvas:puzzleMakePiece(r,c)
   };

   puzzlePieces.push(piece);
   puzzleAddToTray(piece);
  }
 }

 puzzleShuffleTray();
 puzzleObserveBoardSize();

 const instruction=document.getElementById('puzzleInstruction');
 if(instruction)instruction.textContent='Bir parçaya dokun, ardından tahtadaki yerine dokun.';
}

function puzzleRestart(){
 if(!puzzleImg||!puzzleImg.complete)return;

 document.getElementById('puzzleComplete').classList.remove('show');
 puzzleInit();
}

function puzzleReturnToSelection(){
 puzzleStage='selection';

 document.getElementById('puzzleComplete').classList.remove('show');
 document.getElementById('puzzleApp').style.display='none';
 document.getElementById('puzzleSelectionScreen').style.display='flex';
}

/* =====================================================
   YAPBOZ TAMAMLANMA SAHNESİ
   Son parça → fotoğraf büyür → silikleşir → 1 sn bekler →
   yeşil yazı belirir → 1. dokunuş: yazı gider, fotoğraf netleşir →
   2. dokunuş: görsel seçme ekranı
===================================================== */
const PF_TEXT_LINES=['Sen','yanımdayken','baktığım','her manzara','büyüleyici'];
const PF_GLOW_DELAY=650;     /* son parçanın yeşil parıltısı için kısa bekleme */
const PF_GROW_MS=1900;       /* fotoğrafın büyümesi */
const PF_DIM_MS=2000;        /* silikleşme süresi */
const PF_DIM_OPACITY=0.28;   /* silik haldeki görünürlük (tamamen kaybolmaz) */
const PF_WAIT_MS=1000;       /* silikleşmeden sonra bekleme */
const PF_TEXT_IN_MS=2400;    /* yazının netleşmesi */
const PF_TEXT_OUT_MS=450;    /* yazının kaybolması */
const PF_RESTORE_MS=800;     /* fotoğrafın tekrar netleşmesi */
const PF_LEAVE_MS=600;       /* seçim ekranına geçiş */

let pfState='idle';  /* idle | growing | dimming | waiting | textIn | textReady | restoring | photoReady | leaving */
let pfTimers=[];
let pfOverlay=null;
let pfDone=false;    /* aynı tamamlanmada yalnızca bir kez çalışır */
let pfLastChange=0;

function pfLater(fn,ms){
  const t=setTimeout(fn,ms);
  pfTimers.push(t);
  return t;
}

function pfSetState(s){
  pfState=s;
  pfLastChange=Date.now();
}

function pfFitText(){
  const shell=document.getElementById('phoneShell');
  if(!shell||!pfOverlay)return;
  const w=shell.clientWidth,h=shell.clientHeight;
  /* En uzun satır 11 karakter: kenarlardan taşmaması için genişliğin %84'üne sığdır */
  const fs=Math.max(8,Math.floor(Math.min(w*0.84/11.2,h*0.06,30)));
  pfOverlay.style.setProperty('--pf-fs',fs+'px');
}

function puzzleFinaleReset(){
  pfTimers.forEach(clearTimeout);
  pfTimers=[];
  window.removeEventListener('resize',pfFitText);
  if(pfOverlay){pfOverlay.remove();pfOverlay=null;}
  pfState='idle';
  pfDone=false;
}

function puzzleStartFinale(){
  if(pfDone||pfState!=='idle')return;   /* yalnızca bir kez */
  const shell=document.getElementById('phoneShell');
  const board=document.getElementById('puzzleBoard');
  if(!shell||!board)return;

  pfDone=true;
  pfSetState('growing');

  const ov=document.createElement('div');
  ov.id='pzFinale';
  ov.innerHTML=
   '<div class="pf-bg"></div>'+
   '<div class="pf-photo"><img class="pf-img" alt=""></div>'+
   '<div class="pf-text"><div class="pf-lines">'+
   PF_TEXT_LINES.map(l=>'<div class="pf-line">'+l+'</div>').join('')+
   '</div></div>';

  shell.appendChild(ov);
  pfOverlay=ov;

  /* Tüm dokunuşlar bu katmanda yakalanır; alttaki oyuna hiçbir şey ulaşmaz */
  ov.addEventListener('pointerdown',pfOnTap);
  ['click','pointerup','touchstart','touchend','mousedown','dblclick','contextmenu'].forEach(ev=>{
    ov.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();});
  });
  ov.addEventListener('touchmove',e=>{e.preventDefault();},{passive:false});

  pfFitText();
  window.addEventListener('resize',pfFitText);

  /* Yazı tipini önceden yükle */
  if(document.fonts&&document.fonts.load){
   document.fonts.load('16px "Press Start 2P"').catch(()=>{});
  }

  const img=ov.querySelector('.pf-img');
  img.src=puzzleImageUrl;
  const decoded=img.decode?img.decode().catch(()=>{}):Promise.resolve();

  pfLater(()=>{
   Promise.race([decoded,new Promise(r=>setTimeout(r,1200))]).then(()=>{
    if(pfOverlay!==ov)return;
    pfGrow(ov,shell,board);
   });
  },PF_GLOW_DELAY);
}

function pfGrow(ov,shell,board){
  const photo=ov.querySelector('.pf-photo');
  const bg=ov.querySelector('.pf-bg');
  const sr=shell.getBoundingClientRect();
  const br=board.getBoundingClientRect();

  /* Başlangıç: tahtanın tam üstünde (aynı boyut, aynı oran) */
  photo.style.left=(br.left-sr.left)+'px';
  photo.style.top=(br.top-sr.top)+'px';
  photo.style.width=br.width+'px';
  photo.style.height=br.height+'px';
  photo.style.visibility='visible';
  void photo.offsetWidth;

  const ease='cubic-bezier(.45,.05,.2,1)';
  photo.style.transition=
   'left '+PF_GROW_MS+'ms '+ease+',top '+PF_GROW_MS+'ms '+ease+
   ',width '+PF_GROW_MS+'ms '+ease+',height '+PF_GROW_MS+'ms '+ease;
  bg.style.transition='opacity '+PF_GROW_MS+'ms ease';

  requestAnimationFrame(()=>{
   requestAnimationFrame(()=>{
    if(pfOverlay!==ov)return;
    bg.style.opacity='1';
    photo.style.left='0px';
    photo.style.top='0px';
    photo.style.width=sr.width+'px';
    photo.style.height=sr.height+'px';
   });
  });

  pfLater(()=>{
   if(pfOverlay!==ov)return;
   /* Tam ekran: boyutu yüzdeye sabitle (ekran dönmesi/yeniden boyutlanmaya dayanıklı) */
   photo.style.transition='none';
   photo.style.left='0';
   photo.style.top='0';
   photo.style.width='100%';
   photo.style.height='100%';
   void photo.offsetWidth;
   pfDim(ov);
  },PF_GROW_MS+80);
}

function pfDim(ov){
  const photo=ov.querySelector('.pf-photo');
  pfSetState('dimming');
  photo.style.transition='opacity '+PF_DIM_MS+'ms ease';
  requestAnimationFrame(()=>{
   if(pfOverlay!==ov)return;
   photo.style.opacity=String(PF_DIM_OPACITY);
  });

  pfLater(()=>{
   if(pfOverlay!==ov)return;
   pfSetState('waiting');
   pfLater(()=>{
    if(pfOverlay!==ov)return;
    pfShowText(ov);
   },PF_WAIT_MS);
  },PF_DIM_MS+50);
}

function pfShowText(ov){
  const text=ov.querySelector('.pf-text');
  pfSetState('textIn');
  pfFitText();
  text.style.transition='opacity '+PF_TEXT_IN_MS+'ms ease,filter '+PF_TEXT_IN_MS+'ms ease';
  requestAnimationFrame(()=>{
   if(pfOverlay!==ov)return;
   text.style.opacity='1';
   text.style.filter='blur(0px)';
  });

  pfLater(()=>{
   if(pfOverlay!==ov)return;
   pfSetState('textReady');   /* ilk dokunuş artık aktif */
  },PF_TEXT_IN_MS+50);
}

function pfOnTap(e){
  e.preventDefault();
  e.stopPropagation();

  /* Çok hızlı art arda gelen dokunuşları yok say */
  if(Date.now()-pfLastChange<250)return;

  if(pfState==='textReady'){
   pfFirstTap();
  }else if(pfState==='photoReady'){
   pfSecondTap();
  }
  /* Diğer tüm aşamalarda dokunuş hiçbir şey yapmaz */
}

function pfFirstTap(){
  const ov=pfOverlay;
  if(!ov)return;
  const text=ov.querySelector('.pf-text');
  const photo=ov.querySelector('.pf-photo');
  pfSetState('restoring');

  text.style.transition='opacity '+PF_TEXT_OUT_MS+'ms ease';
  text.style.opacity='0';

  photo.style.transition='opacity '+PF_RESTORE_MS+'ms ease';
  photo.style.opacity='1';

  pfLater(()=>{
   if(pfOverlay!==ov)return;
   pfSetState('photoReady');  /* ikinci dokunuş artık aktif */
  },PF_RESTORE_MS+50);
}

function pfSecondTap(){
  const ov=pfOverlay;
  if(!ov)return;
  pfSetState('leaving');

  /* Altta görsel seçme ekranını hazırla, katmanı yumuşakça kaldır */
  puzzleReturnToSelection();

  ov.style.transition='opacity '+PF_LEAVE_MS+'ms ease';
  ov.style.pointerEvents='none';
  requestAnimationFrame(()=>{ov.style.opacity='0';});

  pfLater(()=>{
   window.removeEventListener('resize',pfFitText);
   if(pfOverlay===ov){ov.remove();pfOverlay=null;}
   pfState='idle';
  },PF_LEAVE_MS+60);
}

/* YAPBOZ DÜĞMELERİ */
document.addEventListener('click',e=>{
 if(e.target.id==='puzzleShuffle')puzzleShuffleTray();
 if(e.target.id==='puzzleRestart')puzzleRestart();
 if(e.target.id==='puzzlePlayAgain')puzzleReturnToSelection();
});



// Tam ekran yalnızca oyuncu Tam Ekran düğmesine bastığında açılır.
// Oyun alanının, telefon görselinin veya yapboz ölçülerinin CSS boyutlarına dokunulmaz.
async function toggleGameFullscreen(){
 const button=document.getElementById('fullscreenToggle');
 try{
  if(document.fullscreenElement || document.webkitFullscreenElement){
   if(document.exitFullscreen) await document.exitFullscreen();
   else if(document.webkitExitFullscreen) document.webkitExitFullscreen();
  }else{
   const target=document.documentElement;
   if(target.requestFullscreen){
    try{await target.requestFullscreen({navigationUI:'hide'});}
    catch(e){await target.requestFullscreen();}
   }else if(target.webkitRequestFullscreen){
    target.webkitRequestFullscreen();
   }else{
    button.textContent='Tam ekran desteklenmiyor';
    return;
   }
  }
 }catch(error){
  // Tarayıcı tam ekran izni vermezse oyun normal ölçülerinde çalışmaya devam eder.
 }
 updateFullscreenButton();
}
function updateFullscreenButton(){
 const button=document.getElementById('fullscreenToggle');
 if(!button)return;
 const active=!!(document.fullscreenElement || document.webkitFullscreenElement);
 button.textContent=active?'⤢ Tam Ekrandan Çık':'⛶ Tam Ekran';
}
document.addEventListener('fullscreenchange',updateFullscreenButton);
document.addEventListener('webkitfullscreenchange',updateFullscreenButton);

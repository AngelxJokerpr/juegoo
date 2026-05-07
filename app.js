let canvas = document.getElementById("game");
let ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

/* PLAYER */
let player = {x:100, y:0, vy:0, jump:false, w:30, h:50};

/* MOVIMIENTO */
let right=false, left=false;
let cameraX = 0;

/* NIVELES Y TIERRA */
let lives = 3;
let ground = canvas.height - 80;
let level = 0;

/* UI */
let storyText = document.getElementById("storyText");
let dialog = document.getElementById("dialog");

/* CINEMÁTICA */
let transition = false;
let transitionText = "";
let transitionTimer = 0;
function showChapter(text){
  transition = true;
  transitionText = text;
  transitionTimer = 120;
}

/* NIVELES */
let levels = [
  {name:"Disney 💖", text:"💖 Disney: el día donde ella me pidió ser su novio", start:0, end:4000},
  {name:"Crucero 🚢", text:"🚢 Crucero: entendí que quiero todo contigo", start:4000, end:8500},
  {name:"Disney 2 ✨", text:"✨ Disney otra vez: nuestro futuro juntos", start:8500, end:13000}
];

/* NPCS */
let npcs = [
  {x:700,text:"💖 Jonayliz es preciosa"},
  {x:1800,text:"💖 Te amo más que ayer, pero no más que mañana"},
  {x:5000,text:"💖 Contigo todo tiene sentido"},
  {x:9000,text:"💖 Eres mi destino"}
];

/* ENEMIGOS */
let enemies = [];
for(let i=0;i<150;i++){
  enemies.push({x:i*250+400, y:ground-50, dir:1, w:30, h:30});
}

/* PLATAFORMAS */
let platforms = [
  {x:0,y:ground,w:5000,h:20},
  {x:5200,y:ground-100,w:2000,h:20},
  {x:8500,y:ground-150,w:4000,h:20}
];

/* CONTROLES */
document.addEventListener("keydown",(e)=>{
  if(e.key==="ArrowRight") right=true;
  if(e.key==="ArrowLeft") left=true;
  if(e.key===" ") jump();
});
document.addEventListener("keyup",()=>{right=false; left=false;});
function jump(){if(!player.jump){player.vy=-15; player.jump=true;}}

/* START */
function start(){
  document.getElementById("intro").style.display="none";
  showChapter("CAPÍTULO 1");
  loop();
}

/* DIBUJOS */
function drawPlayer(p){
  ctx.fillStyle="#ffd1dc";
  ctx.fillRect(p.x,p.y,p.w,p.h);
}

function drawEnemy(e){
  ctx.fillStyle="red";
  ctx.fillRect(e.x,e.y,e.w,e.h);
}

function drawPlatform(p){
  ctx.fillStyle="#654321";
  ctx.fillRect(p.x,p.y,p.w,p.h);
}

/* GAME OVER */
function gameOver(){
  document.body.innerHTML = `
  <div style="display:flex;justify-content:center;align-items:center;height:100vh;background:black;color:white;text-align:center;">
  💔 Perdiste<br><button onclick="location.reload()">Reintentar</button>
  </div>`;
}

/* FINAL */
function endGame(){
  document.body.innerHTML = `
  <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;height:100vh;background:black;color:white;text-align:center;">
  💌 7 MESES CONTIGO 💌<br><br>
  Te amo más de lo que puedo explicar ❤️<br><br>
  <button onclick="location.reload()">Repetir historia</button>
  <br><br>
  <button onclick="alert('💍 Sí, quiero 😭❤️')">💍 ¿Te quieres casar conmigo?</button>
  </div>`;
}

/* LOOP */
function loop(){
ctx.clearRect(0,0,canvas.width,canvas.height);

/* movimiento */
if(right) player.x += 5;
if(left) player.x -= 5;

/* física */
player.vy += 0.8;
player.y += player.vy;

/* colisión plataformas */
player.jump=true;
platforms.forEach(p=>{
  if(player.x+player.w > p.x && player.x < p.x+p.w && player.y+player.h > p.y && player.y+player.h < p.y+p.h+10 && player.vy>=0){
    player.y = p.y - player.h;
    player.vy = 0;
    player.jump=false;
  }
});

/* cámara */
cameraX += (player.x - cameraX - 200)*0.08;
ctx.save();
ctx.translate(-cameraX,0);

/* enemigos */
enemies.forEach(e=>{
  e.x += e.dir*2;
  if(e.x>cameraX+canvas.width) e.dir=-1;
  if(e.x<cameraX) e.dir=1;

  drawEnemy(e);

  if(player.x < e.x+e.w && player.x+player.w > e.x && player.y < e.y+e.h && player.y+player.h > e.y){
    lives--;
    player.x = levels[level].start + 100;
    player.y = ground;
    if(lives<=0) gameOver();
  }
});

/* NPCs */
npcs.forEach(n=>{
  ctx.fillStyle="yellow";
  ctx.fillRect(n.x,ground-30,20,20);
  if(Math.abs(player.x-n.x)<80) dialog.innerHTML=n.text;
});

/* plataformas */
platforms.forEach(drawPlatform);

/* jugador */
drawPlayer(player);

ctx.restore();

/* HUD */
document.getElementById("hud").innerHTML = levels[level].name+" | ❤️ "+lives;
storyText.innerHTML = levels[level].text;

/* nivel / cinemática */
if(player.x>=levels[level].end && !transition){
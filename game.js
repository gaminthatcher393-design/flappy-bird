// Simple Flappy Bird implementation (vanilla canvas)
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const launch = document.getElementById('launch');
  const hud = document.getElementById('hud');
  const scoreEl = document.getElementById('score');
  const restartBtn = document.getElementById('restart');

  const W = canvas.width;
  const H = canvas.height;

  // Game state
  let bird, pipes, frame, score, running, started;

  function reset() {
    bird = { x: 80, y: H/2, vy: 0, radius: 14 };
    pipes = [];
    frame = 0;
    score = 0;
    running = true;
    started = false;
    updateHUD();
  }

  function startGame() {
    launch.hidden = true;
    hud.hidden = false;
    started = true;
    bird.vy = -6;
  }

  function updateHUD(){ scoreEl.textContent = String(score); }

  function spawnPipe(){
    const gap = 150;
    const minTop = 40;
    const maxTop = H - gap - 40;
    const top = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;
    pipes.push({ x: W + 10, top, passed:false });
  }

  function step(){
    if(!running) return;
    frame++;
    // physics
    bird.vy += 0.45; // gravity
    bird.y += bird.vy;

    // spawn pipes
    if(frame % 90 === 0) spawnPipe();

    // move pipes
    for(const p of pipes) p.x -= 2.6;

    // score and remove
    for(const p of pipes){
      if(!p.passed && p.x + 52 < bird.x){ p.passed = true; score++; updateHUD(); }
    }
    while(pipes.length && pipes[0].x < -100) pipes.shift();

    // collisions
    if(bird.y + bird.radius > H || bird.y - bird.radius < 0) endGame();
    for(const p of pipes){
      const pipeW = 52;
      const gap = 150;
      const inX = bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + pipeW;
      if(inX){
        if(bird.y - bird.radius < p.top || bird.y + bird.radius > p.top + gap){
          endGame();
        }
      }
    }
    draw();
    if(running) requestAnimationFrame(step);
  }

  function endGame(){ running = false; hud.hidden = false; launch.hidden = false; launch.querySelector('h1').textContent = 'Game Over'; }

  function draw(){
    // clear
    ctx.clearRect(0,0,W,H);
    // background sky (simple)
    ctx.fillStyle = '#70c5ce';
    ctx.fillRect(0,0,W,H);

    // ground
    ctx.fillStyle = '#ded895';
    ctx.fillRect(0,H-80,W,80);

    // pipes
    for(const p of pipes){
      ctx.fillStyle = '#4ec0a6';
      ctx.fillRect(p.x, 0, 52, p.top);
      ctx.fillRect(p.x, p.top + 150, 52, H - (p.top + 150) - 80);
      // pipe lip
      ctx.fillStyle = '#3aa88a';
      ctx.fillRect(p.x, p.top - 8, 52, 8);
      ctx.fillRect(p.x, p.top + 150, 52, 8);
    }

    // bird
    ctx.beginPath();
    ctx.fillStyle = '#ffdd57';
    ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI*2);
    ctx.fill();
    ctx.closePath();

    // simple wing
    ctx.fillStyle = '#ffbf2e';
    ctx.fillRect(bird.x - 6, bird.y - 4, 12, 4);
  }

  function flap(){
    if(!running) return;
    if(!started) startGame();
    bird.vy = -7.8;
  }

  // input
  window.addEventListener('keydown', e => { if(e.code === 'Space') { e.preventDefault(); flap(); } });
  canvas.addEventListener('click', flap);
  launch.addEventListener('click', () => { if(!running){ reset(); } startGame(); requestAnimationFrame(step); });
  restartBtn.addEventListener('click', () => { reset(); requestAnimationFrame(step); launch.hidden = true; hud.hidden = false; });

  // init
  reset();
  draw();
})();

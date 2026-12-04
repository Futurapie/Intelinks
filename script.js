(function() {
  const slider = document.getElementById('slider');
  const dotsContainer = document.getElementById('dots');
  if (!slider || !dotsContainer) return;

  const cards = slider.querySelectorAll('.card');

  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (i === 0) dot.classList.add('active');
    dotsContainer.appendChild(dot);
  });

  cards.forEach((card, i) => {
    if (i === 0) card.classList.add('active');
  });

  const dotsList = dotsContainer.querySelectorAll('.dot');

  let currentIndex = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let isHorizontalSwipe = null;

  function goToSlide(index) {
    cards[currentIndex].classList.remove('active');
    dotsList[currentIndex].classList.remove('active');
    currentIndex = index;
    cards[currentIndex].classList.add('active');
    dotsList[currentIndex].classList.add('active');
  }

  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    isHorizontalSwipe = null;
  }, { passive: true });

  slider.addEventListener('touchmove', (e) => {
    if (isHorizontalSwipe === null) {
      const dx = Math.abs(e.touches[0].clientX - touchStartX);
      const dy = Math.abs(e.touches[0].clientY - touchStartY);
      isHorizontalSwipe = dx > dy;
    }
    if (isHorizontalSwipe) {
      e.preventDefault();
    }
  }, { passive: false });

  slider.addEventListener('touchend', (e) => {
    if (!isHorizontalSwipe) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    const threshold = 40;

    if (diff > threshold && currentIndex < cards.length - 1) {
      goToSlide(currentIndex + 1);
    } else if (diff < -threshold && currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  });

  slider.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY > 0 && currentIndex < cards.length - 1) {
      goToSlide(currentIndex + 1);
    } else if (e.deltaY < 0 && currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }, { passive: false });

  let mouseStartX = 0;
  let isMouseDown = false;

  slider.addEventListener('mousedown', (e) => {
    mouseStartX = e.clientX;
    isMouseDown = true;
  });

  slider.addEventListener('mouseup', (e) => {
    if (!isMouseDown) return;
    const diff = mouseStartX - e.clientX;
    const threshold = 40;

    if (diff > threshold && currentIndex < cards.length - 1) {
      goToSlide(currentIndex + 1);
    } else if (diff < -threshold && currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
    isMouseDown = false;
  });
})();

// SCROLL FADE-IN OBSERVER
(function() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('section, .why-us, .title-section, .agency-section').forEach(el => {
    observer.observe(el);
  });
})();

// ACCORDION
(function() {
  document.querySelectorAll('.accordion-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const content = this.nextElementSibling;
      content.classList.toggle('open');
      this.classList.toggle('active');
    });
  });
})();



// NAV MENU
(function() {
  const navMenuBtn = document.getElementById('navMenuBtn');
  const navMenu = document.getElementById('navMenu');
  if (!navMenuBtn || !navMenu) return;

  navMenuBtn.addEventListener('click', () => {
    navMenuBtn.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  document.querySelectorAll('.nav-menu-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenuBtn.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });
})();

// SUPABASE SPOTS COUNTER
(function() {
  const spotsEl = document.getElementById('spotsCount');
  if (!spotsEl) return;

  const SUPABASE_URL = 'https://adpmfcpdnpazidkpvhkm.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_EdiJPmvtlrOBDg4jtBS9ig_kKwaUfwf';

  async function loadSpotsRemaining() {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/Spots?select=remaining&id=eq.1`, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });
      const data = await res.json();
      if (data && data[0]) {
        spotsEl.textContent = data[0].remaining;
      }
    } catch (err) {
      console.error('Failed to load spots:', err);
    }
  }

  loadSpotsRemaining();
})();

// DINO GAME
(function() {
  const dinoCanvas = document.getElementById('dinoCanvas');
  const dinoOverlay = document.getElementById('dinoOverlay');
  const dinoScoreEl = document.getElementById('dinoScore');
  if (!dinoCanvas || !dinoOverlay || !dinoScoreEl) return;

  const dinoCtx = dinoCanvas.getContext('2d');
  const W = dinoCanvas.width;
  const H = dinoCanvas.height;
  const groundY = H - 30;

  let player, obstacles, particles, score, gameRunning, speed, spawnTimer;

  function resetGame() {
    player = { x: 50, y: groundY - 46, w: 22, h: 46, vy: 0, jumping: false };
    obstacles = [];
    particles = [];
    score = 0;
    speed = 5;
    spawnTimer = 0;
    gameRunning = true;
    dinoOverlay.style.display = 'none';
    requestAnimationFrame(gameLoop);
  }

  function jump() {
    if (!gameRunning) return;
    if (!player.jumping) {
      player.vy = -11;
      player.jumping = true;
    }
  }

  function drawGamingPC(x, y, w, h, color, glow) {
    dinoCtx.save();
    dinoCtx.translate(x, y);
    dinoCtx.shadowColor = glow;
    dinoCtx.shadowBlur = 10;

    // MAIN CASE BODY
    dinoCtx.fillStyle = '#0a0a0a';
    dinoCtx.fillRect(0, 0, w, h);

    // OUTER FRAME BORDER
    dinoCtx.strokeStyle = color;
    dinoCtx.lineWidth = 1.5;
    dinoCtx.shadowBlur = 6;
    dinoCtx.strokeRect(0.5, 0.5, w - 1, h - 1);

    // FRONT MESH PANEL AREA
    const meshX = w * 0.12;
    const meshY = h * 0.1;
    const meshW = w * 0.76;
    const meshH = h * 0.65;

    dinoCtx.fillStyle = 'rgba(255,255,255,0.04)';
    dinoCtx.fillRect(meshX, meshY, meshW, meshH);



    // FRONT RGB FANS (2 stacked, glowing through mesh)
    const fanX = meshX + meshW / 2;
    const fanR = meshW * 0.32;
    const fan1Y = meshY + meshH * 0.28;
    const fan2Y = meshY + meshH * 0.72;

    [fan1Y, fan2Y].forEach(fanY => {
      dinoCtx.shadowBlur = 14;
      dinoCtx.strokeStyle = glow;
      dinoCtx.lineWidth = 2;
      dinoCtx.beginPath();
      dinoCtx.arc(fanX, fanY, fanR, 0, Math.PI * 2);
      dinoCtx.stroke();

      dinoCtx.fillStyle = glow;
      dinoCtx.shadowBlur = 10;
      dinoCtx.beginPath();
      dinoCtx.arc(fanX, fanY, fanR * 0.2, 0, Math.PI * 2);
      dinoCtx.fill();
    });

    // VERTICAL RGB ACCENT STRIP (side edge)
    dinoCtx.shadowBlur = 12;
    dinoCtx.fillStyle = glow;
    dinoCtx.fillRect(w * 0.02, h * 0.08, w * 0.03, h * 0.7);

    // TOP PANEL - power button + USB dot
    dinoCtx.shadowBlur = 8;
    dinoCtx.fillStyle = glow;
    dinoCtx.beginPath();
    dinoCtx.arc(w * 0.3, h * 0.05, w * 0.035, 0, Math.PI * 2);
    dinoCtx.fill();

    dinoCtx.fillStyle = 'rgba(255,255,255,0.5)';
    dinoCtx.beginPath();
    dinoCtx.arc(w * 0.45, h * 0.05, w * 0.02, 0, Math.PI * 2);
    dinoCtx.fill();

    // BOTTOM BASE - flat
    dinoCtx.shadowBlur = 0;
    dinoCtx.fillStyle = color;
    dinoCtx.fillRect(0, h * 0.88, w, h * 0.12);

    dinoCtx.restore();
  }

  function gameLoop() {
    if (!gameRunning) return;

    dinoCtx.clearRect(0, 0, W, H);

    dinoCtx.fillStyle = 'rgba(255,255,255,0.15)';
    for (let i = 0; i < 20; i++) {
      const sx = (i * 53 - (score * 0.4) % W + W) % W;
      const sy = (i * 17) % (groundY - 20);
      dinoCtx.fillRect(sx, sy, 2, 2);
    }

    dinoCtx.strokeStyle = '#fb0000';
    dinoCtx.lineWidth = 2;
    dinoCtx.beginPath();
    dinoCtx.moveTo(0, groundY);
    dinoCtx.lineTo(W, groundY);
    dinoCtx.stroke();

    player.vy += 0.6;
    player.y += player.vy;
    if (player.y > groundY - player.h) {
      player.y = groundY - player.h;
      player.vy = 0;
      player.jumping = false;
    }

    drawGamingPC(player.x, player.y, player.w, player.h, '#fb0000', '#fb0000');

    spawnTimer++;
    if (spawnTimer > 70 + Math.random() * 50) {
      obstacles.push({ x: W, y: groundY - 26, w: 18, h: 26 });
      spawnTimer = 0;
    }

    obstacles.forEach(obs => {
      obs.x -= speed;
      dinoCtx.fillStyle = '#ffffff';
      dinoCtx.shadowColor = '#ffffff';
      dinoCtx.shadowBlur = 8;
      dinoCtx.beginPath();
      dinoCtx.moveTo(obs.x, obs.y + obs.h);
      dinoCtx.lineTo(obs.x + obs.w / 2, obs.y);
      dinoCtx.lineTo(obs.x + obs.w, obs.y + obs.h);
      dinoCtx.closePath();
      dinoCtx.fill();
      dinoCtx.shadowBlur = 0;
    });
    obstacles = obstacles.filter(obs => obs.x + obs.w > 0);

    if (score % 3 === 0) {
      particles.push({ x: player.x, y: player.y + player.h, life: 1 });
    }
    particles.forEach(p => {
      p.x -= speed;
      p.life -= 0.03;
      dinoCtx.fillStyle = `rgba(251,0,0,${Math.max(p.life, 0)})`;
      dinoCtx.fillRect(p.x, p.y, 3, 3);
    });
    particles = particles.filter(p => p.life > 0);

    for (const obs of obstacles) {
      if (
        player.x < obs.x + obs.w - 4 &&
        player.x + player.w > obs.x + 4 &&
        player.y < obs.y + obs.h &&
        player.y + player.h > obs.y
      ) {
        gameRunning = false;
        dinoOverlay.style.display = 'flex';
        dinoOverlay.querySelector('p').textContent = `Nightmare Over. Tap to Retry`;
        return;
      }
    }

    score++;
    speed += 0.002;
    dinoScoreEl.textContent = `Score: ${score}`;

    requestAnimationFrame(gameLoop);
  }

  dinoOverlay.addEventListener('click', resetGame);

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!gameRunning) resetGame();
      else jump();
    }
  });

  dinoCanvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!gameRunning) resetGame();
    else jump();
  });

  dinoCanvas.addEventListener('click', () => {
    if (gameRunning) jump();
  });

})();

// FOLLOW BUTTON

(function() {
  const followBtn = document.getElementById('followBtn');
  const socials = document.getElementById('ftv2Socials');
  const icon = document.getElementById('followIcon');

  if (!followBtn || !socials) return;

  followBtn.addEventListener('click', function() {

    const isOpen = socials.classList.toggle('open');

    if (icon) {
      icon.classList.toggle('open', isOpen);
    }

  });
})();
// APPROACH2 SLIDER DOTS
(function() {
  const slider = document.getElementById('approach2Slider');
  const dots = document.querySelectorAll('#approach2Dots .approach2-dot');
  if (!slider || !dots.length) return;

  slider.addEventListener('scroll', () => {
    const index = Math.round(slider.scrollLeft / slider.offsetWidth);
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      slider.scrollTo({ left: i * slider.offsetWidth, behavior: 'smooth' });
    });
  });
})();


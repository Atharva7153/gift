let currentPage = 1;
const totalPages = 9;

let pendingLineTimeouts = [];
let isRevealing = false;
let confettiCooldown = false;
let zStack = 10;

function initStars() {
  const starsContainer = document.querySelector('.stars');

  for (let i = 0; i < 150; i++) {
    const star = document.createElement('div');
    star.classList.add('star');

    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDuration = (Math.random() * 3 + 1) + 's';
    star.style.animationDelay = (Math.random() * 3) + 's';

    starsContainer.appendChild(star);
  }
}

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    updatePage();
  }
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    updatePage();
  }
}

function restart() {
  currentPage = 1;
  updatePage();
}

function clearTypingState() {
  pendingLineTimeouts.forEach((t) => clearTimeout(t));
  pendingLineTimeouts = [];
  isRevealing = false;
}

function showSkipButton(show) {
  const btn = document.getElementById('skipReveal');
  if (!btn) {
    return;
  }

  if (show) {
    btn.classList.add('visible');
  } else {
    btn.classList.remove('visible');
  }
}

function prepareTypewriter(pageEl) {
  clearTypingState();

  const lines = Array.from(pageEl.querySelectorAll('.message-line'));
  if (lines.length === 0) {
    showSkipButton(false);
    return;
  }

  lines.forEach((line, index) => {
    line.classList.remove('reveal-line');
    line.classList.add('waiting-line');

    const t = setTimeout(() => {
      line.classList.remove('waiting-line');
      line.classList.add('reveal-line');
    }, 220 + index * 260);

    pendingLineTimeouts.push(t);
  });

  isRevealing = true;
  showSkipButton(true);

  const doneTimeout = setTimeout(() => {
    isRevealing = false;
    showSkipButton(false);
  }, 220 + lines.length * 260 + 900);

  pendingLineTimeouts.push(doneTimeout);
}

function skipReveal() {
  if (!isRevealing) {
    return;
  }

  clearTypingState();
  const activePage = document.querySelector('.page.page-active');
  if (!activePage) {
    showSkipButton(false);
    return;
  }

  activePage.querySelectorAll('.message-line').forEach((line) => {
    line.classList.remove('waiting-line');
    line.classList.add('reveal-line');
  });

  showSkipButton(false);
}

function burstConfetti() {
  if (confettiCooldown) {
    return;
  }

  confettiCooldown = true;
  const layer = document.getElementById('confettiLayer');
  if (!layer) {
    return;
  }

  const colors = ['#ffd166', '#ff9ad5', '#9be8ff', '#ffffff', '#ff7ac6'];
  const count = 90;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${1200 + Math.random() * 900}ms`;
    piece.style.animationDelay = `${Math.random() * 120}ms`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    layer.appendChild(piece);

    setTimeout(() => piece.remove(), 2300);
  }

  setTimeout(() => {
    confettiCooldown = false;
  }, 2500);
}

function addButtonFeedback() {
  const buttons = document.querySelectorAll('.page-btn, .skip-reveal');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.remove('pulse-tap');
      void btn.offsetWidth;
      btn.classList.add('pulse-tap');

      setTimeout(() => {
        btn.classList.remove('pulse-tap');
      }, 180);
    });
  });
}

function initPolaroids() {
  const cards = document.querySelectorAll('.draggable');
  const stage = document.getElementById('polaroidStage');
  if (!stage || cards.length === 0) {
    return;
  }

  const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;

  cards.forEach((card) => {
    const rotate = parseFloat(card.dataset.rotate || '0');
    card.style.setProperty('--rot', rotate);

    if (isSmallScreen) {
      card.style.left = '';
      card.style.top = '';
      card.style.zIndex = '';
      return;
    }

    if (card.style.left.includes('%')) {
      const pct = parseFloat(card.style.left) / 100;
      card.style.left = `${Math.round(stage.clientWidth * pct)}px`;
    }
    if (card.style.top.includes('%')) {
      const pct = parseFloat(card.style.top) / 100;
      card.style.top = `${Math.round(stage.clientHeight * pct)}px`;
    }

    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    const onMove = (e) => {
      const clientX = e.clientX;
      const clientY = e.clientY;
      const nextLeft = originLeft + (clientX - startX);
      const nextTop = originTop + (clientY - startY);

      card.style.left = `${nextLeft}px`;
      card.style.top = `${nextTop}px`;
    };

    const onUp = () => {
      card.classList.remove('dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    card.addEventListener('pointerdown', (e) => {
      card.setPointerCapture(e.pointerId);
      card.classList.add('dragging');
      card.style.zIndex = String(++zStack);

      startX = e.clientX;
      startY = e.clientY;
      originLeft = parseFloat(card.style.left || '0');
      originTop = parseFloat(card.style.top || '0');

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cursorY = y;

  words.forEach((word, index) => {
    const probe = line ? `${line} ${word}` : word;
    if (ctx.measureText(probe).width > maxWidth && index > 0) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = probe;
    }
  });

  if (line) {
    ctx.fillText(line, x, cursorY);
  }
}

function downloadCard() {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 1800;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, '#140f22');
  bg.addColorStop(0.45, '#2d1b4d');
  bg.addColorStop(1, '#4a285f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const orbA = ctx.createRadialGradient(260, 280, 10, 260, 280, 420);
  orbA.addColorStop(0, 'rgba(255, 142, 205, 0.45)');
  orbA.addColorStop(1, 'rgba(255, 142, 205, 0)');
  ctx.fillStyle = orbA;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const orbB = ctx.createRadialGradient(1160, 1470, 20, 1160, 1470, 460);
  orbB.addColorStop(0, 'rgba(120, 205, 255, 0.28)');
  orbB.addColorStop(1, 'rgba(120, 205, 255, 0)');
  ctx.fillStyle = orbB;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255, 233, 247, 0.14)';
  ctx.strokeStyle = 'rgba(255, 214, 239, 0.38)';
  ctx.lineWidth = 3;
  const panelX = 96;
  const panelY = 96;
  const panelW = canvas.width - 192;
  const panelH = canvas.height - 192;
  const radius = 34;

  ctx.beginPath();
  ctx.moveTo(panelX + radius, panelY);
  ctx.lineTo(panelX + panelW - radius, panelY);
  ctx.quadraticCurveTo(panelX + panelW, panelY, panelX + panelW, panelY + radius);
  ctx.lineTo(panelX + panelW, panelY + panelH - radius);
  ctx.quadraticCurveTo(panelX + panelW, panelY + panelH, panelX + panelW - radius, panelY + panelH);
  ctx.lineTo(panelX + radius, panelY + panelH);
  ctx.quadraticCurveTo(panelX, panelY + panelH, panelX, panelY + panelH - radius);
  ctx.lineTo(panelX, panelY + radius);
  ctx.quadraticCurveTo(panelX, panelY, panelX + radius, panelY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < 50; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 2 + Math.random() * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffd6ef';
  ctx.font = '96px "Great Vibes", serif';
  ctx.textAlign = 'center';
  ctx.fillText('3 Years Of Us', canvas.width / 2, 285);

  ctx.fillStyle = '#ffe8f6';
  ctx.font = 'bold 62px "Poppins", sans-serif';
  ctx.fillText('Still Here. Still Us.', canvas.width / 2, 425);

  ctx.fillStyle = 'rgba(255, 235, 248, 0.92)';
  ctx.font = '44px "Poppins", sans-serif';
  ctx.textAlign = 'left';
  wrapText(
    ctx,
    'Three years... maybe more, maybe less. But you have become one of the most important people in my life.',
    170,
    670,
    1100,
    68
  );

  ctx.strokeStyle = 'rgba(255, 202, 231, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 1180);
  ctx.lineTo(canvas.width - 170, 1180);
  ctx.stroke();

  ctx.fillStyle = '#ffb9e1';
  ctx.font = 'bold 58px "Poppins", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('For Shristu ❤️', canvas.width / 2, 1330);

  ctx.font = '40px "Poppins", sans-serif';
  ctx.fillStyle = 'rgba(255, 235, 248, 0.85)';
  ctx.fillText('Miss you a lot..', canvas.width / 2, 1415);

  ctx.fillStyle = 'rgba(255, 214, 239, 0.95)';
  ctx.font = '500 34px "Poppins", sans-serif';
  ctx.fillText('from Atharva Sharma', canvas.width / 2, 1525);

  const link = document.createElement('a');
  link.download = 'for-shristu-card.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function updatePage() {
  const previousPage = document.querySelector('.page.page-active');
  document.querySelectorAll('.page').forEach((page) => {
    page.classList.remove('page-active');
  });

  const currentPageEl = document.querySelector(`.page[data-page="${currentPage}"]`);
  if (currentPageEl) {
    currentPageEl.classList.add('page-active');
  }

  document.querySelector('.current-page').textContent = String(currentPage);

  const pageContent = document.querySelector('.page-active .page-content');
  if (pageContent) {
    pageContent.scrollTop = 0;
  }

  if (currentPageEl) {
    prepareTypewriter(currentPageEl);
  }

  const previousNumber = previousPage ? Number(previousPage.dataset.page || 0) : 0;
  if (currentPage === 9 && previousNumber !== 9) {
    burstConfetti();
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') {
    nextPage();
  }
  if (e.key === 'ArrowLeft') {
    prevPage();
  }
});

window.addEventListener('load', () => {
  initStars();
  initPolaroids();
  updatePage();
});

window.addEventListener('DOMContentLoaded', () => {
  document.querySelector('.total-pages').textContent = String(totalPages);
  addButtonFeedback();
});

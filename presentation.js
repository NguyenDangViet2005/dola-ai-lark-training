const slides = [...document.querySelectorAll('.slide')];
const total = slides.length;
let current = 1;
let toastTimer;

/* Image zoom modal */
const viewer = document.createElement('dialog');
viewer.className = 'image-viewer';
viewer.setAttribute('aria-label', 'Ảnh minh họa phóng to');
viewer.innerHTML = '<button class="close-viewer" type="button">Đóng × (Esc)</button><img alt=""><div class="viewer-caption"></div>';
document.body.append(viewer);
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });

document.querySelectorAll('.figure').forEach(figure => {
  const image = figure.querySelector('img');
  if (!image) return;
  const button = document.createElement('button');
  button.className = 'zoom-figure';
  button.type = 'button';
  button.textContent = 'Phóng to ↗';
  button.setAttribute('aria-label', 'Phóng to ảnh: ' + image.alt);
  button.addEventListener('click', () => {
    const large = viewer.querySelector('img');
    large.src = image.src;
    large.alt = image.alt;
    const cap = figure.querySelector('figcaption');
    viewer.querySelector('.viewer-caption').textContent = cap ? cap.textContent : image.alt;
    viewer.showModal();
  });
  figure.append(button);
});

/* === Interactive 42-second Manual-Play Universal Office Demo (Slide 6) === */
const demoController = (() => {
  const root = document.getElementById('dolaDemo');
  if (!root) return { onEnter() {}, onLeave() {} };

  const DURATION = 42000;
  const P1 = 'Tóm tắt ghi chú này thành 3 ý chính (đã chốt / việc cần làm / thông tin còn thiếu).';
  const P2 = 'Dựa trên thông tin đã chốt, viết giúp 1 thông báo ngắn gọn, thân thiện gửi toàn công ty.';
  const P3 = 'Tách các đầu việc còn lại thành bảng phân công để tôi giao việc ngay trên Lark.';

  const app = document.getElementById('demoApp');
  const dolaBtn = document.getElementById('demoDolaBtn');
  const topDolaBtn = document.getElementById('demoTopDolaBtn');
  const chip1 = document.getElementById('demoChip1');
  const chatScroll = document.getElementById('demoChatScroll');
  const inputText = document.getElementById('demoInputText');
  const sendBtn = document.getElementById('demoSendBtn');

  const turn1 = document.getElementById('demoTurn1');
  const think1 = document.getElementById('demoThink1');
  const reply1 = document.getElementById('demoReply1');

  const turn2 = document.getElementById('demoTurn2');
  const think2 = document.getElementById('demoThink2');
  const reply2 = document.getElementById('demoReply2');

  const turn3 = document.getElementById('demoTurn3');
  const think3 = document.getElementById('demoThink3');
  const reply3 = document.getElementById('demoReply3');

  const createBtn = document.getElementById('demoCreateBtn');
  const toastBanner = document.getElementById('demoToast');
  const cursor = document.getElementById('demoCursor');
  const playBtn = document.getElementById('demoPlayBtn');
  const replayBtn = document.getElementById('demoReplayBtn');
  const scrubber = document.getElementById('demoScrubber');
  const scrubberFill = document.getElementById('demoScrubberFill');
  const timeLabel = document.getElementById('demoTime');
  const stepCards = [...document.querySelectorAll('[data-demo-step]')];

  let elapsed = 0;
  let playing = false;
  let lastTs = 0;
  let rafId = 0;
  let lastScrollPhase = -1;

  function fmt(ms) {
    const s = Math.min(42, Math.floor(ms / 1000));
    return `0:${String(s).padStart(2, '0')}`;
  }

  function typePrompt(t, start, end, text) {
    const progress = Math.max(0, Math.min(1, (t - start) / (end - start)));
    const chars = Math.max(1, Math.floor(progress * text.length));
    inputText.textContent = text.slice(0, chars);
    inputText.classList.remove('placeholder');
    sendBtn.classList.toggle('ready', progress > 0.2);
  }

  function render(t) {
    scrubberFill.style.width = `${Math.min(100, (t / DURATION) * 100)}%`;
    timeLabel.textContent = `${fmt(t)} / 0:42`;

    // Active step highlight on left (1: Tóm tắt, 2: Soạn thông báo, 3: Bảng phân công & giao việc)
    const activeStep = t < 14000 ? 1 : t < 28000 ? 2 : 3;
    stepCards.forEach(card => {
      card.classList.toggle('is-step-active', t > 0 && Number(card.dataset.demoStep) === activeStep);
    });

    // Open Dola panel (1.4s) & attach current Lark Doc (2.0s)
    const dolaOpen = t >= 1400;
    dolaBtn.classList.toggle('is-on', t >= 1200);
    if (topDolaBtn) topDolaBtn.classList.toggle('is-on', t >= 1200);
    app.classList.toggle('dola-open', dolaOpen);
    chip1.classList.toggle('show', t >= 2000);

    // Composer typing across 3 turns
    if (t >= 2600 && t < 6400) {
      typePrompt(t, 2600, 6100, P1);
    } else if (t >= 14200 && t < 18000) {
      typePrompt(t, 14200, 17700, P2);
    } else if (t >= 28200 && t < 31800) {
      typePrompt(t, 28200, 31500, P3);
    } else {
      inputText.textContent = t === 0
        ? 'Bấm ▶ Phát demo để xem Dola xử lý 3 bước...'
        : 'Hỏi tiếp Dola trên cùng tài liệu này...';
      inputText.classList.add('placeholder');
      sendBtn.classList.remove('ready');
    }

    // Turn 1: Summarize (sent 6.4s -> reply 8.8s)
    turn1.classList.toggle('show', t >= 6400);
    think1.classList.toggle('show', t >= 6400 && t < 8800);
    reply1.classList.toggle('show', t >= 8800);

    // Turn 2: Draft announcement (sent 18.0s -> reply 20.4s)
    turn2.classList.toggle('show', t >= 18000);
    think2.classList.toggle('show', t >= 18000 && t < 20400);
    reply2.classList.toggle('show', t >= 20400);

    // Turn 3: Assignment table + Create Tasks (sent 31.8s -> reply 34.2s -> click create 37.8s)
    turn3.classList.toggle('show', t >= 31800);
    think3.classList.toggle('show', t >= 31800 && t < 34200);
    reply3.classList.toggle('show', t >= 34200);

    const created = t >= 37800;
    createBtn.classList.toggle('done', created);
    createBtn.textContent = created
      ? '✓ Đã tạo 3 đầu việc vào Lark Tasks'
      : '+ Tạo 3 đầu việc trong Lark Tasks';
    toastBanner.classList.toggle('show', t >= 38100 && t < 41800);

    // Smooth auto-scroll chat container as new turns appear
    const scrollPhase = t >= 34200 ? 5 : t >= 31800 ? 4 : t >= 20400 ? 3 : t >= 18000 ? 2 : t >= 8800 ? 1 : 0;
    if (scrollPhase !== lastScrollPhase) {
      lastScrollPhase = scrollPhase;
      requestAnimationFrame(() => {
        chatScroll.scrollTop = scrollPhase === 0 ? 0 : chatScroll.scrollHeight;
      });
    }

    // Animated cursor waypoints
    let cx = 50, cy = 40, showCursor = t >= 250 && t < 40500, clicking = false;
    if (t < 1500) {
      cx = 84.5; cy = 4.8; // Click Ask Dola in Lark Docs toolbar
      clicking = t >= 1150 && t < 1450;
    } else if (t < 6700) {
      cx = 94.8; cy = 89; // Send turn 1
      clicking = t >= 6200 && t < 6500;
    } else if (t < 14000) {
      cx = 74; cy = 50; // Reading summary
    } else if (t < 18300) {
      cx = 94.8; cy = 89; // Send turn 2
      clicking = t >= 17800 && t < 18100;
    } else if (t < 28000) {
      cx = 74; cy = 52; // Reading announcement draft
    } else if (t < 32100) {
      cx = 94.8; cy = 89; // Send turn 3
      clicking = t >= 31600 && t < 31900;
    } else {
      cx = 74; cy = 72; // Click Create Tasks button
      clicking = t >= 37500 && t < 37900;
    }
    cursor.style.left = `${cx}%`;
    cursor.style.top = `${cy}%`;
    cursor.classList.toggle('show', showCursor);
    cursor.classList.toggle('click', clicking);
  }

  function updatePlayButton() {
    playBtn.textContent = playing ? '⏸ Tạm dừng' : (elapsed >= DURATION ? '▶ Phát lại' : '▶ Phát demo');
  }

  function tick(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    elapsed = Math.min(DURATION, elapsed + (ts - lastTs));
    lastTs = ts;
    render(elapsed);
    if (elapsed >= DURATION) {
      playing = false;
      updatePlayButton();
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function play(fromMs) {
    if (typeof fromMs === 'number') elapsed = fromMs;
    else if (elapsed >= DURATION) elapsed = 0;
    playing = true;
    lastTs = 0;
    updatePlayButton();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    playing = false;
    cancelAnimationFrame(rafId);
    updatePlayButton();
  }

  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  replayBtn.addEventListener('click', () => play(0));
  scrubber.addEventListener('click', event => {
    const rect = scrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    elapsed = ratio * DURATION;
    render(elapsed);
  });

  const stepStart = { 1: 1400, 2: 14200, 3: 28200 };
  stepCards.forEach(card => {
    card.addEventListener('click', () => {
      const s = Number(card.dataset.demoStep);
      play(stepStart[s] || 0);
    });
  });

  render(0);

  return {
    onEnter() {
      pause();
      elapsed = 0;
      lastScrollPhase = -1;
      render(0);
    },
    onLeave() {
      pause();
    }
  };
})();

function fitDeck() {
  const scale = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
  document.documentElement.style.setProperty('--deck-scale', scale);
}

function showSlide(number, instant = false) {
  const next = Math.max(1, Math.min(total, number));
  const prev = current;
  const goingBack = next < prev;

  if (next !== prev) {
    if (prev === 6) demoController.onLeave();
    if (slides[prev - 1].contains(document.activeElement)) document.activeElement.blur();
  }

  current = next;

  slides.forEach((slide, index) => {
    const isTarget = index === current - 1;
    const wasActive = index === prev - 1 && prev !== current;

    slide.classList.remove('exit-left', 'exit-right', 'from-left');

    if (wasActive && !instant) {
      slide.classList.remove('active');
      slide.classList.add(goingBack ? 'exit-right' : 'exit-left');
      slide.setAttribute('aria-hidden', 'true');
      slide.inert = true;
    } else if (isTarget) {
      if (!instant && goingBack) {
        slide.classList.add('from-left');
        void slide.offsetWidth;
        slide.classList.remove('from-left');
      }
      slide.classList.add('active');
      slide.setAttribute('aria-hidden', 'false');
      slide.inert = false;
    } else {
      slide.classList.remove('active');
      slide.setAttribute('aria-hidden', 'true');
      slide.inert = true;
    }
  });

  if (current === 6 && (next !== prev || instant)) demoController.onEnter();

  document.getElementById('current').textContent = current;
  document.getElementById('sectionPill').textContent = slides[current - 1].dataset.section;
  document.getElementById('progressBar').style.width = `${(current / total) * 100}%`;
  document.getElementById('prevBtn').disabled = current === 1;
  document.getElementById('nextBtn').disabled = current === total;
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify('Nhấn F11 để bật toàn màn hình của trình duyệt.');
  }
}

function notify(message) {
  clearTimeout(toastTimer);
  document.getElementById('toast').textContent = message;
  toastTimer = setTimeout(() => { document.getElementById('toast').textContent = ''; }, 3000);
}

document.getElementById('total').textContent = total;
document.getElementById('prevBtn').addEventListener('click', () => showSlide(current - 1));
document.getElementById('nextBtn').addEventListener('click', () => showSlide(current + 1));
document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);

document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const content = button.dataset.copy.split(' ')
      .map(id => document.getElementById(id).textContent.trim())
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(content);
      notify('Đã sao chép câu lệnh mẫu.');
    } catch {
      window.prompt('Nhấn Ctrl+C để sao chép nội dung.', content);
    }
  });
});

document.addEventListener('keydown', event => {
  if (viewer.open) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,textarea,[contenteditable="true"]')) return;
  const selection = window.getSelection();
  if ((event.key === ' ' || event.key === 'Enter') && event.target.closest('button,a')) return;
  if (selection && !selection.isCollapsed && ['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) return;
  if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); showSlide(current + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); showSlide(current - 1); }
  else if (event.key === 'Home') { event.preventDefault(); showSlide(1); }
  else if (event.key === 'End') { event.preventDefault(); showSlide(total); }
  else if (event.key.toLowerCase() === 'f') toggleFullscreen();
});

window.addEventListener('resize', fitDeck);
fitDeck();
showSlide(1, true);

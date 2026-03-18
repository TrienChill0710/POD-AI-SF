/**
 * Preview Design — Loading Progress Simulation
 * Matches the Figma design: pastel gradient, progress bar, and action button states
 */

document.addEventListener('DOMContentLoaded', () => {
  // ── DOM Elements ──
  const overlay       = document.getElementById('overlay');
  const modal         = document.getElementById('modal');
  const closeBtn      = document.getElementById('closeBtn');
  const ambientGrad      = document.getElementById('ambientGradient');
  const dotLoader        = document.getElementById('dotLoader');
  const productImage     = document.getElementById('productImage');       // blurred layer
  const productImageSharp = document.getElementById('productImageSharp'); // sharp layer
  const previewArea      = document.getElementById('previewArea');
  const progressLabel = document.getElementById('progressLabel');
  const progressValue = document.getElementById('progressValue');
  const progressFill  = document.getElementById('progressFill');
  const actionBtn     = document.getElementById('actionBtn');
  const actionLabel   = document.getElementById('actionLabel');
  const spinnerIcon   = document.getElementById('spinnerIcon');

  // ── Loading Stages ──
  const STAGES = [
    { text: 'Appling Number of Dogs...',       target: 30,  duration: 1500 },
    { text: 'Appling Mom\'s Skin Color...',    target: 60,  duration: 1500 },
    { text: 'Placing design on product...',    target: 90,  duration: 3000 },
    { text: 'Almost there — finalizing...',    target: 95,  duration: 2000 },
    { text: 'Almost there — finalizing...',    target: 100, duration: 1500 },
  ];

  const IMAGE_URL = 'assets/product-preview.png';
  const REVEAL_TRIGGER = 90;
  const REVEAL_DURATION = 2800; // ms, matches CSS maskSweep

  let currentStage   = 0;
  let currentPercent = 0;
  let rafId          = null;
  let isRunning      = false;
  let revealStarted  = false;
  let imagePreloaded = false;

  // ═══════════════════════════════════
  // PRELOAD IMAGE
  // ═══════════════════════════════════

  const preloadedImg = new Image();

  function preloadImage() {
    preloadedImg.src = IMAGE_URL;
    preloadedImg.onload = () => { imagePreloaded = true; };
  }

  // ═══════════════════════════════════
  // BLURRED IMAGE REVEAL — triggered at 90%
  // ═══════════════════════════════════

  function startReveal() {
    if (revealStarted) return;
    revealStarted = true;

    // 1. Fade out ambient gradient + dot loader immediately
    ambientGrad.classList.add('fade-out');
    dotLoader.classList.add('fade-out');

    // 2. Load the image into both layers
    productImage.src      = IMAGE_URL;
    productImageSharp.src = IMAGE_URL;

    const beginAnimations = () => {
      // Phase 1: fade in the blurred image
      productImage.classList.add('reveal-active');

      // Phase 2: after a brief fade-in, fire both animations simultaneously
      setTimeout(() => {
        // Bottom layer: blur 28→0 over 2.5s
        productImage.classList.remove('reveal-active');
        productImage.classList.add('reveal-unblur');

        // Top layer: sharp image with mask sweeping top→bottom over 2.8s
        productImageSharp.classList.add('reveal-sweep');

        // Scan-line glowing edge
        previewArea.classList.add('scanning');

        // After animations complete, lock to final state
        setTimeout(() => {
          productImage.classList.remove('reveal-unblur');
          productImage.classList.add('reveal-done');
          productImageSharp.classList.remove('reveal-sweep');
          productImageSharp.classList.add('reveal-done');
          previewArea.classList.remove('scanning');
        }, REVEAL_DURATION + 200);
      }, 500); // 500ms for initial blurred fade-in
    };

    // Wait for image to be ready
    if (productImage.complete || imagePreloaded) {
      beginAnimations();
    } else {
      productImage.onload = beginAnimations;
    }
  }

  // ═══════════════════════════════════
  // SMOOTH PROGRESS ANIMATION
  // ═══════════════════════════════════

  function animateProgress(from, to, duration, onDone) {
    const start = performance.now();

    function tick(now) {
      const elapsed  = now - start;
      const t        = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - t, 3);
      currentPercent = Math.round(from + (to - from) * eased);

      progressFill.style.width  = currentPercent + '%';
      progressValue.textContent = currentPercent + '%';

      // Trigger reveal at 90%
      if (currentPercent >= REVEAL_TRIGGER && !revealStarted) {
        startReveal();
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (onDone) onDone();
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  // ═══════════════════════════════════
  // RUN ALL STAGES
  // ═══════════════════════════════════

  function runStages() {
    if (currentStage >= STAGES.length) {
      onComplete();
      return;
    }

    const stage = STAGES[currentStage];
    progressLabel.textContent = stage.text;

    // Button text: Starting → Analyzing → Almost done
    if (currentStage <= 1) {
      actionLabel.textContent = 'Starting';
    } else if (currentStage === 2) {
      actionLabel.textContent = 'Analyzing';
    } else {
      actionLabel.textContent = 'Almost done';
    }

    animateProgress(currentPercent, stage.target, stage.duration, () => {
      currentStage++;
      runStages();
    });
  }

  // ═══════════════════════════════════
  // COMPLETION
  // ═══════════════════════════════════

  function onComplete() {
    isRunning = false;

    progressLabel.textContent = 'Completed';

    // Button → Add to card
    spinnerIcon.classList.add('hidden');
    actionBtn.classList.remove('loading');
    actionBtn.classList.add('completed');
    actionBtn.disabled = false;
    actionLabel.textContent = 'Add to card';
  }

  // ═══════════════════════════════════
  // RESET STATE
  // ═══════════════════════════════════

  function resetState() {
    if (rafId) cancelAnimationFrame(rafId);
    currentStage   = 0;
    currentPercent = 0;
    isRunning      = false;
    revealStarted  = false;
    imagePreloaded = false;

    progressFill.style.width  = '0%';
    progressValue.textContent = '0%';
    progressLabel.textContent = 'Preparing...';

    actionBtn.classList.remove('completed');
    actionBtn.classList.add('loading');
    actionBtn.disabled = true;
    spinnerIcon.classList.remove('hidden');
    actionLabel.textContent = 'Starting';

    ambientGrad.classList.remove('fade-out');
    dotLoader.classList.remove('fade-out');
    previewArea.classList.remove('scanning');
    productImage.classList.remove('reveal-active', 'reveal-unblur', 'reveal-done');
    productImage.src = '';
    productImageSharp.classList.remove('reveal-sweep', 'reveal-done');
    productImageSharp.src = '';
  }

  // ═══════════════════════════════════
  // CLOSE & REOPEN
  // ═══════════════════════════════════

  function closeModal() {
    overlay.classList.add('closing');
    modal.classList.add('closing');

    setTimeout(() => {
      overlay.style.display = 'none';
      overlay.classList.remove('closing');
      modal.classList.remove('closing');
      resetState();
    }, 300);
  }

  function openModal() {
    resetState();
    overlay.style.display = 'flex';

    // Let repaint occur, then start
    requestAnimationFrame(() => {
      setTimeout(() => {
        isRunning = true;
        runStages();
      }, 500);
    });
  }

  // ═══════════════════════════════════
  // EVENT LISTENERS
  // ═══════════════════════════════════

  closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  actionBtn.addEventListener('click', () => {
    if (actionBtn.classList.contains('completed')) {
      console.log('Add to cart clicked!');
      // Handle add-to-cart action here
    }
  });

  // ═══════════════════════════════════
  // AUTO-START
  // ═══════════════════════════════════

  isRunning = true;
  preloadImage(); // start loading image early
  setTimeout(() => {
    runStages();
  }, 600);
});

// script.js – Complete Valentine's Lottery Experience

(function() {
  // ==================== CONFIGURATION ====================
  const STORAGE_KEY = 'viona_valentine_spun';
  const CONSENT_KEY = 'viona_valentine_consent';
  
  // Check current time (for random mode after 18:00 / 6 PM)
  const currentHour = new Date().getHours();
  const isAfter6PM = currentHour >= 18; // 6 PM = 18:00
  
  // ==================== GLOBAL STATE ====================
  let spin1Done = false;
  let spin2Done = false;
  let boxPicked = false;
  let spin4Done = false;
  let gameCompleted = false;
  let currentSpinTimer = null;
  let isSpinning = false;
  
  // Wins storage for display
  const wins = [];
  
  // ==================== DOM ELEMENTS ====================
  const popup = document.getElementById('valentinePopup');
  const btnYes = document.getElementById('popupYes');
  const btnNo = document.getElementById('popupNo');
  const romanticCard = document.getElementById('romanticCardContainer');
  const countdownDisplay = document.getElementById('countdownDisplay');
  const gameContainer = document.getElementById('gameContainer');
  const agreeCheck = document.getElementById('agreeCheck');
  const spinGiftBtn = document.getElementById('spinGiftBtn');
  const spin1Section = document.getElementById('spin1Section');
  const spin1Msg = document.getElementById('spin1Message');
  const spin2Section = document.getElementById('spin2Section');
  const spin2Msg = document.getElementById('spin2Message');
  const spinPlaceBtn = document.getElementById('spinPlaceBtn');
  const giftBoxSection = document.getElementById('giftBoxSection');
  const giftBoxContainer = document.getElementById('giftBoxContainer');
  const giftBoxReveal = document.getElementById('giftBoxReveal');
  const spin4Section = document.getElementById('spin4Section');
  const spinCookBtn = document.getElementById('spinCookBtn');
  const spin4Msg = document.getElementById('spin4Message');
  const congratsPopup = document.getElementById('congratsPopup');
  const congratsContent = document.getElementById('congratsContent');
  const closeCongrats = document.getElementById('closeCongrats');
  const errorMsg = document.getElementById('errorMessage');
  const timeWarning = document.getElementById('timeWarning');
  const winsList = document.getElementById('winsList');
  const progressSteps = document.querySelectorAll('.progress-step');
  const photoGallery = document.getElementById('photoGallery');
  
  // Lottery strips
  const giftStrip = document.getElementById('giftStrip');
  const placeStrip = document.getElementById('placeStrip');
  const cookStrip = document.getElementById('cookStrip');
  
  // Timers
  const spinTimer = document.getElementById('spinTimer');
  const spinTimer2 = document.getElementById('spinTimer2');
  const spinTimer4 = document.getElementById('spinTimer4');
  
  // ==================== INITIALIZATION ====================
  
  // Create floating elements
  createFloaters();
  
  // Setup photo gallery rotation
  setupPhotoGallery();
  
  // Check previous consent
  checkPreviousConsent();
  
  // ==================== FUNCTIONS ====================
  
  function createFloaters() {
    const heartsDiv = document.getElementById('floatingHearts');
    const balloonsDiv = document.getElementById('floatingBalloons');
    if (!heartsDiv || !balloonsDiv) return;
    
    for (let i = 0; i < 18; i++) {
      let heart = document.createElement('div');
      heart.className = 'heart-float';
      heart.innerHTML = '❤️';
      heart.style.left = Math.random() * 100 + '%';
      heart.style.animationDuration = (8 + Math.random() * 10) + 's';
      heart.style.fontSize = (1 + Math.random() * 3) + 'rem';
      heart.style.opacity = 0.3 + Math.random() * 0.4;
      heartsDiv.appendChild(heart);
      
      let balloon = document.createElement('div');
      balloon.className = 'balloon';
      balloon.innerHTML = '🎈';
      balloon.style.left = Math.random() * 100 + '%';
      balloon.style.animationDuration = (10 + Math.random() * 15) + 's';
      balloon.style.fontSize = (1.5 + Math.random() * 3) + 'rem';
      balloonsDiv.appendChild(balloon);
    }
  }
  
  function setupPhotoGallery() {
    if (!photoGallery) return;
    const track = photoGallery.querySelector('.gallery-track');
    const slides = track.children;
    let currentIndex = 0;
    
    setInterval(() => {
      currentIndex = (currentIndex + 1) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }, 3000);
  }
  
  function checkPreviousConsent() {
    const consent = localStorage.getItem(CONSENT_KEY);
    
    if (consent === 'yes') {
      // Already said yes, skip popup and go to romantic card
      popup.style.display = 'none';
      startRomanticCountdown();
    } else if (consent === 'no') {
      // Already said no, block forever
      blockAccess('no');
    }
  }
  
  function blockAccess(reason) {
    popup.innerHTML = `
      <div class="popup-card" style="background:#ffe0e7;">
        <div class="popup-inner">
          <h2>${reason === 'no' ? '💔 Oh Viona...' : '⏰ Time\'s Up'}</h2>
          <div class="popup-question" style="font-size:1.8rem;">
            ${reason === 'no' 
              ? 'my heart is a little broken<br>but I\'ll always adore you' 
              : 'You missed the Valentine\'s window<br>Maybe next year?'}
          </div>
          <div style="font-size:3rem; margin:20px;">${reason === 'no' ? '😢💔' : '⏳💔'}</div>
        </div>
      </div>
    `;
    gameContainer.classList.add('hidden');
  }
  
  // ==================== POPUP HANDLERS ====================
  
  btnYes.addEventListener('click', function() {
    // Save consent
    localStorage.setItem(CONSENT_KEY, 'yes');
    popup.style.display = 'none';
    startRomanticCountdown();
  });
  
  btnNo.addEventListener('click', function() {
    localStorage.setItem(CONSENT_KEY, 'no');
    blockAccess('no');
  });
  
  // ==================== ROMANTIC CARD COUNTDOWN ====================
  
  function startRomanticCountdown() {
    // Show romantic card
    romanticCard.classList.remove('hidden');
    
    let countdown = 30;
    countdownDisplay.textContent = countdown;
    
    // Start spinning animation for card
    const card = document.getElementById('romanticCard');
    
    const countdownInterval = setInterval(() => {
      countdown--;
      countdownDisplay.textContent = countdown;
      
      if (countdown <= 0) {
        clearInterval(countdownInterval);
        romanticCard.classList.add('hidden');
        gameContainer.classList.remove('hidden');
        
        // Initialize game based on time
        initializeGame();
      }
    }, 1000);
  }
  
  // ==================== GAME INITIALIZATION ====================
  
  function initializeGame() {
    // Show time warning if after 6 PM
    if (isAfter6PM) {
      timeWarning.classList.remove('hidden');
      timeWarning.textContent = '⏰ After 6 PM Mode: Random spins activated! ⏰';
    }
    
    // Check if already played
    const hasPlayed = localStorage.getItem(STORAGE_KEY) === 'true';
    
    if (hasPlayed) {
      // Show already played state
      showAlreadyPlayed();
      return;
    }
    
    // Enable agreement checkbox
    agreeCheck.addEventListener('change', function(e) {
      spinGiftBtn.disabled = !e.target.checked;
    });
    
    // Setup spin buttons
    setupSpinButtons();
  }
  
  function showAlreadyPlayed() {
    // Hide all spin sections
    spin1Section.classList.add('hidden');
    spin2Section.classList.add('hidden');
    giftBoxSection.classList.add('hidden');
    spin4Section.classList.add('hidden');
    
    // Show final message
    showCongratsPopup('🎁 You already spun! 🎁\nChocolate + Cake\nWeekend: My Place\nSupper: Beef, Rice & Chapati\nCook: Both of Us! 💑');
    
    // Update progress
    updateProgress(4);
  }
  
  // ==================== SPIN SETUP ====================
  
  function setupSpinButtons() {
    // Spin 1: Gift (15 seconds)
    spinGiftBtn.addEventListener('click', function() {
      if (spin1Done || isSpinning) return;
      
      const target = isAfter6PM ? null : 'chocolate'; // null = random
      startLotterySpin('gift', 15, target, (result) => {
        spin1Done = true;
        spinGiftBtn.disabled = true;
        
        // Add to wins
        wins.push(`🎁 Gift: ${result}`);
        updateWinsDisplay();
        
        // Show result
        spin1Msg.classList.remove('hidden');
        spin1Msg.innerHTML = `🎁 <strong>${result}!</strong> + a cake promised! 🎂`;
        
        // Update progress
        updateProgress(1);
        
        // Move to next phase
        setTimeout(() => {
          spin1Section.classList.add('hidden');
          spin2Section.classList.remove('hidden');
          document.body.style.minHeight = (document.body.scrollHeight + 200) + 'px';
        }, 2000);
      });
    });
    
    // Spin 2: Weekend place
    spinPlaceBtn.addEventListener('click', function() {
      if (spin2Done || isSpinning) return;
      
      const target = isAfter6PM ? null : 'my place';
      startLotterySpin('place', 8, target, (result) => {
        spin2Done = true;
        spinPlaceBtn.disabled = true;
        
        wins.push(`🏠 Weekend: ${result}`);
        updateWinsDisplay();
        
        spin2Msg.classList.remove('hidden');
        spin2Msg.innerHTML = `🏠 <strong>${result}</strong> it is! 💋`;
        
        updateProgress(2);
        
        setTimeout(() => {
          spin2Section.classList.add('hidden');
          giftBoxSection.classList.remove('hidden');
          generateGiftBoxes();
          document.body.style.minHeight = (document.body.scrollHeight + 200) + 'px';
        }, 2000);
      });
    });
    
    // Spin 4: Who cooks
    spinCookBtn.addEventListener('click', function() {
      if (spin4Done || isSpinning) return;
      
      const target = isAfter6PM ? null : 'both of us';
      startLotterySpin('cook', 8, target, (result) => {
        spin4Done = true;
        spinCookBtn.disabled = true;
        
        wins.push(`👩‍🍳 Cook: ${result}`);
        updateWinsDisplay();
        
        spin4Msg.classList.remove('hidden');
        spin4Msg.innerHTML = `👩‍❤️‍👨 <strong>${result}</strong> will cook! 💑`;
        
        updateProgress(4);
        
        setTimeout(() => {
          spin4Section.classList.add('hidden');
          
          // Save that game is complete
          localStorage.setItem(STORAGE_KEY, 'true');
          gameCompleted = true;
          
          // Show final congratulations
          showFinalCongrats();
        }, 2000);
      });
    });
  }
  
  // ==================== LOTTERY SPIN FUNCTION ====================
  
  function startLotterySpin(type, duration, forcedTarget, callback) {
    isSpinning = true;
    
    // Disable all spin buttons during spin
    document.querySelectorAll('.btn-spin').forEach(btn => btn.disabled = true);
    
    // Get elements
    let strip, timerDisplay;
    const items = [];
    
    if (type === 'gift') {
      strip = giftStrip;
      timerDisplay = spinTimer;
      const giftItems = ['dinner', 'phone', 'necklace', 'clothes', '8K', '2K', '1K', 'chocolate', 'flowers', 'date'];
      items.push(...giftItems, ...giftItems); // Duplicate for smooth loop
    } else if (type === 'place') {
      strip = placeStrip;
      timerDisplay = spinTimer2;
      items.push('her place', 'my place', 'her place', 'my place');
    } else {
      strip = cookStrip;
      timerDisplay = spinTimer4;
      items.push('herself', 'me', 'both of us', 'herself', 'me', 'both of us');
    }
    
    // Populate strip if needed
    if (strip.children.length === 0) {
      items.forEach(item => {
        const span = document.createElement('span');
        span.textContent = item;
        strip.appendChild(span);
      });
    }
    
    // Spin animation
    let startTime = Date.now();
    let position = 0;
    let speed = 20; // pixels per frame initially
    let spinSound = createSpinSound();
    
    function animateSpin() {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      
      timerDisplay.textContent = `${remaining.toFixed(1)}s`;
      
      // Decelerate
      if (elapsed > duration * 0.7) {
        speed = Math.max(1, speed * 0.98);
      }
      
      position += speed;
      strip.style.transform = `translateX(-${position}px)`;
      
      // Play tick sound at certain intervals
      if (Math.floor(position) % 50 === 0) {
        playTickSound();
      }
      
      if (elapsed < duration) {
        requestAnimationFrame(animateSpin);
      } else {
        // Spin complete
        stopSpinSound();
        
        // Calculate final position
        const stripWidth = strip.scrollWidth / 2; // Half because duplicated
        const itemWidth = 120; // Width of each item
        const finalPosition = forcedTarget ? findTargetPosition(forcedTarget, items, itemWidth) : Math.floor(Math.random() * items.length) * itemWidth;
        
        // Smooth to final position
        smoothToPosition(strip, position, finalPosition, 30, () => {
          isSpinning = false;
          document.querySelectorAll('.btn-spin').forEach(btn => btn.disabled = false);
          
          // Determine result
          const itemIndex = Math.floor(finalPosition / itemWidth) % items.length;
          const result = items[itemIndex];
          
          // Show fireworks
          startFireworks();
          
          // Show congrats popup
          showCongratsPopup(`You won: ${result}!`);
          
          // Execute callback
          callback(result);
          
          timerDisplay.textContent = '';
        });
      }
    }
    
    requestAnimationFrame(animateSpin);
    playSpinSound();
  }
  
  function findTargetPosition(target, items, itemWidth) {
    const index = items.findIndex(item => item.includes(target));
    return index * itemWidth;
  }
  
  function smoothToPosition(element, start, target, duration, callback) {
    const startTime = Date.now();
    
    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * easeOut;
      
      element.style.transform = `translateX(-${current}px)`;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.style.transform = `translateX(-${target}px)`;
        callback();
      }
    }
    
    requestAnimationFrame(animate);
  }
  
  // ==================== SOUND EFFECTS ====================
  
  function createSpinSound() {
    // Use Web Audio API for realistic lottery spin sound
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 15);
    
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    
    return {
      stop: () => {
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        oscillator.stop(audioCtx.currentTime + 0.5);
      }
    };
  }
  
  function playTickSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 800;
    gainNode.gain.value = 0.05;
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
  }
  
  function playSpinSound() {
    // Placeholder - actual implementation would use the Web Audio API
  }
  
  function stopSpinSound() {
    // Placeholder
  }
  
  // ==================== FIREWORKS ====================
  
  function startFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        color: `hsl(${Math.random() * 360}, 100%, 50%)`,
        size: Math.random() * 5 + 2,
        life: 1
      });
    }
    
    function animateFireworks() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1; // gravity
        p.life -= 0.01;
        
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      if (particles[0].life > 0) {
        requestAnimationFrame(animateFireworks);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    
    animateFireworks();
  }
  
  // ==================== GIFT BOXES ====================
  
  function generateGiftBoxes() {
    giftBoxContainer.innerHTML = '';
    
    const supperOptions = [
      '🍗 rice with chicken',
      '🍖 rice with matumbo',
      '🥩 ugali beef',
      '🍟 chips chicken with soda',
      '🌽 ugali chicken'
    ];
    
    for (let i = 0; i < 5; i++) {
      const box = document.createElement('div');
      box.className = 'gift-box';
      box.dataset.index = i;
      box.innerHTML = '<i class="fas fa-gift"></i><span>🎀</span>';
      
      box.addEventListener('click', function giftHandler(e) {
        if (boxPicked) {
          showError('You already picked a box!');
          return;
        }
        
        boxPicked = true;
        
        // Mark all boxes as opened
        document.querySelectorAll('.gift-box').forEach(b => b.classList.add('opened'));
        
        // Randomize other boxes
        const allBoxes = document.querySelectorAll('.gift-box');
        for (let j = 0; j < allBoxes.length; j++) {
          if (j === i) {
            allBoxes[j].innerHTML = '🍲 beef, rice & chapati';
          } else {
            const randomIdx = Math.floor(Math.random() * supperOptions.length);
            allBoxes[j].innerHTML = supperOptions[randomIdx];
          }
        }
        
        // Add to wins
        wins.push('🍽️ Supper: beef, rice & chapati');
        updateWinsDisplay();
        
        // Show congratulatory message
        giftBoxReveal.classList.remove('hidden');
        giftBoxReveal.innerHTML = '🎉 You selected: <strong>beef, rice & chapati</strong> 🎉';
        
        startFireworks();
        showCongratsPopup('You chose: beef, rice & chapati!');
        
        updateProgress(3);
        
        setTimeout(() => {
          giftBoxSection.classList.add('hidden');
          spin4Section.classList.remove('hidden');
          document.body.style.minHeight = (document.body.scrollHeight + 200) + 'px';
        }, 2000);
      });
      
      giftBoxContainer.appendChild(box);
    }
  }
  
  // ==================== UTILITY FUNCTIONS ====================
  
  function updateProgress(step) {
    progressSteps.forEach((s, index) => {
      if (index + 1 <= step) {
        s.classList.add('completed');
      }
      if (index + 1 === step) {
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });
  }
  
  function updateWinsDisplay() {
    winsList.innerHTML = '';
    wins.forEach(win => {
      const winItem = document.createElement('div');
      winItem.className = 'win-item';
      winItem.textContent = win;
      winsList.appendChild(winItem);
    });
  }
  
  function showCongratsPopup(message) {
    congratsContent.innerHTML = message.replace(/\n/g, '<br>');
    congratsPopup.classList.remove('hidden');
    startFireworks();
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      congratsPopup.classList.add('hidden');
    }, 5000);
  }
  
  function showFinalCongrats() {
    const message = `🎁 CHOCOLATE + CAKE! 🎁
🏠 Weekend: MY PLACE
🍽️ Supper: BEEF, RICE & CHAPATI
👩‍🍳 Cook: BOTH OF US!
    
💝 Happy Valentine's Day, My Love! 💝`;
    
    showCongratsPopup(message);
    
    // Continuous fireworks
    setInterval(startFireworks, 10000);
  }
  
  function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.remove('hidden');
    
    setTimeout(() => {
      errorMsg.classList.add('hidden');
    }, 3000);
  }
  
  // Close congrats popup
  closeCongrats.addEventListener('click', function() {
    congratsPopup.classList.add('hidden');
  });
  
  // ==================== TIME CHECK & RANDOM MODE ====================
  
  // This is already handled in spin functions with isAfter6PM flag
  
  // ==================== PAGE LENGTHENING ====================
  
  // Automatically handled in setTimeout callbacks with:
  // document.body.style.minHeight = (document.body.scrollHeight + 200) + 'px';
  
})();
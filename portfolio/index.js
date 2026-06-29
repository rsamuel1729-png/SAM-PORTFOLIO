document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // 1. CANVAS PARTICLE BACKGROUND ENGINE
  // =========================================================================
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    const maxParticles = 75; // Balanced performance budget
    
    // Mouse Interaction Coordinates
    let mouse = {
      x: null,
      y: null,
      radius: 120
    };

    window.addEventListener('mousemove', (event) => {
      mouse.x = event.x;
      mouse.y = event.y;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    // Particle Object Template
    class Particle {
      constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
      }

      update() {
        // Bounce on borders
        if (this.x > canvas.width || this.x < 0) {
          this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
          this.directionY = -this.directionY;
        }

        // Mouse collision / repulsion
        if (mouse.x !== null && mouse.y !== null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < mouse.radius + this.size) {
            // Push particles away slightly
            const force = (mouse.radius - distance) / mouse.radius;
            const pushX = (dx / distance) * force * 3;
            const pushY = (dy / distance) * force * 3;
            
            this.x -= pushX;
            this.y -= pushY;
          }
        }

        // Normal movement drift
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
      }
    }

    // Initialize Particle Pool
    function initParticles() {
      particlesArray = [];
      let numberOfParticles = Math.min(maxParticles, Math.floor((canvas.width * canvas.height) / 16000));
      for (let i = 0; i < numberOfParticles; i++) {
        let size = Math.random() * 2 + 1;
        let x = Math.random() * (canvas.width - size * 2 - size * 2) + size * 2;
        let y = Math.random() * (canvas.height - size * 2 - size * 2) + size * 2;
        let directionX = (Math.random() * 0.4) - 0.2;
        let directionY = (Math.random() * 0.4) - 0.2;
        
        // Curated light colors for deep aesthetic
        const colors = [
          'rgba(168, 85, 247, 0.4)', // Purple accent
          'rgba(0, 242, 254, 0.35)', // Cyan accent
          'rgba(59, 130, 246, 0.3)'   // Blue accent
        ];
        let color = colors[Math.floor(Math.random() * colors.length)];
        
        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
      }
    }

    // Connect Neighbor Particles with Lines
    function connectParticles() {
      let opacityValue = 1;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 110) {
            opacityValue = 1 - (distance / 110);
            ctx.strokeStyle = `rgba(168, 85, 247, ${opacityValue * 0.12})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    // Animation Loop
    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connectParticles();
      requestAnimationFrame(animateParticles);
    }

    // Auto resize canvas
    function handleResize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    }
    
    window.addEventListener('resize', handleResize);
    handleResize();
    animateParticles();
  }


  // =========================================================================
  // 2. AUDIO SYNTHESIZER (WEB AUDIO API - ZERO ASSETS REQUIRED)
  // =========================================================================
  let soundEnabled = false;
  const toggleSoundBtn = document.getElementById('btn-toggle-sound');

  function playSound(type) {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'tap') {
        // Subtle typewriter keypress feedback
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.04);
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      } else if (type === 'receive') {
        // High-end digital notification chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.08); // G5
        gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.22);
      } else if (type === 'send') {
        // Soft click swoosh pop
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(650, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
      }
    } catch (err) {
      console.warn("Audio synthesis not initialized by browser constraints", err);
    }
  }

  // Toggle Sound State
  if (toggleSoundBtn) {
    toggleSoundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      const icon = toggleSoundBtn.querySelector('i');
      if (soundEnabled) {
        icon.className = 'fa-solid fa-volume-high';
        toggleSoundBtn.title = "Toggle Sound Effects (Enabled)";
        toggleSoundBtn.style.color = 'var(--accent-purple)';
        playSound('receive');
      } else {
        icon.className = 'fa-solid fa-volume-xmark';
        toggleSoundBtn.title = "Toggle Sound Effects (Muted)";
        toggleSoundBtn.style.color = '';
      }
    });
  }


  // =========================================================================
  // 3. CONVERSATIONAL CHATBOT ENGINE
  // =========================================================================
  const messagesList = document.getElementById('chat-messages-list');
  const chatMessagesContainer = document.getElementById('chat-messages-container');
  const chipsList = document.getElementById('suggestion-chips-list');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const typingIndicator = document.getElementById('typing-indicator');
  const resetBtn = document.getElementById('btn-reset-chat');

  // Welcome page typewriter state tracking
  let welcomeTypewriterTimeout = null;

  // Predefined Commands Suggestions mapped contextually
  const chipSets = {
    welcome: [
      { label: '👨‍💼 About Me', cmd: 'about' },
      { label: '⚙️ Technical Skills', cmd: 'skills' },
      { label: '🚀 Projects Grid', cmd: 'projects' },
      { label: '🏆 Certifications', cmd: 'certifications' },
      { label: '📄 Resume CV', cmd: 'resume' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    about: [
      { label: '⚙️ Technical Skills', cmd: 'skills' },
      { label: '🚀 Projects Grid', cmd: 'projects' },
      { label: '📄 Resume CV', cmd: 'resume' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    skills: [
      { label: '🚀 Projects Grid', cmd: 'projects' },
      { label: '🏆 Certifications', cmd: 'certifications' },
      { label: '📄 Resume CV', cmd: 'resume' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    projects: [
      { label: '🍔 Street Food Finder Info', cmd: 'project-streetfood' },
      { label: '✈️ Tour Booking Info', cmd: 'project-tourbooking' },
      { label: '🔒 Spring Boot File Mgr Info', cmd: 'project-springboot' },
      { label: '📄 Resume CV', cmd: 'resume' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    'project-streetfood': [
      { label: '✈️ Tour Booking Info', cmd: 'project-tourbooking' },
      { label: '🔒 Spring Boot File Mgr Info', cmd: 'project-springboot' },
      { label: '🚀 Back to Projects Grid', cmd: 'projects' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    'project-tourbooking': [
      { label: '🍔 Street Food Finder Info', cmd: 'project-streetfood' },
      { label: '🔒 Spring Boot File Mgr Info', cmd: 'project-springboot' },
      { label: '🚀 Back to Projects Grid', cmd: 'projects' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    'project-springboot': [
      { label: '🍔 Street Food Finder Info', cmd: 'project-streetfood' },
      { label: '✈️ Tour Booking Info', cmd: 'project-tourbooking' },
      { label: '🚀 Back to Projects Grid', cmd: 'projects' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    certifications: [
      { label: '⚙️ Technical Skills', cmd: 'skills' },
      { label: '🚀 Projects Grid', cmd: 'projects' },
      { label: '📄 Resume CV', cmd: 'resume' },
      { label: '✉️ Contact Form', cmd: 'contact' }
    ],
    resume: [
      { label: '✉️ Contact Form', cmd: 'contact' },
      { label: '🚀 Projects Grid', cmd: 'projects' },
      { label: '👨‍💼 About Me', cmd: 'about' }
    ],
    contact: [
      { label: '👨‍💼 About Me', cmd: 'about' },
      { label: '🚀 Projects Grid', cmd: 'projects' },
      { label: '📄 Resume CV', cmd: 'resume' }
    ],
    'contact-success': [
      { label: '🚀 View Projects', cmd: 'projects' },
      { label: '📄 Download Resume', cmd: 'resume' },
      { label: '🔄 Start Over', cmd: 'reset' }
    ]
  };

  // Helper: Show Bouncing Typing Indicator
  function showTyping() {
    if (typingIndicator) {
      typingIndicator.style.display = 'flex';
      scrollToBottom();
    }
  }

  // Helper: Hide Bouncing Typing Indicator
  function hideTyping() {
    if (typingIndicator) {
      typingIndicator.style.display = 'none';
    }
  }

  // Helper: Scroll Message Window to Bottom
  function scrollToBottom() {
    if (chatMessagesContainer) {
      chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    }
  }

  // Floating Scroll-to-Bottom Button Controller
  const btnScrollBottom = document.getElementById('btn-scroll-bottom');
  if (chatMessagesContainer && btnScrollBottom) {
    chatMessagesContainer.addEventListener('scroll', () => {
      const threshold = chatMessagesContainer.scrollHeight - chatMessagesContainer.clientHeight - 200;
      if (chatMessagesContainer.scrollTop < threshold) {
        btnScrollBottom.classList.add('active');
      } else {
        btnScrollBottom.classList.remove('active');
      }
    });

    btnScrollBottom.addEventListener('click', () => {
      chatMessagesContainer.scrollTo({
        top: chatMessagesContainer.scrollHeight,
        behavior: 'smooth'
      });
      playSound('send');
    });
  }

  // Appends a plain or cloner card message to the thread
  function appendMessage(sender, contentHTML, isTemplate = false) {
    const row = document.createElement('div');
    row.className = `message-row ${sender}`;

    // Bot message has avatar
    if (sender === 'bot') {
      const avatar = document.createElement('div');
      avatar.className = 'avatar-sm';
      avatar.textContent = 'SR';
      row.appendChild(avatar);
    }

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    if (isTemplate) {
      bubble.appendChild(contentHTML);
    } else {
      bubble.innerHTML = contentHTML;
    }

    row.appendChild(bubble);
    messagesList.appendChild(row);
    scrollToBottom();
    
    if (sender === 'bot') {
      playSound('receive');
    }
  }

  // Clones a DOM Template
  function getTemplateContent(templateId) {
    const template = document.getElementById(templateId);
    if (!template) return document.createTextNode('Error: Template not found');
    return template.content.cloneNode(true);
  }

  // Renders the Suggestion Chips in Row contextually
  function renderChips(context = 'welcome') {
    if (!chipsList) return;
    chipsList.innerHTML = '';
    
    // Normalize context command
    let currentContext = context.toLowerCase().trim();
    if (!chipSets[currentContext]) {
      currentContext = 'welcome';
    }
    
    chipSets[currentContext].forEach(chip => {
      const btn = document.createElement('button');
      btn.className = 'chip-btn';
      btn.textContent = chip.label;
      btn.setAttribute('data-cmd', chip.cmd);
      btn.addEventListener('click', () => {
        handleUserAction(chip.cmd, chip.label);
      });
      chipsList.appendChild(btn);
    });
  }

  // Core Command Dispatcher
  function processBotResponse(cmd) {
    showTyping();
    
    // Custom simulated delay for realistic typewriter feel
    setTimeout(() => {
      hideTyping();
      
      const cleanCmd = cmd.toLowerCase().trim();
      let templateId = '';
      
      switch (cleanCmd) {
        case 'about':
          templateId = 'tpl-about';
          break;
        case 'skills':
          templateId = 'tpl-skills';
          break;
        case 'projects':
          templateId = 'tpl-projects';
          break;
        case 'certifications':
          templateId = 'tpl-certifications';
          break;
        case 'resume':
          templateId = 'tpl-resume';
          break;
        case 'contact':
          templateId = 'tpl-contact';
          break;
        case 'project-streetfood':
          templateId = 'tpl-project-streetfood';
          break;
        case 'project-tourbooking':
          templateId = 'tpl-project-tourbooking';
          break;
        case 'project-springboot':
          templateId = 'tpl-project-springboot';
          break;
        default:
          templateId = 'tpl-unknown';
          break;
      }
      
      const clonedDOM = getTemplateContent(templateId);
      
      // Bind inline logic to cloned dynamic nodes immediately
      if (cleanCmd === 'contact') {
        bindInlineContactForm(clonedDOM);
      }
      
      appendMessage('bot', clonedDOM, true);
      renderChips(cleanCmd);
    }, 1100);
  }

  // Intercept user commands (clicks on chips / sidebar buttons)
  function handleUserAction(cmd, label) {
    // 1. Play feedback click
    playSound('send');
    
    // Immediate wipeout for reset
    if (cmd === 'reset') {
      initWelcomeConversation();
      return;
    }
    
    // 2. Output user query in chat
    appendMessage('user', label || cmd);
    
    // 3. Process bot answer
    processBotResponse(cmd);
  }

  // Bind typing listener for sounds
  if (chatInput) {
    chatInput.addEventListener('keypress', () => {
      playSound('tap');
    });
  }

  // Text Input Submit Handler
  if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawText = chatInput.value;
      if (!rawText.trim()) return;

      chatInput.value = '';
      
      // 1. User message bubble
      appendMessage('user', rawText);
      playSound('send');

      // 2. Map input keywords to matching commands
      const lower = rawText.toLowerCase().trim();
      let matchedCmd = 'unknown';

      if (lower.includes('streetfood') || lower.includes('street food') || lower.includes('food finder')) {
        matchedCmd = 'project-streetfood';
      } else if (lower.includes('tour booking') || lower.includes('tourbooking') || lower.includes('booking system')) {
        matchedCmd = 'project-tourbooking';
      } else if (lower.includes('file management') || lower.includes('secure file') || lower.includes('springboot file') || lower.includes('spring boot')) {
        matchedCmd = 'project-springboot';
      } else if (lower.includes('about') || lower.includes('bio') || lower.includes('education') || lower.includes('info') || lower.includes('school')) {
        matchedCmd = 'about';
      } else if (lower.includes('skill') || lower.includes('tech') || lower.includes('languages') || lower.includes('stack')) {
        matchedCmd = 'skills';
      } else if (lower.includes('project') || lower.includes('work') || lower.includes('portfolio') || lower.includes('code')) {
        matchedCmd = 'projects';
      } else if (lower.includes('cert') || lower.includes('credentials') || lower.includes('hackathon')) {
        matchedCmd = 'certifications';
      } else if (lower.includes('resume') || lower.includes('cv') || lower.includes('pdf') || lower.includes('download')) {
        matchedCmd = 'resume';
      } else if (lower.includes('contact') || lower.includes('email') || lower.includes('phone') || lower.includes('message') || lower.includes('hire')) {
        matchedCmd = 'contact';
      } else if (lower.includes('clear') || lower.includes('reset') || lower.includes('restart')) {
        initWelcomeConversation();
        return;
      } else if (lower.includes('help') || lower.includes('menu')) {
        matchedCmd = 'help';
      }

      // 3. Trigger Bot Response
      processBotResponse(matchedCmd);
    });
  }

  // Welcome typewriter effect handler
  function runWelcomeTypewriter(element) {
    if (!element) return;
    const words = ["Web Developer", "B.E. Computer Science Student", "Frontend problem solver"];
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let speed = 100;

    function typeLoop() {
      // Safety check in case elements got garbage-collected / restarted
      if (!document.getElementById('bot-typewriter')) return;
      
      const currentWord = words[wordIdx];
      if (isDeleting) {
        element.textContent = currentWord.substring(0, charIdx - 1);
        charIdx--;
        speed = 50; // deleting faster
      } else {
        element.textContent = currentWord.substring(0, charIdx + 1);
        charIdx++;
        speed = 100;
      }

      if (!isDeleting && charIdx === currentWord.length) {
        isDeleting = true;
        speed = 2200; // hold finished word
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        speed = 400; // delay before typing next word
      }

      welcomeTypewriterTimeout = setTimeout(typeLoop, speed);
    }
    
    // Clear previous loop if reset is clicked
    if (welcomeTypewriterTimeout) {
      clearTimeout(welcomeTypewriterTimeout);
    }
    typeLoop();
  }

  // Initialize/Wipe out Conversation Thread
  function initWelcomeConversation() {
    if (welcomeTypewriterTimeout) {
      clearTimeout(welcomeTypewriterTimeout);
    }
    
    messagesList.innerHTML = '';
    renderChips();
    
    showTyping();
    setTimeout(() => {
      hideTyping();
      
      const welcomeDOM = getTemplateContent('tpl-welcome');
      appendMessage('bot', welcomeDOM, true);
      
      // Select typewriter node
      const typewriterEl = document.getElementById('bot-typewriter');
      if (typewriterEl) {
        runWelcomeTypewriter(typewriterEl);
      }
    }, 800);
  }

  // Reset Button trigger
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      playSound('send');
      initWelcomeConversation();
    });
  }

  // Sidebar navigation quick command triggers
  const sidebarButtons = document.querySelectorAll('.nav-item-btn[data-cmd]');
  sidebarButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      const text = btn.innerText.trim();
      
      // Simulate action
      handleUserAction(cmd, text);

      // Close mobile drawer if open
      const sidebar = document.getElementById('sidebar');
      const menuToggle = document.getElementById('menu-toggle');
      if (sidebar && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        menuToggle.classList.remove('open');
      }
    });
  });


  // =========================================================================
  // 4. INLINE CONTACT FORM HANDLER
  // =========================================================================
  function bindInlineContactForm(container) {
    // Delay binding until elements exist in DOM (done synchronously after appending)
    setTimeout(() => {
      // Find within document scope because templates are appended to the document body
      const form = document.querySelector('#inline-contact-form');
      const status = document.querySelector('#inline-form-status');
      
      if (!form) return;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('inline-name').value;
        const email = document.getElementById('inline-email').value;
        const message = document.getElementById('inline-message').value;
        const submitBtn = document.getElementById('inline-submit-btn');

        if (!name.trim() || !email.trim() || !message.trim()) {
          if (status) {
            status.textContent = "Please fill in all input fields.";
            status.className = "inline-status error";
          }
          return;
        }

        // Simulate sending animation
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Sending Message... <i class="fa-solid fa-circle-notch animate-spin"></i>';
        }

        setTimeout(() => {
          if (status) {
            status.textContent = "Thank you! Your message was submitted successfully.";
            status.className = "inline-status success";
          }
          if (submitBtn) {
            submitBtn.innerHTML = 'Sent Successfully! <i class="fa-solid fa-check"></i>';
          }
          form.reset();

          // Bot dynamic response
          showTyping();
          setTimeout(() => {
            hideTyping();
            
            const replyDiv = document.createElement('div');
            replyDiv.className = 'welcome-card-inner';
            replyDiv.innerHTML = `
              <div class="hero-subtitle">Message Logged</div>
              <h4 class="timeline-title" style="margin-bottom: 8px;">Thanks, <span class="gradient-text">${name}</span>!</h4>
              <p class="about-desc">
                Your message has been sent successfully. I have forwarded it to Samuel, and he will follow up with you at <strong>${email}</strong> as soon as possible.
              </p>
              <p class="about-desc" style="margin-top: 10px;">
                Is there anything else I can help you find? You can explore his projects or resume.
              </p>
            `;
            appendMessage('bot', replyDiv, true);
            renderChips('contact-success');
          }, 1200);
        }, 1500);
      });
    }, 100);
  }


  // =========================================================================
  // 5. LIGHTBOX MODAL HANDLER
  // =========================================================================
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  // Event Delegation on chat-messages container because items are dynamically generated
  if (chatMessagesContainer) {
    chatMessagesContainer.addEventListener('click', (e) => {
      // Find the closest ancestor zoom trigger
      const zoomTrigger = e.target.closest('.zoom-trigger');
      if (zoomTrigger) {
        const imgSrc = zoomTrigger.getAttribute('data-img-src');
        if (imgSrc && lightbox && lightboxImg) {
          lightboxImg.src = imgSrc;
          lightbox.classList.add('active');
          playSound('receive');
        }
      }
    });
  }

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener('click', () => {
      lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.classList.remove('active');
      }
    });
  }


  // =========================================================================
  // 6. MOBILE HEADER SIDEBAR NAV DRAWER TOGGLE
  // =========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menuToggle.classList.toggle('open');
      sidebar.classList.toggle('open');
      playSound('send');
    });

    // Close menu drawer if clicking outside sidebar
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== menuToggle) {
        sidebar.classList.remove('open');
        menuToggle.classList.remove('open');
      }
    });
  }

  // Delegation click handler for suggestion chips inside fallback output tags
  if (chatMessagesContainer) {
    chatMessagesContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('kw-tag')) {
        const text = e.target.innerText.trim();
        handleUserAction(text, text);
      }
    });
  }


  // =========================================================================
  // 5.5. GLASSMORPHIC COMMAND PALETTE ENGINE (Ctrl+K)
  // =========================================================================
  const cmdPalette = document.getElementById('cmd-palette');
  const cmdSearchInput = document.getElementById('cmd-search-input');
  const cmdResultsList = document.getElementById('cmd-palette-results');
  const btnOpenPalette = document.getElementById('btn-open-palette');

  const paletteItems = [
    { label: '👨‍💼 About Me', cmd: 'about', tags: 'about me biography education background info', category: 'General', icon: 'fa-user' },
    { label: '⚙️ Technical Skills', cmd: 'skills', tags: 'technical skills languages frameworks tools stack code frontend backend', category: 'General', icon: 'fa-code' },
    { label: '🚀 Projects Grid', cmd: 'projects', tags: 'projects portfolio apps repositories source work', category: 'General', icon: 'fa-laptop-code' },
    { label: '🏆 Certifications', cmd: 'certifications', tags: 'certifications credentials courses details achievements', category: 'General', icon: 'fa-certificate' },
    { label: '📄 Resume Preview', cmd: 'resume', tags: 'resume cv preview pdf download', category: 'General', icon: 'fa-file-pdf' },
    { label: '✉️ Contact Form', cmd: 'contact', tags: 'contact form email phone hire message social mailbox', category: 'General', icon: 'fa-paper-plane' },
    { label: '🍔 Street Food Finder Detail', cmd: 'project-streetfood', tags: 'street food finder local app map figma details', category: 'Projects', icon: 'fa-hamburger' },
    { label: '✈️ Tour Booking Detail', cmd: 'project-tourbooking', tags: 'tour booking system travel access details conversion', category: 'Projects', icon: 'fa-plane-departure' },
    { label: '🔒 Spring Boot File Mgr Detail', cmd: 'project-springboot', tags: 'spring boot file management secure cloud storage folder java backend auth', category: 'Projects', icon: 'fa-shield-halved' },
    { label: '🔄 Restart Conversation', cmd: 'reset', tags: 'reset restart clear conversation chat wipe clean start over', category: 'Actions', icon: 'fa-rotate-right' }
  ];

  let selectedResultIdx = 0;
  let filteredItems = [];

  function togglePalette(show) {
    if (!cmdPalette) return;
    if (show) {
      cmdPalette.classList.add('active');
      if (cmdSearchInput) {
        cmdSearchInput.value = '';
        cmdSearchInput.focus();
      }
      renderPaletteResults('');
      playSound('receive');
    } else {
      cmdPalette.classList.remove('active');
    }
  }

  function renderPaletteResults(query) {
    if (!cmdResultsList) return;
    cmdResultsList.innerHTML = '';
    const cleanQuery = query.toLowerCase().trim();

    filteredItems = paletteItems.filter(item => {
      return item.label.toLowerCase().includes(cleanQuery) || 
             item.tags.toLowerCase().includes(cleanQuery) ||
             item.category.toLowerCase().includes(cleanQuery);
    });

    if (filteredItems.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'cmd-no-results';
      emptyDiv.innerHTML = `<i class="fa-solid fa-face-frown" style="margin-right: 8px;"></i> No results found for "${query}"`;
      cmdResultsList.appendChild(emptyDiv);
      return;
    }

    selectedResultIdx = Math.min(selectedResultIdx, filteredItems.length - 1);
    if (selectedResultIdx < 0) selectedResultIdx = 0;

    filteredItems.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = `cmd-result-item ${index === selectedResultIdx ? 'selected' : ''}`;
      itemDiv.innerHTML = `
        <div class="cmd-result-left">
          <i class="fa-solid ${item.icon}"></i>
          <span class="cmd-result-title">${item.label}</span>
        </div>
        <span class="cmd-result-badge">${item.category}</span>
      `;

      itemDiv.addEventListener('click', () => {
        executePaletteItem(item);
      });

      cmdResultsList.appendChild(itemDiv);
    });

    // Ensure selected item is scrolled into view
    const activeEl = cmdResultsList.children[selectedResultIdx];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function executePaletteItem(item) {
    togglePalette(false);
    if (item.cmd === 'reset') {
      initWelcomeConversation();
      playSound('send');
    } else {
      const commandLabel = item.label.substring(item.label.indexOf(' ') + 1); // remove emoji prefix
      handleUserAction(item.cmd, commandLabel);
    }
  }

  // Event Listeners for Palette Open/Close
  if (btnOpenPalette) {
    btnOpenPalette.addEventListener('click', () => togglePalette(true));
  }

  window.addEventListener('keydown', (e) => {
    // Open Ctrl+K or Cmd+K
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      togglePalette(!cmdPalette.classList.contains('active'));
    }

    // Close on Escape
    if (e.key === 'Escape' && cmdPalette.classList.contains('active')) {
      togglePalette(false);
    }

    // Keyboard navigation when palette is open
    if (cmdPalette.classList.contains('active')) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedResultIdx = (selectedResultIdx + 1) % filteredItems.length;
        renderPaletteResults(cmdSearchInput.value);
        playSound('tap');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedResultIdx = (selectedResultIdx - 1 + filteredItems.length) % filteredItems.length;
        renderPaletteResults(cmdSearchInput.value);
        playSound('tap');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedResultIdx]) {
          executePaletteItem(filteredItems[selectedResultIdx]);
        }
      }
    }
  });

  if (cmdSearchInput) {
    cmdSearchInput.addEventListener('input', (e) => {
      selectedResultIdx = 0;
      renderPaletteResults(e.target.value);
    });
  }

  // Click outside to close
  if (cmdPalette) {
    cmdPalette.addEventListener('click', (e) => {
      if (e.target === cmdPalette) {
        togglePalette(false);
      }
    });
  }


  // =========================================================================
  // 7. INITIAL GREETING TRIGGER
  // =========================================================================
  initWelcomeConversation();

});

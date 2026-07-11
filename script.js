document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
  const launcher = document.getElementById('assistantLauncher');
  const panel = document.getElementById('assistantPanel');
  const closeBtn = document.getElementById('assistantClose');
  const messages = document.getElementById('assistantMessages');
  const form = document.getElementById('assistantForm');
  const input = document.getElementById('assistantInput');
  const quickQuestions = document.getElementById('quickQuestions');

  const answers = {
    'Bean 是一名什么样的产品经理？': 'Bean 是一名偏“产品思考 + 快速构建”的 AI 产品经理。她擅长从真实用户问题出发，判断是否应该使用 AI，并把模型能力、产品规则、交互反馈和评测指标组合成完整体验。',
    '带我看看她最有代表性的 Demo': 'Bean 目前重点展示两个 Demo：\n\n1. AI 诗词陪练：面向儿童的语音背诵与鼓励式反馈产品。\n2. AI 产品方案诊断器：通过结构化对话帮助用户补齐 AI 产品方案。\n\n我已经带你跳转到 Demos 区域。',
    '她如何设计 AI 产品？': '她通常按这条路径推进：\n\n场景判断 → 用户任务拆解 → AI 与规则分工 → 交互与人工确认 → 失败路径 → 评测指标 → 最小 Demo 验证。\n\n重点不是“接入一个模型”，而是让 AI 真正完成用户任务。',
    '她有哪些项目经历？': '她目前展示的核心项目包括 AI 诗词陪练和 AI 产品方案诊断器，分别覆盖语音交互、AI 教育、Agent 工作流、风险设计和产品评测。更多内容可以在 About 和 Demos 中查看。',
    '如何联系 Bean？': '你可以通过邮箱 hello@chendouzi.com 联系 Bean，也可以访问她的 GitHub：github.com/celinechen2000c-blip。'
  };

  const openAssistant = () => {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    launcher.style.display = 'none';
  };

  const closeAssistant = () => {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    launcher.style.display = 'flex';
  };

  const addMessage = (text, type) => {
    const el = document.createElement('div');
    el.className = `message ${type}`;
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  };

  const getAnswer = (question) => {
    if (answers[question]) return answers[question];
    const q = question.toLowerCase();
    if (q.includes('demo') || q.includes('项目')) return answers['带我看看她最有代表性的 Demo'];
    if (q.includes('联系') || q.includes('邮箱') || q.includes('微信')) return answers['如何联系 Bean？'];
    if (q.includes('设计') || q.includes('方法') || q.includes('流程')) return answers['她如何设计 AI 产品？'];
    if (q.includes('产品经理') || q.includes('bean')) return answers['Bean 是一名什么样的产品经理？'];
    return '这个问题目前还没有预设答案。你可以点击上面的推荐问题，或通过邮箱直接联系 Bean。';
  };

  const reply = (question) => {
    addMessage(question, 'user');
    window.setTimeout(() => {
      addMessage(getAnswer(question), 'bot');
      if (question.toLowerCase().includes('demo')) {
        document.getElementById('demos')?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 300);
  };

  launcher?.addEventListener('click', openAssistant);
  closeBtn?.addEventListener('click', closeAssistant);
  quickQuestions?.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) reply(button.textContent.trim());
  });
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    reply(question);
  });

  document.querySelectorAll('[data-modal]').forEach((button) => {
    button.addEventListener('click', () => {
      document.getElementById(button.dataset.modal)?.showModal();
    });
  });

  document.querySelectorAll('.case-modal').forEach((modal) => {
    modal.querySelector('.modal-close')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.close();
    });
  });

  /* ====== 自由漫游角色 ====== */
  const walker = document.getElementById('walker');
  if (walker) {
    const SPEED = 0.6;           // 每帧移动像素
    const TURN_CHANCE = 0.012;   // 每帧转向概率
    const PAUSE_CHANCE = 0.003;  // 每帧暂停概率
    const PAUSE_DURATION = 1800; // 暂停毫秒
    const MARGIN = 20;

    let wx = window.innerWidth * 0.7;
    let wy = window.innerHeight * 0.35;
    let vx = SPEED;
    let vy = 0;
    let isPaused = false;
    let pauseTimer = null;
    let animId = null;

    // 拖拽状态
    let isDragging = false;
    let dragStartX = 0, dragStartY = 0;
    let walkerStartX = 0, walkerStartY = 0;

    const updatePosition = () => {
      walker.style.left = wx + 'px';
      walker.style.top = wy + 'px';
    };

    const updateFlip = () => {
      walker.classList.toggle('flip', vx < 0);
    };

    const resumeWalk = () => {
      isPaused = false;
      walker.classList.remove('paused');
      const angle = Math.random() * Math.PI * 2;
      const s = SPEED * (0.6 + Math.random() * 0.8);
      vx = Math.cos(angle) * s;
      vy = Math.sin(angle) * s;
      updateFlip();
    };

    const startPause = () => {
      isPaused = true;
      walker.classList.add('paused');
      vx = 0;
      vy = 0;
      pauseTimer = setTimeout(resumeWalk, PAUSE_DURATION * (0.5 + Math.random()));
    };

    const tick = () => {
      if (!isDragging && !isPaused) {
        // 随机转向
        if (Math.random() < TURN_CHANCE) {
          const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * 1.2;
          const s = SPEED * (0.6 + Math.random() * 0.8);
          vx = Math.cos(angle) * s;
          vy = Math.sin(angle) * s;
          updateFlip();
        }
        // 随机暂停
        if (Math.random() < PAUSE_CHANCE) {
          startPause();
        }
        // 边界反弹
        const ww = window.innerWidth - 88 - MARGIN;
        const wh = window.innerHeight - 116 - MARGIN;
        wx += vx;
        wy += vy;
        if (wx < MARGIN) { wx = MARGIN; vx = Math.abs(vx); updateFlip(); }
        if (wx > ww) { wx = ww; vx = -Math.abs(vx); updateFlip(); }
        if (wy < MARGIN) { wy = MARGIN; vy = Math.abs(vy); }
        if (wy > wh) { wy = wh; vy = -Math.abs(vy); }
        updatePosition();
      }
      animId = requestAnimationFrame(tick);
    };

    // 拖拽事件
    walker.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDragging = true;
      walker.classList.add('dragging', 'paused');
      walker.setPointerCapture(e.pointerId);
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      walkerStartX = wx;
      walkerStartY = wy;
      if (pauseTimer) { clearTimeout(pauseTimer); pauseTimer = null; }
      isPaused = false;
    });

    walker.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      wx = Math.max(MARGIN, Math.min(window.innerWidth - 88 - MARGIN, walkerStartX + dx));
      wy = Math.max(MARGIN, Math.min(window.innerHeight - 116 - MARGIN, walkerStartY + dy));
      updatePosition();
    });

    walker.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      walker.classList.remove('dragging', 'paused');
      const angle = Math.random() * Math.PI * 2;
      const s = SPEED * (0.6 + Math.random() * 0.8);
      vx = Math.cos(angle) * s;
      vy = Math.sin(angle) * s;
      updateFlip();
    });

    // 窗口大小变化时修正位置
    window.addEventListener('resize', () => {
      wx = Math.min(wx, window.innerWidth - 88 - MARGIN);
      wy = Math.min(wy, window.innerHeight - 116 - MARGIN);
      updatePosition();
    });

    updatePosition();
    animId = requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
  }
});

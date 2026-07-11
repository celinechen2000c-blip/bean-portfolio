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

  /* ====== 语音朗诵 ====== */
  const poemBtn = document.getElementById('poemPlayBtn');
  const poemWave = document.getElementById('poemWave');
  if (poemBtn) {
    let isPlaying = false;
    const poemLines = [
      '从明天起，做一个幸福的人。',
      '喂马、劈柴，周游世界。',
      '从明天起，关心粮食和蔬菜。',
      '我有一所房子，',
      '面朝大海，春暖花开。',
    ];

    /* 方案 A：Google TTS（免费真人男声，可在线使用） */
    const googleTTS = (text) => new Promise((resolve, reject) => {
      const a = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=zh-CN&total=1&idx=0&textlen=${text.length}&client=tw-ob`);
      a.volume = 1; a.playbackRate = 0.85; // 稍慢更有朗诵感
      let done = false;
      a.onended = () => { done = true; resolve(); };
      a.onerror = () => { if (!done) { done = true; reject(); } };
      a.play().catch(() => { if (!done) { done = true; reject(); } });
    });

    /* 方案 B：Web Speech（离线兜底，自动选 Grandpa 男声） */
    const webSpeech = (text) => new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text);
      const v = speechSynthesis.getVoices();
      const male = v.find(x => x.lang.startsWith('zh') &&
        (x.name.includes('Grandpa') || x.name.includes('Yunxi') || x.name.includes('Yunjian') || x.name.includes('Rocko') || x.name.includes('Eddy')));
      if (male) u.voice = male;
      u.lang = 'zh-CN'; u.rate = 0.62; u.pitch = 0.68; u.volume = 1;
      u.onend = () => resolve(); u.onerror = () => resolve();
      speechSynthesis.speak(u);
    });

    const speakAll = async () => {
      let useGoogle = true;
      for (let i = 0; i < poemLines.length; i++) {
        if (!isPlaying) break;
        if (useGoogle) {
          try { await googleTTS(poemLines[i]); } catch (_) { useGoogle = false; }
        }
        if (!useGoogle) await webSpeech(poemLines[i]);
        if (i < poemLines.length - 1 && isPlaying) await new Promise(r => setTimeout(r, 650));
      }
    };

    const speakPoem = async () => {
      if (isPlaying) {
        speechSynthesis.cancel(); isPlaying = false;
        poemBtn.textContent = '🔊 点击收听朗诵'; poemWave?.classList.remove('active');
        return;
      }
      isPlaying = true;
      poemBtn.textContent = '⏸ 停止朗诵'; poemWave?.classList.add('active');
      await speakAll();
      isPlaying = false;
      poemBtn.textContent = '🔊 点击收听朗诵'; poemWave?.classList.remove('active');
    };

    poemBtn.addEventListener('click', speakPoem);
    speechSynthesis.onvoiceschanged = () => { speechSynthesis.getVoices(); };
    speechSynthesis.getVoices();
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

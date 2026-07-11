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

    // 逐句朗诵（带停顿，更有感情）
    const poemLines = [
      '从明天起，做一个幸福的人。',
      '喂马、劈柴，周游世界。',
      '从明天起，关心粮食和蔬菜。',
      '我有一所房子，',
      '面朝大海，春暖花开。',
    ];

    /* 方案 A：Google TTS（真人感更强） */
    const tryGoogleLine = (line) => {
      return new Promise((resolve, reject) => {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(line)}&tl=zh-CN&total=1&idx=0&textlen=${line.length}&client=tw-ob`;
        const audio = new Audio(url);
        audio.volume = 1;
        let resolved = false;
        audio.onended = () => { resolved = true; resolve(); };
        audio.onerror = () => { if (!resolved) { resolved = true; reject(new Error('tts-fail')); } };
        audio.play().then(() => {
          // 播放已开始
        }).catch(() => {
          if (!resolved) { resolved = true; reject(new Error('tts-fail')); }
        });
      });
    };

    /* 方案 B：Web Speech API（离线兜底，逐句+停顿） */
    const speakLineViaWebSpeech = (line) => {
      return new Promise((resolve) => {
        const utterance = new SpeechSynthesisUtterance(line);
        const voices = speechSynthesis.getVoices();

        // 按优先级匹配最佳中文男声（适配 macOS / Windows）
        const maleKeywords = [
          'Grandpa', 'Yunxi', 'Yunyang', 'Yunjian',  // 浑厚老年男声 / Azure 神经男声
          'Rocko', 'Reed', 'Eddy',                      // macOS 系统男声
          'Male', 'male',                                // 通用男声标签
          'Sinji',                                        // 其他系统
        ];
        let bestVoice = null;
        for (const kw of maleKeywords) {
          bestVoice = voices.find(v => v.lang.startsWith('zh') && v.name.includes(kw));
          if (bestVoice) break;
        }
        if (!bestVoice) bestVoice = voices.find(v => v.lang.startsWith('zh-CN'));
        if (!bestVoice) bestVoice = voices.find(v => v.lang.startsWith('zh'));

        if (bestVoice) utterance.voice = bestVoice;
        utterance.lang = 'zh-CN';
        utterance.rate = 0.65;     // 朗诵级慢速
        utterance.pitch = 0.70;    // 低沉浑厚
        utterance.volume = 1;

        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        speechSynthesis.speak(utterance);
      });
    };

    /* 逐句播放 */
    const speakAllLines = async (useGoogle) => {
      for (let i = 0; i < poemLines.length; i++) {
        if (!isPlaying) break;
        if (useGoogle) {
          try {
            await tryGoogleLine(poemLines[i]);
          } catch (_) {
            // Google TTS 失败，切到 Web Speech
            useGoogle = false;
            await speakLineViaWebSpeech(poemLines[i]);
          }
        } else {
          await speakLineViaWebSpeech(poemLines[i]);
        }
        // 句间自然停顿
        if (i < poemLines.length - 1 && isPlaying) {
          await new Promise(r => setTimeout(r, 500));
        }
      }
    };

    /* 主入口 */
    const speakPoem = async () => {
      if (isPlaying) {
        speechSynthesis.cancel();
        isPlaying = false;
        poemBtn.textContent = '🔊 点击收听朗诵';
        poemWave?.classList.remove('active');
        return;
      }

      isPlaying = true;
      poemBtn.textContent = '⏸ 停止朗诵';
      poemWave?.classList.add('active');

      // 先探测 Google TTS 是否可用
      let useGoogle = false;
      try {
        await tryGoogleLine(poemLines[0]);
        useGoogle = true;
      } catch (_) { /* 不可用，用 Web Speech */ }

      if (!isPlaying) { poemWave?.classList.remove('active'); return; }

      // 如果第一句用了 Google TTS，从第二句开始继续
      if (useGoogle) {
        await speakAllLines(true);
      } else {
        // 用 Web Speech 从第一句开始
        await speakAllLines(false);
      }

      isPlaying = false;
      poemBtn.textContent = '🔊 点击收听朗诵';
      poemWave?.classList.remove('active');
    };

    poemBtn.addEventListener('click', speakPoem);

    // 预加载语音列表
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

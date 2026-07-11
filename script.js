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
    const poemText = '从明天起，做一个幸福的人。喂马、劈柴，周游世界。从明天起，关心粮食和蔬菜。我有一所房子，面朝大海，春暖花开。';

    const getDeepVoice = () => {
      const voices = speechSynthesis.getVoices();
      // 优先选浑厚的中文男声
      const preferred = voices.find(v =>
        (v.lang.startsWith('zh') && v.name.includes('Male')) ||
        (v.lang === 'zh-CN' && v.name.includes('Sinji')) ||
        (v.lang === 'zh-HK')
      );
      // 回退：任意中文声，降低音调模拟浑厚
      return preferred || voices.find(v => v.lang.startsWith('zh')) || null;
    };

    const speak = () => {
      if (isPlaying) {
        speechSynthesis.cancel();
        isPlaying = false;
        poemBtn.textContent = '🔊 点击收听朗诵';
        poemWave?.classList.remove('active');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(poemText);
      const voice = getDeepVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = 'zh-CN';
      utterance.rate = 0.72;    // 缓慢
      utterance.pitch = 0.78;   // 低沉
      utterance.volume = 1;

      utterance.onstart = () => {
        isPlaying = true;
        poemBtn.textContent = '⏸ 停止朗诵';
        poemWave?.classList.add('active');
      };
      utterance.onend = () => {
        isPlaying = false;
        poemBtn.textContent = '🔊 点击收听朗诵';
        poemWave?.classList.remove('active');
      };
      utterance.onerror = () => {
        isPlaying = false;
        poemBtn.textContent = '🔊 点击收听朗诵';
        poemWave?.classList.remove('active');
      };
      speechSynthesis.speak(utterance);
    };

    poemBtn.addEventListener('click', speak);
    // 预加载语音列表
    speechSynthesis.onvoiceschanged = () => { /* 触发语音列表加载 */ };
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

# Bean · AI 产品经理个人网站

AI 产品经理 Bean 的个人作品集网站，展示 AI Demo、产品深度文章与项目经历。

## 网站内容

- **Home**：个人简介与 AI 产品关注方向
- **Demos**：两个可直接体验的 AI 产品实验
  - AI 声音陪练师（适老化语音朗诵 + TTS）
  - AI 产品方案诊断器（Agent 工作流 + 结构化诊断）
- **Thinking**：三篇 AI 产品深度文章
  - 判断一个需求是否真的需要 AI
  - Agent 产品为什么必须设计人工确认
  - 从模型指标到产品指标：AI 产品如何评测
- **About**：个人技能、工作方式与项目经历
- **AI 助手**：集成 Dify AI 聊天机器人

## 本地预览

```bash
python -m http.server 8080
```

然后打开 `http://localhost:8080`。

TTS 语音功能需安装依赖：

```bash
pip install -r requirements.txt
python api/tts.py
```

## 技术栈

- 纯静态 HTML / CSS / JavaScript（无构建工具）
- `<dialog>` 原生弹窗（Demo 案例 & 文章详情）
- Web Speech API + Vercel TTS 双方案语音朗诵
- Dify AI Chatbot 集成

## 部署

可直接部署到 Vercel、Netlify、GitHub Pages 或任意静态网站服务器。

## 联系方式

- 邮箱：celinechen2000c@gmail.com
- GitHub：[@celinechen2000c-blip](https://github.com/celinechen2000c-blip)


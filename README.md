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
- **AI 助手**：本地对话界面，预设人设问答 + 调用 Dify（DeepSeek 大模型）实时对答

## 本地预览

```bash
python -m http.server 8080
```

然后打开 `http://localhost:8080`。

固定诗句的试听直接播放 `assets/poem-recitation.mp3`，无需后端服务。若需调用保留的动态 TTS 接口，可安装依赖：

```bash
pip install -r requirements.txt
python api/tts.py
```

## 技术栈

- 纯静态 HTML / CSS / JavaScript（无构建工具）
- `<dialog>` 原生弹窗（Demo 案例 & 文章详情）
- 静态 MP3 诗歌朗诵（固定内容，无需实时 TTS）；保留 Vercel TTS 接口供动态文本使用
- Dify API（DeepSeek 大模型）集成：本地聊天 UI，预设问题秒回，其他问题调大模型流式回答

## AI 助手接入说明

AI 助手使用本地自定义界面，逻辑如下：

- 预设问题（如“Bean 是一名什么样的产品经理？”）→ 本地固定答案，秒回
- 其他任意问题 → 调用 Dify 应用 API，由 DeepSeek 大模型流式回答

接入大模型需在 `script.js` 顶部配置 Dify 应用信息：

```js
const DIFY = {
  apiKey: 'app-你的Dify应用APIKey',
  baseUrl: 'https://api.dify.ai',
};
```

> ⚠️ 注意：`apiKey` 是 Dify 应用「API 访问」页的 API 密钥（`app-` 开头），不是 DeepSeek 的 `sk-` 密钥，也不是嵌入 token。
> 直接写在纯静态前端中会暴露密钥，正式上线建议改用服务端/Serverless 转发。

## 部署

可直接部署到 Vercel、Netlify、GitHub Pages 或任意静态网站服务器。

## 联系方式

- 邮箱：celinechen2000c@gmail.com
- GitHub：[@celinechen2000c-blip](https://github.com/celinechen2000c-blip)


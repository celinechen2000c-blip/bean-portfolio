# Bean AI PM Portfolio

这是一个无需构建工具即可运行的静态个人网站原型。

## 本地预览

直接双击 `index.html`，或在目录中运行：

```bash
python -m http.server 8080
```

然后打开 `http://localhost:8080`。

## 上线方式

可直接部署到 Vercel、Netlify、GitHub Pages 或任意静态网站服务器。

## 上线前建议替换

- `celinechen2000c@gmail.com`：换成你的真实邮箱
- GitHub 地址：确认是否使用当前链接
- Demo 按钮：接入真实 Demo 地址
- Build Log 与 Thinking：替换为你的真实文章链接
- 项目经历：补充公司、角色、时间与量化结果

## AI 助手

当前为前端预设回答版本，已经配置 5 个默认问题。正式接入大模型时，可在 `script.js` 中将 `reply()` 替换为你的后端 API 请求，并用个人资料库作为检索来源。

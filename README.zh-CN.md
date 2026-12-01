# BetterToken Image Gen

[English](./README.md) · [Русский](./README.ru.md) · **简体中文**

在 Codex 里用自然语言生成或编辑图片。默认使用 BetterToken 的 GPT Image 2.6 Flare，即使 Codex 的对话模型由其他服务商提供也可以用。

## 复制给 Codex 安装

```text
请帮我安装 BetterToken Image Gen。使用 Codex 的 skill-installer 从 https://github.com/RealBetterToken/bettertoken-image-gen 安装 skills/bettertoken-image-gen 到我的个人 Skills 目录。如果已安装，请保留本地修改并更新到这个仓库的版本。
检查 Node.js 20+ 和 npm 是否可用。在安装后的 Skill 目录运行 npm ci --ignore-scripts --no-audit --no-fund，然后运行 node scripts/image.mjs --setup-key，等我在弹出的密码窗口输入 BetterToken API Key。密钥只在窗口里输入。安装后运行 node scripts/image.mjs --help 验证，告诉我怎样开始使用。安装验证无需生成图片。
```

## 开始使用

安装后重新打开 Codex，在新对话里输入：

```text
$bettertoken-image-gen 把项目里的 product.png 改成暖白色背景，保留商品和包装上的文字，另存为 product-warm.png。
```

也可以直接描述你想生成的图片，或提供多张参考图。一次调用生成一张，图片请求按 BetterToken 账户计费。默认 API 型号为 `gpt-image-2.6-flare`，也可指定 `gpt-image-2.6-sunburst` 或 `gpt-image-2`。[BetterToken 模型说明](https://docs.bettertoken.ai/en/model-updates/gpt-image-2-6)

## 密钥窗口

用自己的 BetterToken API Key，在本机弹出的密码窗口里粘贴即可。macOS 使用钥匙串，Windows 使用系统凭据库，Linux 桌面需要 Zenity，启用 Secret Service 可跨重启保存密钥。可以在 [BetterToken 工作台](https://bettertoken.ai/workspace) 获取密钥。

以后要更换密钥，告诉 Codex「帮我更换 BetterToken Image Gen 的 API Key」，它会再次打开窗口。设置密钥本身不会产生图片费用。原先已经配置环境变量的用户仍可用 `BETTERTOKEN_API_KEY`，它优先于窗口保存的密钥。

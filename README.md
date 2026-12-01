# BetterToken Image Gen

**English** · [Русский](./README.ru.md) · [简体中文](./README.zh-CN.md)

Generate and edit images in Codex by describing what you want. The skill uses GPT Image 2.6 Flare through BetterToken, even when another provider powers your Codex chat.

## Install with Codex

Copy this message into Codex:

```text
Install BetterToken Image Gen in my personal skills directory. Use the Codex skill-installer to install skills/bettertoken-image-gen from https://github.com/RealBetterToken/bettertoken-image-gen. If I already have it, update it and preserve my local changes.

Check that Node.js 20 or later and npm are available. In the installed skill directory, run npm ci --ignore-scripts --no-audit --no-fund and then node scripts/image.mjs --setup-key. Wait while I enter my BetterToken API key in the password dialog. Run node scripts/image.mjs --help to verify the installation without generating an image, then tell me how to get started.
```

## Edit your first image

Reopen Codex and start a new chat. For example, if your project contains a product photo called `product.png`, send this:

```text
$bettertoken-image-gen Change the background of product.png to warm white. Keep the product and the lettering on its packaging. Save the result as product-warm.png.
```

You can also describe a new image or supply several reference images. Each request produces one image and is billed to your BetterToken account. The default model is `gpt-image-2.6-flare`. You can also request `gpt-image-2.6-sunburst` or `gpt-image-2`. [BetterToken model guide](https://docs.bettertoken.ai/en/model-updates/gpt-image-2-6)

## Manage your API key

Get your API key from the BetterToken workspace and paste it into the password dialog on your computer. macOS saves the key in Keychain. Windows uses Credential Manager. On a Linux desktop, the dialog requires Zenity. Enable Secret Service to keep the key across restarts. [Open BetterToken workspace](https://bettertoken.ai/workspace)

To replace the saved key, tell Codex “Change my BetterToken Image Gen API key.” The password dialog will reopen. Key setup is free. If you already use the `BETTERTOKEN_API_KEY` environment variable, it takes precedence over the saved key.

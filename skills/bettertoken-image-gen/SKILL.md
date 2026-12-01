---
name: bettertoken-image-gen
description: Generate or edit raster images through the BetterToken Images API. Use for BetterToken image requests, including text-to-image, editing a local image, combining references, or masked edits in Codex sessions without built-in image generation.
---

# BetterToken Image Gen

Use the bundled Node.js helper. It sends one billable image request to BetterToken for each invocation, independently of the provider configured for the Codex conversation. Use Node.js 20+ and install the locked dependencies once with `npm ci --ignore-scripts --no-audit --no-fund` in the skill directory. Graphical Linux also needs Zenity.

For first-time setup or key replacement, run `node "<skill-dir>/scripts/image.mjs" --setup-key`. Wait while the customer enters their key in the masked system dialog. The helper stores it in the OS credential store. This setup makes no image request. A generation or edit also opens the dialog automatically when there is no saved key or environment override. Never ask for a key in chat, read it from the store yourself, or place it in a command. For existing headless installations the helper still honors an explicitly configured `BETTERTOKEN_API_KEY` first.

Run from the user's project directory. Replace `<skill-dir>` with the directory containing this SKILL.md. Choose a new, descriptive PNG output path. Quote paths and prompts safely for the active shell.

```sh
node "<skill-dir>/scripts/image.mjs" --prompt "A ceramic mug on a pale oak table in morning light" --out "output/mug.png"
node "<skill-dir>/scripts/image.mjs" --image "product.png" --prompt "Replace the background with pale oak. Preserve the product, lettering and camera angle." --out "output/product-oak.png"
```

- A text-only request uses generation. For an edit or reference-guided generation, pass the actual local file with `--image`. If a chat attachment has no accessible file path, ask the user to save or attach a readable workspace file. For a follow-up edit, use the previous saved result as the input.
- Repeat `--image` in the intended order for multiple inputs. Describe each image's role in the prompt. Quote requested lettering exactly and identify the parts to preserve.
- For a masked edit, add `--mask "region.png"`. Use a PNG mask matching the first input's dimensions. Transparent areas mark the intended edit region. Inspect protected details afterward.
- Both generation and edits default to GPT Image 2.6 Flare (`gpt-image-2.6-flare`). Use `--model gpt-image-2.6-sunburst` or the previous `--model gpt-image-2` when explicitly requested. For a square 2.6 still image use `--size 1024x1024`. For other aspect ratios, confirm the requested size is supported for that model. The helper requests PNG. If the user requires a transparent background, verify actual alpha before delivery.
- Inspect the saved file with the available image viewer. Show the image and its saved path in the final response. If the user specified dimensions, verify the delivered dimensions. If a request times out or the result is lost, explain that it may have been processed before submitting another paid request.

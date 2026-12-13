export async function renderSanitizedMarkdown(markdown: string): Promise<string> {
  const [{ marked }, DOMPurifyMod] = await Promise.all([
    import("marked"),
    import("dompurify"),
  ]);
  const DOMPurify = DOMPurifyMod.default;
  const rawHtml = await marked.parse(markdown, {
    gfm: true,
    breaks: true,
  });
  return DOMPurify.sanitize(rawHtml);
}

export function wrapFullHtmlDocument(bodyHtml: string, title = "Document"): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title.replace(/</g, "&lt;")}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.65; max-width: 740px; margin: 2.5rem auto; padding: 0 1.25rem; color: #18181b; }
    pre { background: #f4f4f5; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    code { font-family: ui-monospace, monospace; background: #f4f4f5; padding: 0.15rem 0.35rem; border-radius: 4px; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 3px solid #0f766e; margin-left: 0; padding-left: 1rem; color: #52525b; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #e4e4e7; padding: 0.5rem 0.75rem; text-align: left; }
    th { background: #fafafa; }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

// The iframe, visible source and offline package share these exact bytes.
export function files(lang, demo) {
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${demo.name} · Hoverli</title>
  <link rel="stylesheet" href="${demo.id}.css">
</head>
<body>
${demo.html}
</body>
</html>
`
  return {
    'index.html': html,
    [demo.id + '.css']: 'html, body { height: 100%; margin: 0; }\n\n' + demo.css + '\n',
  }
}

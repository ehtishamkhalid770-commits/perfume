const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

// Immutable caching for media assets (matching vercel.json)
app.use('/frames', express.static(path.join(ROOT_DIR, 'frames'), {
  maxAge: '1y',
  immutable: true,
}));
app.use('/img', express.static(path.join(ROOT_DIR, 'img'), {
  maxAge: '1y',
  immutable: true,
}));

// Serve static site with clean URL support (e.g. /17-09 -> 17-09.html)
app.use(express.static(ROOT_DIR, {
  extensions: ['html'],
  index: 'index.html',
}));

app.listen(PORT, HOST, () => {
  console.log(`MLS Perfume server running at http://${HOST}:${PORT}`);
});

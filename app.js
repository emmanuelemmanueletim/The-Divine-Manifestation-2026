const $ = id => document.getElementById(id);
const canvas = $('card'), ctx = canvas.getContext('2d');
const template = new Image();
let photo = null, last = -1;

// Coordinates below are on a 1932 x 1932 grid laid over the flyer.
function wrap(text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width <= width) { line = test; continue; }
    if (line) lines.push(line);
    line = '';
    for (const ch of word) {            // break very long words
      if (ctx.measureText(line + ch).width > width) { lines.push(line); line = ''; }
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function draw() {
  if (!template.complete || !template.naturalWidth) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(template, 0, 0, canvas.width, canvas.height);
  ctx.setTransform(canvas.width / 1932, 0, 0, canvas.width / 1932, 0, 0);

  const msg = $('msg').value.trim(), name = $('name').value.trim();
  let size = 84, lines;
  do {
    ctx.font = `italic ${size}px Georgia, serif`;
    lines = wrap(msg || 'Your message will appear here…', 1100);
    size -= 2;
  } while (lines.length * size * 1.35 > 430 && size > 34);

  ctx.fillStyle = msg ? '#1F1F1F' : '#9a9a9a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const h = size * 1.38;
  lines.forEach((l, i) => ctx.fillText(l, 966, 985 - (lines.length - 1) * h / 2 + i * h));

  ctx.font = 'bold 50px Georgia, serif';
  ctx.fillStyle = '#6E4A2E';
  const label = name ? '— ' + name : '';
  const d = photo ? 250 : 0, gap = photo && label ? 30 : 0;
  const x = 966 - (d + gap + ctx.measureText(label).width) / 2, y = 1255;
  if (photo) {
    const s = Math.min(photo.width, photo.height);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + d / 2, y, d / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(photo, (photo.width - s) / 2, (photo.height - s) / 2, s, s, x, y - d / 2, d, d);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x + d / 2, y, d / 2, 0, Math.PI * 2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#6E4A2E';
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.fillText(label, x + d + gap, y);
}

function update() {
  $('count').textContent = $('msg').value.length + ' / 220';
  $('saved').hidden = true;
  draw();
}
$('msg').oninput = $('name').oninput = update;

$('inspire').onclick = () => {
  let i;
  do { i = Math.floor(Math.random() * QUOTES.length); } while (i === last && QUOTES.length > 1);
  last = i;
  $('msg').value = QUOTES[i];
  update();
};

$('photo').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { photo = img; $('remove').hidden = false; URL.revokeObjectURL(url); update(); };
  img.onerror = () => { $('status').textContent = 'That photo could not be opened. Try a JPG or PNG.'; };
  img.src = url;
};
$('remove').onclick = () => { photo = null; $('photo').value = ''; $('remove').hidden = true; update(); };

const toBlob = () => new Promise(done => canvas.toBlob(done, 'image/png'));
const FILE = 'divine-manifestation-2026.png';

function ready() {
  if ($('msg').value.trim() && $('name').value.trim()) return true;
  $('status').textContent = 'Add your message and name first.';
  return false;
}

$('download').onclick = async () => {
  if (!ready()) return;
  const url = URL.createObjectURL(await toBlob());
  const a = document.createElement('a');
  a.href = url; a.download = FILE;
  document.body.appendChild(a); a.click(); a.remove();
  $('saved').querySelector('img').src = canvas.toDataURL('image/png');
  $('saved').hidden = false;
  $('status').textContent = 'Card ready.';
};

if (navigator.canShare && navigator.canShare({ files: [new File([''], FILE, { type: 'image/png' })] })) {
  $('share').hidden = false;
  $('share').onclick = async () => {
    if (!ready()) return;
    const file = new File([await toBlob()], FILE, { type: 'image/png' });
    try { await navigator.share({ files: [file] }); } catch (e) {}
  };
}

$('copy').onclick = async () => {
  const text = 'The Divine Manifestation 2026, Dec 28–31. Here is my reflection card. Create yours: ' +
    (location.protocol.startsWith('http') ? location.href : '') + '\nThank You Father';
  try { await navigator.clipboard.writeText(text); $('status').textContent = 'Caption copied.'; }
  catch (e) { prompt('Copy this caption:', text); }
};

template.onload = draw;
template.src = window.TEMPLATE;

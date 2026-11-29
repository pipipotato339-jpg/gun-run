import asyncio, base64, pathlib
from playwright.async_api import async_playwright
root = pathlib.Path(__file__).resolve().parent.parent
JS = r"""
(args) => {
  const [size, pad, round] = args;
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d');
  const g = c.createRadialGradient(size*0.5, size*0.38, size*0.05, size*0.5, size*0.5, size*0.75);
  g.addColorStop(0, '#ffcf3a'); g.addColorStop(0.45, '#ff7a1a'); g.addColorStop(1, '#5a1fa8');
  c.save();
  if (round) { const r = size*0.22; c.beginPath(); c.moveTo(r,0); c.arcTo(size,0,size,size,r); c.arcTo(size,size,0,size,r); c.arcTo(0,size,0,0,r); c.arcTo(0,0,size,0,r); c.closePath(); c.clip(); }
  c.fillStyle = g; c.fillRect(0,0,size,size);
  c.globalAlpha = 0.18; c.fillStyle = '#fff';
  for (let i = 0; i < 12; i++) { c.save(); c.translate(size/2, size*0.45); c.rotate(i*Math.PI/6); c.beginPath(); c.moveTo(0,0); c.lineTo(-size*0.06, -size); c.lineTo(size*0.06, -size); c.closePath(); c.fill(); c.restore(); }
  c.globalAlpha = 1;
  const inner = size * (1 - pad*2);
  drawChar(c, lookOf('klepka'), size*0.5, size*pad + inner*1.02, inner*0.72, { t: 0.6, aim: 0.25, noShadow: true });
  c.restore();
  return cv.toDataURL('image/png');
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page()
        await pg.goto((root/'dist'/'zaruba.html').as_uri())
        await pg.wait_for_timeout(800)
        for name, size, pad, rnd in [('icon-192',192,0.08,False),('icon-512',512,0.08,False),('icon-maskable-512',512,0.17,False),('apple-touch-icon',180,0.09,False),('favicon-64',64,0.04,True)]:
            url = await pg.evaluate(JS, [size, pad, rnd])
            (root/'pwa'/f'{name}.png').write_bytes(base64.b64decode(url.split(',')[1]))
        await b.close()
asyncio.run(main())

/* The menu comes down when the mouse goes to the top of the screen. On touch screens it comes down when you scroll up. */
{
const src = document.querySelector('#stage nav'), dlg = document.querySelector('#case'), root = document.documentElement, bar = src.cloneNode(true);
bar.id = 'topbar'; bar.removeAttribute('style'); bar.setAttribute('aria-label', 'Menu'); document.body.append(bar);
const real = [...src.querySelectorAll('a')]; let shown = false, timer = 0, lastY = scrollY, up = 0;
[...bar.querySelectorAll('a')].forEach((a, i) => a.onclick = e => { e.preventDefault(); if (dlg.open) { dlg.close(); root.style.overflow = ''; } set(false); real[i].click(); });
// the first menu is part of the picture: no second one while it can be seen
const covered = () => { if (dlg.open) return false; const r = src.getBoundingClientRect(); return r.top >= 0 && +getComputedStyle(src).opacity > .5; };
function set(v) {
  clearTimeout(timer); timer = 0; if (v && covered()) v = false; if (v === shown) return; shown = v;
  if (v) { const home = dlg.open ? dlg : document.body; if (bar.parentNode !== home) { home.append(bar); bar.getBoundingClientRect(); } bar.classList.toggle('incase', dlg.open); }
  bar.classList.toggle('show', v);
}
const later = () => { if (shown && !timer) timer = setTimeout(() => set(false), 350); };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (e.clientY < 84) set(true); else if (e.clientY > 130) later(); }, { passive: true });
root.addEventListener('pointerleave', later);
dlg.addEventListener('close', () => set(false));
const scrolled = (y, touch) => { const d = y - lastY; lastY = y; if (!touch) { if (shown && covered()) set(false); return; } up = d < 0 ? up - d : 0; if (up > 40) set(true); else if (d > 4) set(false); };
const touch = matchMedia('(hover:none)');
addEventListener('scroll', () => scrolled(scrollY, touch.matches), { passive: true });
}

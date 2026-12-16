// Build: render \( \) and \[ \] with KaTeX at build time, inline local <script src>, inline KaTeX CSS with woff2 fonts.
import fs from 'fs'; import path from 'path'; import katex from 'katex';
const [,, src, out] = process.argv;
const dir = path.dirname(src);
let html = fs.readFileSync(src, 'utf8');
html = html.replace(/<script src="([^":]+)"><\/script>/g, (m, f) => `<script>\n${fs.readFileSync(path.join(dir, f), 'utf8')}\n</script>`);
const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);
let n = 0; const errs = [];
const render = (tex, display) => { n++; tex = tex.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); try { return katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'ignore', output: 'htmlAndMathml' }); } catch (e) { errs.push(`${display ? '\\[' : '\\('}${tex} :: ${e.message}`); return `<span style="color:red">${tex}</span>`; } };
for (let i = 0; i < parts.length; i += 2) {
  parts[i] = parts[i].replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => render(t, true)).replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => render(t, false));
}
html = parts.join('');
const kdir = path.join(path.dirname(new URL(import.meta.url).pathname), 'node_modules', 'katex', 'dist');
let css = fs.readFileSync(path.join(kdir, 'katex.min.css'), 'utf8');
const keep = /^KaTeX_(AMS|Main|Math|Size[1-4])$/;
css = css.replace(/@font-face\{[^}]*\}/g, ff => {
  const fam = (ff.match(/font-family:(KaTeX_[A-Za-z0-9]+)/) || [])[1];
  if (!fam || !keep.test(fam)) return '';
  return ff.replace(/src:[^;}]*/, s => { const m = s.match(/url\((fonts\/[^)]+\.woff2)\)/); return `src:url(data:font/woff2;base64,${fs.readFileSync(path.join(kdir, m[1])).toString('base64')}) format("woff2")`; });
});
if (!html.includes('/*KATEX_CSS*/')) throw new Error('missing /*KATEX_CSS*/ placeholder');
html = html.replace('/*KATEX_CSS*/', () => css);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`math rendered: ${n}, errors: ${errs.length}, size: ${(html.length / 1024).toFixed(0)} KB`);
errs.forEach(e => console.error('  ' + e));
if (errs.length) process.exit(1);

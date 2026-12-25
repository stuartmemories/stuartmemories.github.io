// Putting the site on a phone or computer like an app. Browsers that can do it hand over a prompt; the rest get steps.
window.Install = (() => {
  let ask = null; const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), droid = /Android/.test(ua);
  const phone = ios || droid;
  const inside = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, dismissed = () => { try { return localStorage.getItem('stuart-noinstall') === '1' } catch (e) { return false } };
  const dismiss = () => { try { localStorage.setItem('stuart-noinstall', '1') } catch (e) {} };
  let changed = () => {};
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; changed() });
  addEventListener('appinstalled', () => { ask = null; dismiss(); changed(true) });
  const steps = l => `<ol class="steps">${l.map(s => `<li>${s}</li>`).join('')}</ol>`;
  const IOS = ['Open <b>stuartmemories.github.io</b> in Safari.', 'Tap the <b>Share</b> button, the square with an arrow pointing up. On newer iPhones it may be behind the three dots.', 'Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open the new icon and sign in once more. With an email link, do not tap the link in the email. Press and hold it, choose <b>Copy Link</b>, and paste it into the app.'];
  const DROID = ['Open <b>stuartmemories.github.io</b> in Chrome.', 'Tap the three dots at the top right.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.'];
  const PC = ['Open <b>stuartmemories.github.io</b> in Chrome or Edge.', 'Click the install icon at the right end of the address bar. If you do not see it, look for <b>Install</b> in the browser\'s menu.', 'On a Mac with Safari, choose <b>File</b>, then <b>Add to Dock</b>.'];
  function page(k) {
    if (inside()) { k.view.innerHTML = '<h1>You are all set</h1><p class="lede">You already opened Stuart Memories from its icon.</p><a class="btn go" href="#">Go to the home page</a>'; return }
    const how = [['iPhone or iPad', IOS, ios], ['Android phone or tablet', DROID, droid], ['Computer', PC, !ios && !droid]].sort((a, b) => b[2] - a[2]);
    k.view.innerHTML = `<h1>Put Stuart Memories on your screen</h1><p class="lede">You get an icon that opens the whole site: puzzles, games, messages and birthdays. It is optional, free and takes up very little space. The website keeps working in your browser either way.</p>${ask ? '<p><button class="btn go" id="inst">Install Stuart Memories</button></p>' : ''}${how.map(([t, l, on], i) => i ? `<details class="how2"><summary>${t}</summary>${steps(l)}</details>` : ask ? '' : `<h2>On this ${ios ? 'iPhone or iPad' : droid ? 'phone or tablet' : 'computer'}</h2>${steps(l)}`).join('')}`;
    if (k.$('inst')) k.$('inst').onclick = async () => { const p = ask; if (!p) return; ask = null; p.prompt(); const r = await p.userChoice.catch(() => ({})); if (r.outcome !== 'accepted') { k.toast('No problem. It is under More whenever you want it.'); k.$('inst') && k.$('inst').remove() } };
  }
  const note = () => inside() || dismissed() ? '' : `<section class="note" id="inote"><p><b>Want this on your ${phone ? 'home screen' : 'computer'}?</b> Add an icon and open it with one tap.</p><div class="seg"><a class="btn" href="#install">Show me how</a><button class="btn quiet" id="inot">Not now</button></div></section>`;
  const wire = k => { if (k.$('inot')) k.$('inot').onclick = () => { dismiss(); k.$('inote').remove() } };
  return { label: phone ? 'Add to home screen' : 'Install on this computer', page, note, wire, inside, onchange(f) { changed = f } };
})();

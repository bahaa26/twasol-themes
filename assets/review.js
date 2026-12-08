const choices = [...document.querySelectorAll('[name="design"]')];
const selection = document.querySelector('.selection');
const summary = selection.querySelector('.summary');
const output = selection.querySelector('output');
const storageKey = 'twasol-designs/preference';
function update(choice) {
  selection.hidden = false;
  summary.textContent = 'التصميم المفضّل على جهازك: ' + choice.value;
  output.textContent = '';
  try { localStorage.setItem(storageKey, choice.value); } catch {}
}
choices.forEach(choice => choice.addEventListener('change', () => update(choice)));
try {
  const saved = choices.find(choice => choice.value === localStorage.getItem(storageKey));
  if (saved) { saved.checked = true; update(saved); }
} catch {}
selection.querySelector('button').addEventListener('click', async () => {
  const choice = choices.find(choice => choice.checked);
  if (!choice) return;
  const url = new URL(choice.dataset.path, location.href);
  const message = 'اختياري لموقع تواصل هو ' + choice.value + (url.protocol.startsWith('http') ? '\n' + url.href : '');
  try {
    await navigator.clipboard.writeText(message);
    output.textContent = 'تم النسخ. تقدر تبعت الاختيار للفريق.';
  } catch {
    output.textContent = message;
    const range = document.createRange();
    range.selectNodeContents(output);
    const textSelection = window.getSelection();
    textSelection.removeAllRanges();
    textSelection.addRange(range);
    if (document.execCommand('copy')) {
      textSelection.removeAllRanges();
      output.textContent = 'تم النسخ. تقدر تبعت الاختيار للفريق.';
    }
  }
});

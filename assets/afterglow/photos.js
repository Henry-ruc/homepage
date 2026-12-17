(() => {
  const picker = document.querySelector('.album-picker');
  if (!picker) return;
  const sections = document.querySelectorAll('.album-set');
  const buttons = picker.querySelectorAll('button');
  picker.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const key = button.dataset.collection;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
      sections.forEach(section => { section.hidden = key !== 'all' && section.id !== key; });
    });
  }
})();

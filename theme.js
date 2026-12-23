// White is the default for everyone. A reader who picks dark keeps it on
// their next visit; the choice stays in their own browser.
(function () {
  var root = document.documentElement;
  try { if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark'; } catch (e) {}

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('theme');
    function label() { button.textContent = root.dataset.theme === 'dark' ? 'White background' : 'Dark background'; }
    button.addEventListener('click', function () {
      if (root.dataset.theme === 'dark') delete root.dataset.theme;
      else root.dataset.theme = 'dark';
      try { localStorage.setItem('theme', root.dataset.theme || 'light'); } catch (e) {}
      label();
    });
    label();
    button.hidden = false;
  });
})();

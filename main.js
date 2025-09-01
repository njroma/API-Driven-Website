document.addEventListener('DOMContentLoaded', function() {
  const btn = document.querySelector('.StartBtn');
  if (!btn) return;
  btn.addEventListener('click', function() {
    window.location.href = 'app.html';
  });
});

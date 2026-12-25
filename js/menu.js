// menu.js - opens and closes the menu on phones.
var toggle = document.querySelector('.nav-toggle');
var menu = document.querySelector('#site-menu');

toggle.addEventListener('click', function () {
  var open = toggle.getAttribute('aria-expanded') === true;
  toggle.setAttribute('aria-expanded', String(!open));
  menu.classList.toggle('is-open', !open);
});

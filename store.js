const chat = document.querySelector('[data-chat-launcher]');
const menu = document.querySelector('#menu');
const categories = document.querySelector('#categories');
function toggleMenu(open) {
  categories.classList.toggle('visible', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(!categories.classList.contains('visible')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (categories.classList.contains('visible')) {
    toggleMenu(false);
    menu.focus();
  } else if (chat.open && !searchBox.open) {
    chat.open = false;
    chat.querySelector('summary').focus();
  }
});

const slides = document.querySelector('.slides');
const banners = [...slides.querySelectorAll('a')];
const dots = [...document.querySelectorAll('.dots [aria-current]')];
const pause = document.querySelector('.pause');
let active = 0;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer;
function schedule() {
  clearTimeout(timer);
  pause.classList.toggle('paused', paused);
  pause.setAttribute('aria-label', paused ? '播放輪播' : '暫停輪播');
  if (paused || document.hidden || chat.open || searchBox.open || slides.contains(document.activeElement)) return;
  timer = setTimeout(() => showSlide(active + 1), 6500);
}
function showSlide(index) {
  active = (index + banners.length) % banners.length;
  banners.forEach((banner, i) => {
    banner.hidden = i !== active;
    dots[i].setAttribute('aria-current', String(i === active));
  });
  schedule();
}
dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));
slides.querySelector('.previous').addEventListener('click', () => showSlide(active - 1));
slides.querySelector('.next').addEventListener('click', () => showSlide(active + 1));
pause.addEventListener('click', () => { paused = !paused; schedule(); });
slides.addEventListener('focusin', schedule);
slides.addEventListener('focusout', () => queueMicrotask(schedule));
document.addEventListener('visibilitychange', schedule);
chat.addEventListener('toggle', schedule);
let touch;
slides.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
  clearTimeout(timer);
}, {passive:true});
slides.addEventListener('touchcancel', schedule);
slides.addEventListener('touchend', event => {
  if (!touch) return schedule();
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.clientX;
  const dy = end.clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(38, Math.abs(dy))) showSlide(active + (dx > 0 ? -1 : 1));
  else schedule();
  touch = null;
}, {passive:true});

const searchBox = document.querySelector('dialog');
const keyword = document.querySelector('#keyword');
const results = document.querySelector('#results');
const products = [...document.querySelectorAll('.product')];
function filterProducts() {
  const query = keyword.value.trim().toLowerCase();
  results.replaceChildren();
  for (const product of products) {
    const name = product.querySelector('.name').textContent;
    const category = product.closest('section').querySelector('h2').textContent;
    if (!(category + name).toLowerCase().includes(query)) continue;
    const link = product.cloneNode(false);
    link.removeAttribute('class');
    link.append(product.querySelector('img').cloneNode(), name);
    results.append(link);
  }
  if (!results.childElementCount) results.textContent = '展示商品中找不到相符的品項，您可以直接詢問右下角的送禮顧問。';
  results.scrollTop = 0;
}
document.querySelector('#search').addEventListener('click', () => {
  filterProducts();
  searchBox.showModal();
  keyword.focus();
  schedule();
});
searchBox.addEventListener('close', schedule);
keyword.addEventListener('input', filterProducts);
schedule();

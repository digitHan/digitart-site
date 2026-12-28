/* 버튼 클릭 기록(GA4). a[data-ga] 를 누르면 이벤트 이름과 자료, 자리, 책을 보낸다. 개인정보는 보내지 않는다 */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-ga]');
  if (!a || typeof gtag !== 'function') return;
  gtag('event', a.dataset.ga, {
    material: a.dataset.material || '',
    spot: a.dataset.spot || '',
    book: a.dataset.book || ''
  });
});

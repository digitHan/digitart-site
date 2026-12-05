/* 상단 메뉴 v2: 모바일 전체 화면 메뉴 */
(function(){
  var nav=document.querySelector('nav'),menu=nav&&nav.querySelector('.menu');if(!menu)return;
  var D={'영상':'건축 이야기를 풀어 주는 유튜브','강의':'라이노, 그래스호퍼, AI 강의','내일짓기':'AI 활용 진단부터 제작, 운영까지','전자책':'설계 백과사전과 AI 시각화 책','공간':'3D 스캔과 VR 투어','고객':'함께한 기업과 기관','인터뷰':'건축인 인터뷰 신청','건축 노트':'건축, 설계 도구, AI 이야기를 글로','소개':'디지트는 누구인지, 강의와 책'};
  var cta=nav.querySelector('.ad'),wrap=document.createElement('div');wrap.className='mnav';wrap.id='mnav';wrap.setAttribute('aria-label','전체 메뉴');
  var h='<ol>';[].forEach.call(menu.querySelectorAll('a'),function(a,i){var t=a.textContent.trim();h+='<li style="transition-delay:'+(60+i*40)+'ms"><a href="'+a.getAttribute('href')+'"'+(a.classList.contains('on')?' class="on"':'')+'><em>0'+(i+1)+'</em><div><b>'+t+'</b><span>'+(D[t]||'')+'</span></div></a></li>'});
  h+='</ol><a class="mcta" href="'+(cta?cta.getAttribute('href'):'contact.html')+'">문의하기 →</a><div class="msns"><a href="https://www.youtube.com/@digit1212" target="_blank" rel="noopener">유튜브</a><a href="https://www.instagram.com/digit.tv" target="_blank" rel="noopener">인스타그램</a><a href="https://cafe.naver.com/digitarchi" target="_blank" rel="noopener">네이버 카페</a><a href="https://blog.naver.com/s_pacer" target="_blank" rel="noopener">디지트 블로그</a></div>';
  wrap.innerHTML=h;document.body.appendChild(wrap);
  var btn=nav.querySelector('.mb');if(!btn)return;
  function set(o){document.body.classList.toggle('mopen',o);btn.setAttribute('aria-expanded',String(o));btn.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')}
  btn.addEventListener('click',function(){set(!document.body.classList.contains('mopen'))});
  wrap.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  matchMedia('(min-width:961px)').addEventListener('change',function(m){if(m.matches)set(false)});
})();

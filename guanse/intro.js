// Paint the opening work while the rest of the HTML is still in transit.
// A returning visitor may have a different daily work.
try{
  if(!localStorage.getItem('guan-se-v1')){
    document.querySelector('#brand').textContent='观色';
    document.querySelector('main').innerHTML=
      '<div class="hero" aria-busy="true"><div class="bigpic"><img fetchpriority="high" alt="凯风快晴" src="'+homeMedia.hero+'"></div>'+
      '<div class="intro"><div class="eyebrow">今日一练 · 先观察</div><h1>富士山的冷与暖</h1>'+
      '<div class="caption">葛饰北斋《凯风快晴》</div><p role="status">天空、山体和树林，哪两处颜色最亲近？</p></div></div>';
  }
}catch{}

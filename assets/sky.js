// Full-page static star field. Seeded RNG: same sky on every load. No animation.
(function(){
  function rng(s){return function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
  function field(w,h,n,seed){
    var r=rng(seed),out=[];
    function g(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.2831853*r())}
    for(var i=0;i<n;i++){
      var x,y,s,a;
      if(r()<0.4){var t=r();x=w*t;y=h*(0.85-0.7*t)+g()*h*0.07;s=0.3+0.4*r();a=0.25+0.35*r();}
      else{x=r()*w;y=r()*h;var u=r();s=0.35+1.5*Math.pow(u,5);a=0.45+0.55*Math.min(1,s/1.4);}
      if(x<0||x>w||y<0||y>h)continue;
      var c=r();
      out.push([x,y,s,a,c<0.15?'188,212,255':c<0.3?'255,217,176':'255,255,255']);
    }
    return out;
  }
  var cv=document.getElementById('sky');
  function paint(){
    var w=window.innerWidth,h=window.innerHeight,d=Math.min(window.devicePixelRatio||1,2);
    cv.width=w*d;cv.height=h*d;
    var x=cv.getContext('2d');x.scale(d,d);
    field(w,h,Math.round(w*h/650),7).forEach(function(p){
      x.fillStyle='rgba('+p[4]+','+p[3]+')';x.beginPath();x.arc(p[0],p[1],p[2],0,6.2832);x.fill();
    });
  }
  paint();
  var last=window.innerWidth;
  window.addEventListener('resize',function(){if(window.innerWidth!==last){last=window.innerWidth;paint();}});
})();

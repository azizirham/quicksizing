// Menu, tabs and motion. No calculation lives here.
{
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)'),EASE='cubic-bezier(.16,1,.3,1)';
// slide a selection mark from the last choice to the new one. The mark is a pseudo-element of the choice (look.css)
const slide=(from,to,mark)=>{if(calm.matches||!from||!to||from==to)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!b.width)return;
 to.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scaleX(${a.width/b.width})`},{transform:'none'}],{duration:240,easing:EASE,pseudoElement:mark})};
// bring in what was just opened: a quick fade, with a 6 px rise for results. Nothing moves while the page first loads
const arrive=main=>{const a={duration:200,easing:EASE},rise=calm.matches?'none':'translateY(6px)';for(const e of main.querySelectorAll('.out,section'))e.animate([{opacity:0,transform:rise},{opacity:1,transform:'none'}],a)};
const fade=main=>{for(const e of main.querySelectorAll('.in>*'))e.animate([{opacity:.45},{opacity:1}],{duration:160,easing:'ease-out'})};

const nav=document.querySelector('nav'),menu=document.getElementById('menu');
const open=on=>{nav.toggleAttribute('data-open',on);menu.setAttribute('aria-expanded',on)};
menu.addEventListener('click',()=>open(!nav.hasAttribute('data-open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))open(false)});
nav.addEventListener('keydown',e=>{if(e.key=='Escape'&&nav.hasAttribute('data-open')){open(false);menu.focus()}});
// index.html marks the open page with aria-current before this runs
// it says so with a navmove event, also when scrolling brings another part of the page to the screen
let page=nav.querySelector('[aria-current]'),shown=document.querySelector('main:not([hidden])');
addEventListener('navmove',()=>{const now=nav.querySelector('[aria-current]');if(now==page)return;slide(page,now,'::before');page=now;now?.scrollIntoViewIfNeeded?.(false)});
addEventListener('hashchange',()=>{const m=document.querySelector('main:not([hidden])');if(m!=shown){arrive(m);fade(m)}shown=m});

// after a run, light up the key figures that changed, then let them settle
const figures=m=>new Map([...m.querySelectorAll('.k dt')].map(e=>[e.parentElement.closest('dl').id+e.textContent,e.nextElementSibling?.textContent]));
const mark=(m,old)=>{if(old.size)for(const e of m.querySelectorAll('.k dt')){const d=e.nextElementSibling;if(d&&old.get(e.parentElement.closest('dl').id+e.textContent)!=d.textContent)d.animate([{backgroundColor:'var(--flash)',boxShadow:'0 0 0 4px var(--flash)'},{backgroundColor:'transparent',boxShadow:'0 0 0 4px transparent'}],{duration:900,easing:'ease-out'})}};
// on a phone, scroll down to the results so it is clear where they are. Opening a page still jumps straight to its top
const glide=()=>{if(calm.matches)return;root.style.scrollBehavior='smooth';setTimeout(()=>root.style.scrollBehavior='',100)};
// A section says which tab it is on with data-tab in index.html. look.css hides the rest. A section without data-tab shows on every tab.
const TABS=[['results','Results'],['working','Working'],['report','Report'],['sources','Sources']];
for(const main of document.querySelectorAll('main')){
 const has=TABS.filter(([k])=>k=='results'||main.querySelector(`[data-tab~=${k}]`));
 if(has.length<2)continue;
 const bar=document.createElement('div');bar.className='tabs';bar.setAttribute('role','group');bar.setAttribute('aria-label','Show');
 bar.innerHTML=has.map(([k,t])=>`<button type="button" data-k="${k}">${t}</button>`).join('')+'<span class="again">Inputs changed. Run again.</span>';
 const show=k=>{const was=bar.querySelector('[aria-pressed=true]');main.dataset.show=k;if(was&&was.dataset.k!=k)arrive(main);for(const b of bar.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.k==k);slide(was,bar.querySelector('[aria-pressed=true]'),'::after')};
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const at=nav.querySelector('.sub [aria-current]'),stuck=bar.getBoundingClientRect().top<=parseFloat(getComputedStyle(bar).top)+1;show(b.dataset.k);
  // read the new tab from its top, not from where the last one was scrolled to. In the condenser or the reboiler of the column: from the top of that part
  if(at)at.click();else if(stuck){const p=main.querySelector('.in'),wide=getComputedStyle(main).display=='grid';scrollTo(0,wide?0:p.getBoundingClientRect().bottom+scrollY-parseFloat(getComputedStyle(bar).top))}});
 main.querySelector('.out').before(bar);
 // a new run always shows its results
 main.querySelector('form')?.addEventListener('submit',()=>{const old=figures(main);show('results');glide();requestAnimationFrame(()=>mark(main,old))},true);
 show('results');
 // pages that calculate while you type have no Run button, so a phone gets a button that goes to the results
 const form=main.querySelector('form');
 if(form&&!form.querySelector('.run')){const d=document.createElement('div');d.className='run jump';d.innerHTML='<button type="button">See results</button>';form.append(d);d.firstChild.addEventListener('click',()=>{show('results');glide();bar.scrollIntoView()})}
}
}

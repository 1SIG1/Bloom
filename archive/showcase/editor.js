(() => {
  'use strict';
  const showcase = document.querySelector('#showcase');
  const gsap = window.gsap;
  if (!showcase || !gsap) return;
  const rows = [...showcase.querySelectorAll('.show-row')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 800px)');
  const scenes = new Map();
  const tracks = new Map();
  let pendingFrame = 0;
  const features = [
    '양손 추적 · 3D 광선검 · 마우스 모드',
    '모음 입력 · 장애물 미션 · 체크포인트',
    '시장 지표 · 경제 지도 · 맞춤 위젯',
  ];
  const selection = '<span class="show-selection" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const position = (board, node, x = 0, y = 0) => {
    const base = board.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return {x: box.left - base.left + box.width*x, y: box.top - base.top + box.height*y};
  };

  function resetScenes() {
    scenes.forEach(({row, editor, timeline, original}) => {
      const focused = editor.contains(document.activeElement);
      timeline.kill();
      row.classList.remove('show-building');
      editor.remove();
      if (focused) original.focus({preventScroll:true});
    });
    scenes.clear();
  }

  function start(row) {
    const copy = row.querySelector('.show-copy');
    const source = row.querySelector('.show-frame img');
    if (!copy || !source) return;
    const index = rows.indexOf(row);
    const titleText = copy.querySelector('h3').textContent.trim();
    const descriptionText = copy.querySelector('p').textContent.trim();
    const editor = document.createElement('div');
    editor.className = 'show-editor';
    editor.innerHTML = `<div class="show-editor-top"><span class="mono show-editor-status"></span></div>
      <div class="show-editor-board">
        <h3 class="show-layer show-title-layer"><span></span>${selection}</h3>
        <div class="show-layer show-text-layer"><span></span>${selection}</div>
        <div class="show-layer show-feature-layer"></div>
        <div class="show-layer show-image-layer">${selection}</div>
        <div class="show-layer show-button-layer" inert><div class="show-editor-actions"></div>${selection}</div>
        <div class="show-editor-pointer" aria-hidden="true"><svg viewBox="0 0 23 25"><path d="M2 2v19l5.2-4.5 3.7 6.5 3.2-1.8-3.7-6.5 7-.5Z" fill="currentColor" stroke="white" stroke-width="1.2"/></svg></div>
      </div>`;
    const photo = source.cloneNode();
    photo.removeAttribute('id');
    photo.loading = 'eager';
    editor.querySelector('.show-image-layer').prepend(photo);
    row.append(editor);
    const board = editor.querySelector('.show-editor-board');
    const status = editor.querySelector('.show-editor-status');
    const title = board.querySelector('.show-title-layer');
    const description = board.querySelector('.show-text-layer');
    const feature = board.querySelector('.show-feature-layer');
    const image = board.querySelector('.show-image-layer');
    const button = board.querySelector('.show-button-layer');
    const original = copy.querySelector('.show-actions [data-open]');
    const actions = button.querySelector('.show-editor-actions');
    const play = copy.querySelector('.show-actions a');
    if (play) actions.append(play.cloneNode(true));
    const detail = original.cloneNode(true);
    detail.removeAttribute('data-open');
    detail.setAttribute('data-editor-open','');
    actions.append(detail);
    const pointer = board.querySelector('.show-editor-pointer');
    const handle = title.querySelector('i:last-child');
    const select = layer => layer.querySelector('.show-selection');
    const compact = mobile.matches;
    const step = name => { status.textContent = `0${index+1} / DESIGN CANVAS · ${name}`; };
    const timeline = gsap.timeline({paused:true, defaults:{ease:'power2.inOut'}});
    const scene = {row, editor, timeline, step, button, original, value:-1};
    scenes.set(row,scene);
    row.classList.add('show-building');
    feature.textContent = features[index];
    const cue = label => timeline.addLabel(label);
    cue('스크롤하여 편집');
    const move = (node,x,y,d=.34) => {
      timeline.to(pointer,{
        x:()=>position(board,node,x,y).x,
        y:()=>position(board,node,x,y).y,
        duration:d
      });
    };
    const click = () => timeline.to(pointer,{scale:.74,duration:.07}).to(pointer,{scale:1,duration:.1});
    const type = (node,value,d) => {
      const chars = Array.from(value);
      const state = {count:0};
      timeline.to(state,{count:chars.length,duration:d,ease:'none',onUpdate:() => {
        node.textContent = chars.slice(0,Math.floor(state.count)).join('');
      }});
    };
    function drag(layer, props, duration, label) {
      cue(label);
      timeline.to(layer,{...props,duration,onUpdate:() => {
        const anchor = props.scale ? position(board,handle,.5,.5) : position(board,layer,.12,.4);
        gsap.set(pointer,anchor);
      }});
    }

    if (compact) {
      title.firstElementChild.textContent = titleText;
      description.firstElementChild.textContent = descriptionText;
      feature.textContent = features[index];
      cue('제목 만들기');
      timeline.fromTo(pointer,{x:6,y:4,opacity:0},{x:()=>position(board,title).x,y:()=>position(board,title).y,opacity:1,duration:.2});
      timeline.to(title,{opacity:1,duration:.2});
      move(description,0,0,.18);
      timeline.to([description,feature],{opacity:1,duration:.25,stagger:.08});
      move(image,.12,.4,.19);
      timeline.to(image,{opacity:1,y:0,duration:.25},'<');
      timeline.to(button,{opacity:1,duration:.2});
    } else {
      const width = board.clientWidth;
      gsap.set(title,{scale:.62,x:width*.16,y:15,transformOrigin:'top left'});
      gsap.set(image,{x:width*.10,y:22,scale:.90,transformOrigin:'top left'});
      timeline.set(pointer,{x:12,y:9});
      timeline.to(pointer,{opacity:1,duration:.18});
      move(title,0,0);
      click();
      cue('프로젝트 제목 입력');
      timeline.set(title,{opacity:1});
      timeline.set(select(title),{opacity:1});
      type(title.firstElementChild,titleText,.65);
      move(handle,.5,.5,.27);
      drag(title,{scale:1},.48,'모서리를 잡아 제목 확대');
      move(title,.12,.4,.23);
      drag(title,{x:0,y:0},.47,'제목 위치 조정');
      timeline.to(select(title),{opacity:0,duration:.13});
      move(description,0,0,.25);
      click();
      cue('설명과 주요 기능 추가');
      timeline.set(description,{opacity:1});
      timeline.set(select(description),{opacity:1});
      type(description.firstElementChild,descriptionText,1.05);
      timeline.to(select(description),{opacity:0,duration:.12});
      move(feature,0,0,.23);
      click();
      timeline.to(feature,{opacity:1,duration:.2});
      cue('미리보기 배치');
      timeline.to(image,{opacity:1,duration:.22});
      move(image,.12,.4,.32);
      click();
      timeline.set(select(image),{opacity:1});
      drag(image,{x:0,y:0},.55,'이미지 드래그');
      timeline.to(image,{scale:1,duration:.24});
      timeline.to(select(image),{opacity:0,duration:.13});
      move(button,0,0,.26);
      click();
      cue('View Project 버튼 만들기');
      timeline.set(select(button),{opacity:1});
      timeline.to(button,{opacity:1,duration:.22});
      timeline.to(select(button),{opacity:0,duration:.16});
    }
    cue('배치 완료');
    timeline.to(pointer,{opacity:0,duration:.18});
    return scene;
  }

  function progress(row) {
    const track = tracks.get(row);
    const distance = track.offsetHeight - row.offsetHeight;
    if (distance <= 0) return -1;
    const top = track.getBoundingClientRect().top;
    const pin = parseFloat(getComputedStyle(row).top) || 124;
    return (pin + 1 - top) / distance;
  }

  function update() {
    pendingFrame = 0;
    if (reduce.matches) return;
    for (const row of rows) {
      const value = progress(row);
      let scene = scenes.get(row);
      scene ||= start(row);
      if (!scene) continue;
      const next = Math.max(0,Math.min(1,value));
      if (scene.value === next) continue;
      scene.value = next;
      const {timeline, step, button} = scene;
      timeline.progress(next);
      const time = timeline.time();
      const label = Object.entries(timeline.labels).filter(([, at]) => at <= time).at(-1)?.[0];
      if (label) step(label);
      button.inert = next < 1 && Number(gsap.getProperty(button,'opacity')) < .98;
    }
  }

  const queue = () => { if (!pendingFrame) pendingFrame = requestAnimationFrame(update); };
  rows.forEach((row,index) => {
    const track = document.createElement('div');
    track.className = 'show-scroll-track';
    if (index === 1) track.dataset.reverse = '';
    row.before(track);
    track.append(row);
    tracks.set(row, track);
    const action = row.querySelector('.show-actions [data-open]');
    if (action) {
      action.setAttribute('aria-label', row.querySelector('h3').textContent + ' 프로젝트 보기');
      action.textContent = 'View Project ↗';
    }
  });

  // Route the canvas button through the original project's detail handler.
  window.addEventListener('click',event => {
    const button = event.target.closest?.('[data-editor-open]');
    const scene = button && scenes.get(button.closest('.show-row'));
    if (!scene || scene.button.inert) return;
    event.preventDefault();
    event.stopPropagation();
    scene.original.click();
  },true);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',() => { resetScenes(); queue(); });
  reduce.addEventListener('change',() => { resetScenes(); queue(); });
  update();
})();

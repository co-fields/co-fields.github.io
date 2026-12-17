(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const rooms = {
    lounge: ['Replica', 'room0', 'CoFields separates the two round seats beside the coffee table, even though they look alike.'],
    meeting: ['ScanNet++', '8b5caf3398', 'The chairs around the meeting table receive different colors because they are separate instances.'],
    desk: ['ScanNet++', 'a24f64f7fb', 'The colored regions show how CoFields groups the furniture along the back wall.'],
    bedroom: ['Replica', 'room1', 'The bed and the adjacent floor form separate regions.'],
    flat: ['ScanNet++', '09c1414f1b', 'CoFields splits a long wall into several instances where its parts rarely appear together in the same mask.']
  };
  const stage = one('#scene');
  const media = matchMedia('(max-width: 720px)');
  const range = one('.wipe input');
  const labels = {mesh:'Textured mesh',gt:'Ground truth',instances:'CoFields prediction'};
  let room = 'lounge', base = 'mesh', revision = 0, userLayout = false;
  function press(group,value) {
    all('[data-'+group+']').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset[group]===value)));
  }
  function action(group,callback) {
    const buttons=all('[data-'+group+']');
    buttons.forEach((btn,i)=>{
      btn.addEventListener('click',()=>callback(btn.dataset[group]));
      btn.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
        event.preventDefault();
        const next=buttons[(i+(event.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length];
        next.focus();
        next.click();
      });
    });
  }
  function split(){
    one('.wipe').style.setProperty('--divider',range.value+'%');
    range.setAttribute('aria-label','Compare '+labels[base].toLowerCase()+' with CoFields for '+rooms[room][0]+' '+rooms[room][1]);
    range.setAttribute('aria-valuetext',range.value+'% '+labels[base]+', '+(100-range.value)+'% CoFields');
  }
  function layout(kind){
    stage.dataset.layout=kind;
    press('view',kind);
  }
  function changeBase(key){
    base=key;
    const image=one('#base-image');
    image.dataset.layer=key;
    image.src='images/'+room+'-'+key+'.webp';
    image.alt=labels[key]+' for '+rooms[room][0]+' '+rooms[room][1];
    press('base',key);
    range.value=50;
    split();
  }
  async function load(key){
    const token=++revision;
    stage.setAttribute('aria-busy','true');
    try {
      // Swap all panels together to avoid mismatched views on a slow connection.
      await Promise.all(Object.keys(labels).map(async layer=>{
        const img=new Image();
        img.src='images/'+key+'-'+layer+'.webp';
        await img.decode();
      }));
      if(token!==revision)return;
      room=key;
      const [name,id,description]=rooms[room];
      one('#scene-name strong').textContent=name;
      one('#scene-name span').textContent=id;
      one('#observation').textContent=description;
      all('[data-layer]').forEach(img=>{
        const layer=img.dataset.layer;
        img.src='images/'+room+'-'+layer+'.webp';
        img.alt=labels[layer]+' for '+name+' '+id;
      });
      press('room',key);
      split();
    }catch{
      if(token===revision)one('#observation').textContent='This scene could not load. Select the thumbnail to retry.';
    }finally{
      if(token===revision)stage.removeAttribute('aria-busy');
    }
  }
  layout(media.matches?'slide':'row');
  media.addEventListener('change',e=>{if(!userLayout)layout(e.matches?'slide':'row')});
  action('view',key=>{userLayout=true;layout(key)});
  action('room',load);
  action('base',changeBase);
  range.addEventListener('input',split);
  split();
  const queries={
    desk:['Table query highlights the tabletop. Monitor query highlights the screen in both views.','ScanNet++ · b20a261fdf. The monitor touches the table, but each query highlights a different object.'],
    table:['Chair query highlights one chair among several. Table query highlights the adjacent tabletop.','Replica · office3. The first query picks out one of several chairs. The second highlights the tabletop.']
  };
  action('query',key=>{
    const src='images/query-'+key+'.webp';
    one('#heatmap').src=src;
    one('#heatmap').alt=queries[key][0];
    one('#heatmap').parentElement.setAttribute('aria-label','Enlarge the '+one('[data-query="'+key+'"]').textContent.toLowerCase()+' queries');
    one('#query-note').textContent=queries[key][1];
    press('query',key);
  });
})();

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const modal = $('.rl-lightbox');
  for (const b of document.querySelectorAll('.rl-zoom')) b.addEventListener('click', () => {
    const img = b.querySelector('img').cloneNode();
    img.removeAttribute('id');
    img.loading = 'eager';
    $('#full-image').href = img.src;
    $('#rl-dialog-label').textContent = b.getAttribute('aria-label').replace(/^Enlarge (the )?/, '').replace(/^./, s=>s.toUpperCase());
    $('#rl-large').replaceChildren(img);
    if (typeof modal.showModal !== 'function') {
      window.open(img.src, '_blank', 'noopener');
      return;
    }
    modal.showModal();
  });
  modal.addEventListener('click',e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close',() => $('#rl-large').replaceChildren());
})();

(() => {
  var copy = document.getElementById("copy-bibtex");
  var citation = document.getElementById("citation");
  var copyStatus = document.getElementById("copy-status");
  var resetCopyIcon;
  if (copy && citation && copyStatus) copy.addEventListener("click", function () {
    clearTimeout(resetCopyIcon);
    copy.classList.remove("is-copied");
    copyStatus.textContent = "";
    function selectCitation() {
      var range = document.createRange();
      range.selectNodeContents(citation);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.classList.remove("visually-hidden");
      copyStatus.textContent = "Citation selected. Use your device’s Copy command.";
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { selectCitation(); return; }
    navigator.clipboard.writeText(citation.textContent).then(function () {
      copy.classList.add("is-copied");
      copyStatus.classList.add("visually-hidden");
      copyStatus.textContent = "BibTeX copied.";
      resetCopyIcon = setTimeout(function () { copy.classList.remove("is-copied"); }, 1800);
    }).catch(selectCitation);
  });
})();

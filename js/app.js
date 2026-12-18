/* Ethan & Olivia — demo invitation logic.
   Firebase RSVP, wishes wall, admin PIN mode, photo slots, music, PDF and gallery. */

  (function(){
    var field=document.getElementById('landingPetals');
    if(!field)return;
    var tones=['t-light','t-mid','t-deep'];
    var cfg=[
      {left:'2%',  dur:'17s', delay:'0s',   w:'15px', sway:'4.5s'},
      {left:'10%', dur:'21s', delay:'-3s',  w:'12px', sway:'5.5s'},
      {left:'20%', dur:'25s', delay:'-7s',  w:'18px', sway:'6s',   op:'.5'},
      {left:'32%', dur:'19s', delay:'-12s', w:'13px', sway:'4s'},
      {left:'45%', dur:'23s', delay:'-2s',  w:'16px', sway:'5s',   op:'.55'},
      {left:'58%', dur:'27s', delay:'-15s', w:'11px', sway:'6.5s'},
      {left:'68%', dur:'20s', delay:'-9s',  w:'15px', sway:'4.8s', op:'.6'},
      {left:'78%', dur:'22s', delay:'-5s',  w:'19px', sway:'5.2s'},
      {left:'88%', dur:'18s', delay:'-18s', w:'12px', sway:'6s',   op:'.5'},
      {left:'95%', dur:'24s', delay:'-11s', w:'15px', sway:'4.6s'},
      {left:'15%', dur:'29s', delay:'-20s', w:'10px', sway:'7s',   op:'.45'},
      {left:'50%', dur:'16s', delay:'-6s',  w:'14px', sway:'4.2s'},
      {left:'72%', dur:'26s', delay:'-14s', w:'17px', sway:'5.8s', op:'.58'},
      {left:'38%', dur:'21s', delay:'-8s',  w:'12px', sway:'5s'}
    ];
    cfg.forEach(function(c,i){
      var p=document.createElement('div');
      p.className='petal '+tones[i%3];
      p.style.left=c.left;
      p.style.setProperty('--dur',c.dur);
      p.style.setProperty('--delay',c.delay);
      p.style.setProperty('--sway',c.sway);
      p.style.setProperty('--w',c.w);
      if(c.op) p.style.opacity=c.op;
      field.appendChild(p);
    });
  })();


// ── COUNTDOWN ──
(function(){
  const target = new Date('2027-02-14T11:00:00');   // Wedding ceremony
  let flipped = false;
  function tick(){
    const now = new Date();
    const diff = target - now;
    const past = diff <= 0;
    const abs = Math.abs(diff);
    const d = Math.floor(abs/86400000);
    const h = Math.floor((abs%86400000)/3600000);
    const m = Math.floor((abs%3600000)/60000);
    const s = Math.floor((abs%60000)/1000);
    document.getElementById('cd-days').textContent = String(d).padStart(2,'0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2,'0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2,'0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2,'0');
    if(past && !flipped){
      flipped = true;
      const head = document.getElementById('cdHeading');
      if(head) head.textContent = '— TOGETHER FOR —';
    }
  }
  tick();
  setInterval(tick, 1000);
})();

// ── CLOUDFLARE + FIREBASE IMAGE SYSTEM ──────────────────────────────────
  const WORKER_URL   = 'https://digiwed-media-broker.murshid161.workers.dev';
  const COUPLE_FOLDER = 'digiwed-invitations/demo-ethan-olivia';
  // Demo: every Firebase path lives under 'demo-ethan-olivia/' so no other couple's
  // photos, texts, RSVPs or wishes are read or written.
  const IMG_PATH = 'demo-ethan-olivia/media';
  let editMode = false;
  const TEXT_PATH = 'demo-ethan-olivia/texts';

  // CSS for editable text in admin mode
  const editStyle = document.createElement('style');
  editStyle.textContent = `
    .edit-mode [data-text-key]{
      outline:1.5px dashed rgba(176,138,91,.5);
      border-radius:4px;
      cursor:text;
      min-width:24px;
      display:inline-block;
      padding:0 2px;
      position:relative;
    }
    .edit-mode [data-text-key]:hover{
      outline-color:var(--gold);
      background:rgba(176,138,91,.06);
    }
    .edit-mode [data-text-key]::after{
      content:'✎';
      position:absolute;
      top:-10px;right:-8px;
      font-size:9px;
      color:var(--gold);
      opacity:.7;
      pointer-events:none;
    }
  `;
  document.head.appendChild(editStyle);

  // Load saved texts from Firebase and apply
  function loadTextData(){
    if(!db) return;
    db.ref(TEXT_PATH).on('value', snap => {
      if(!snap.exists()) return;
      snap.forEach(child => {
        const el = document.querySelector('[data-text-key="'+child.key+'"]');
        if(el) el.textContent = child.val();
      });
    });
  }

  // Save a text value to Firebase
  function saveText(key, value){
    if(!db) return;
    db.ref(TEXT_PATH + '/' + key).set(value);
  }

  // Tap handler for editable text
  function handleTextTap(e){
    if(!editMode) return;
    const el = e.target.closest('[data-text-key]');
    if(!el) return;
    e.stopPropagation();
    const key = el.getAttribute('data-text-key');
    const current = el.textContent.trim();
    const val = prompt('Edit text:', current);
    if(val === null) return;
    el.textContent = val;
    saveText(key, val);
    showToast('Saved ✦');
  }
  document.addEventListener('click', handleTextTap);

  // Enable edit mode — global so long-press can reach it
  window.enableEditMode = function(){
    const pin = prompt('Enter admin PIN:');
    if((pin||'').toUpperCase() !== '2027EO'){ showToast('INCORRECT PIN'); return; }
    editMode = true;
    const bgmBtn = document.getElementById('bgmSetBtn');
    if(bgmBtn) bgmBtn.style.display = 'inline-block';
    if(!document.getElementById('main').classList.contains('show')) enterInvite();
    setTimeout(()=>{
      // Activate text edit mode
      document.getElementById('main').classList.add('edit-mode');
      // Show + on all empty slots
      document.querySelectorAll('.img-slot-add').forEach(el => el.style.display='flex');
      // Show + button on avatar slots
      document.querySelectorAll('.avatar-upload-btn').forEach(el => el.style.display='flex');
      // Show invite bg button
      const bgBtn = document.getElementById('inviteBgPlusBtn');
      if(bgBtn) bgBtn.style.display = 'flex';
      const bgDelBtn = document.getElementById('inviteBgDelBtn');
      if(bgDelBtn) bgDelBtn.style.display = 'flex';
      // For slots with existing images — show a small edit badge
      document.querySelectorAll('[data-slot] img.slot-img').forEach(img => {
        const slot = img.closest('[data-slot]');
        if(!slot) return;
        const add = slot.querySelector('.img-slot-add');
        if(add) { add.style.display='flex'; add.querySelector('span').textContent='CHANGE'; }
      });
      showToast('EDIT MODE ON — tap any text to edit ✦');
    }, 400);
  }
  function enableEditMode(){ window.enableEditMode(); }

  // Override brand long-press to also enable edit mode
  const origBrandLP = window._brandLPcb;

  // Upload to Cloudflare through the Worker broker, using XHR (more reliable on mobile).
  // Name kept as uploadToCloudinary so existing call sites are untouched.
  function uploadToCloudinary(file, slotKey){ return uploadToCloudflare(file, slotKey, 'image'); }
  function uploadToCloudflare(file, slotKey, type){
    return new Promise(function(resolve, reject){
      const isAudio = (type === 'audio');
      const url = WORKER_URL.replace(/\/$/,'') + (isAudio ? '/audio' : '/image');
      const fd = new FormData();
      fd.append('file', file);
      if(isAudio){
        fd.append('folder', COUPLE_FOLDER + '/audio');
        fd.append('slot', slotKey || 'track');
      }
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);
      xhr.onload = function(){
        let data = null;
        try { data = JSON.parse(xhr.responseText); } catch(e){}
        if(xhr.status >= 200 && xhr.status < 300 && data && data.url){
          resolve(data.url);
        } else {
          showToast('UPLOAD ERROR: ' + ((data && data.error) || xhr.status));
          reject(new Error('Status: ' + xhr.status));
        }
      };
      xhr.onerror = function(){ showToast('NETWORK ERROR'); reject(new Error('Network error')); };
      xhr.send(fd);
    });
  }

  // Save image data to Firebase
  function saveImgData(slotKey, data){
    if(!db) return;
    db.ref(IMG_PATH + '/' + slotKey).set(data);
  }





  // ── IMAGE SLOT SYSTEM ─────────────────────────────────────────────────────
  // applyImage: show an image in any slot (gallery, story, avatar, wp)
  window.applyImage = function(slotKey, val){
    // Special case: attire_photo — show full uncropped image
    if(slotKey === 'attire_photo'){
      const el = document.querySelector('[data-slot="attire_photo"]');
      if(!el) return;
      let img = el.querySelector('img.slot-img');
      if(!img){ img = document.createElement('img'); img.className='slot-img'; img.style.cssText='width:100%;height:auto;display:block;object-fit:contain;border-radius:12px'; el.insertBefore(img, el.firstChild); }
      img.src = val.url;
      const ph = el.querySelector('.photo-placeholder'); if(ph) ph.style.display='none';
      const add = el.querySelector('.img-slot-add'); if(add) add.style.display='none';
      return;
    }
    // Special case: invite background
    if(slotKey === 'invite_bg'){
      const img = document.getElementById('inviteBgImg');
      if(img){ img.src = val.url; img.style.display = 'block'; }
      return;
    }
    const el = document.querySelector('[data-slot="'+slotKey+'"]');
    if(!el) return;

    const isAvatar = slotKey.startsWith('avatar_') || slotKey.startsWith('wp_');

    if(isAvatar){
      // el IS the circle div for wp_, or wrap for avatar_
      const circle = slotKey.startsWith('wp_') ? el : el.querySelector('.family-photo');
      if(!circle) return;
      circle.innerHTML = ''; // clear letter
      circle.style.cssText += ';overflow:hidden;padding:0;position:relative;';
      const img = document.createElement('img');
      img.className = 'slot-img';
      img.onerror = function(){ this.remove(); };
      img.src = val.url;

      if(val.zoom && val.x !== undefined && val.y !== undefined){
        img.style.cssText = 'position:absolute;left:0;top:0;max-width:none;z-index:2;display:block;';
        img.onload = function(){
          const cW = circle.offsetWidth  || 72;
          const cH = circle.offsetHeight || 72;
          const editorW = Math.min(window.innerWidth * 0.92, 420) - 2;
          const editorFrameW = Math.min(editorW, 220);
          const scaleToSlot = cW / editorFrameW;
          img.style.width  = (img.naturalWidth  * val.zoom * scaleToSlot) + 'px';
          img.style.height = (img.naturalHeight * val.zoom * scaleToSlot) + 'px';
          img.style.left   = (val.x * scaleToSlot) + 'px';
          img.style.top    = (val.y * scaleToSlot) + 'px';
        };
      } else {
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;';
        if(val.px !== undefined) img.style.objectPosition = val.px + '% ' + (val.py||50) + '%';
      }
      img.src = val.url;
      circle.appendChild(img);
      // tap to re-edit in edit mode
      el.onclick = function(){ if(editMode) openImgEditor(slotKey, val.url, true, val); };
      return;
    }

    // Gallery / story slot
    const old = el.querySelector('img.slot-img');
    if(old) old.remove();
    const img = document.createElement('img');
    img.className = 'slot-img';
    img.onerror = function(){ this.remove(); };
    img.src = val.url;

    if(val.zoom && val.x !== undefined && val.y !== undefined){
      // Exact zoom + position from editor — must wait for element dimensions
      img.style.cssText = 'position:absolute;left:0;top:0;max-width:none;z-index:2;display:block;';
      img.onload = function(){
        const slotW = el.offsetWidth  || el.getBoundingClientRect().width;
        const slotH = el.offsetHeight || el.getBoundingClientRect().height;
        if(!slotW || !slotH){ img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2;display:block;'; return; }
        // Editor frame dimensions that produced the saved x/y — reconstruct from slot ratio
        const editorW = Math.min(window.innerWidth * 0.92, 420) - 2;
        const editorH = Math.round(editorW * (slotH / slotW));
        // Scale factor from editor coords to actual slot coords
        const scaleToSlot = slotW / editorW;
        img.style.width  = (img.naturalWidth  * val.zoom * scaleToSlot) + 'px';
        img.style.height = (img.naturalHeight * val.zoom * scaleToSlot) + 'px';
        img.style.left   = (val.x * scaleToSlot) + 'px';
        img.style.top    = (val.y * scaleToSlot) + 'px';
      };
    } else {
      img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2;display:block;';
      if(val.px !== undefined) img.style.objectPosition = val.px + '% ' + (val.py||50) + '%';
    }

    img.onclick = function(e){
      e.stopPropagation();
      if(editMode) openImgEditor(slotKey, val.url, false, val);
    };
    el.insertBefore(img, el.firstChild);
    // hide placeholder, hide + button (image is there)
    const ph = el.querySelector('.photo-placeholder,.story-img-placeholder');
    if(ph) ph.style.display = 'none';
    const add = el.querySelector('.img-slot-add');
    if(add) add.style.display = 'none';
  };

  // ── IMAGE EDITOR MODAL ───────────────────────────────────────────────────
  // Inject modal HTML once
  (function(){
    const m = document.createElement('div');
    m.id = 'imgEditorModal';
    m.innerHTML = `
      <div id="imgEditorBg" style="position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:99998;display:none;align-items:center;justify-content:center">
        <div style="background:#3f3548;border:1px solid rgba(205,180,136,.3);border-radius:20px;width:min(92vw,420px);overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.8)">
          <!-- Header -->
          <div style="padding:14px 18px;border-bottom:1px solid rgba(205,180,136,.15);display:flex;align-items:center;justify-content:space-between">
            <div style="font-family:'Cinzel',serif;letter-spacing:.3em;font-size:9px;color:var(--gold)">ADJUST IMAGE</div>
            <button id="imgEditorClose" style="background:none;border:none;color:rgba(255,255,255,.4);font-size:20px;cursor:pointer;line-height:1;padding:0">✕</button>
          </div>
          <!-- Preview frame -->
          <div style="position:relative;overflow:hidden;background:#0d0d0d;touch-action:none" id="imgEditorFrame">
            <img id="imgEditorImg" style="position:absolute;transform-origin:center center;user-select:none;-webkit-user-drag:none;max-width:none" draggable="false"/>
          </div>
          <!-- Controls -->
          <div style="padding:14px 18px;border-top:1px solid rgba(205,180,136,.15)">
            <!-- Zoom slider -->
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(205,180,136,.6)" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
              <input id="imgEditorZoom" type="range" min="0.5" max="4" step="0.01" value="1" style="flex:1;accent-color:var(--gold)"/>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(205,180,136,.6)" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </div>
            <!-- Action buttons -->
            <div style="display:flex;gap:8px">
              <button id="imgEditorFit" style="flex:1;padding:10px 6px;background:rgba(176,138,91,.12);border:1px solid rgba(176,138,91,.3);border-radius:8px;color:var(--gold);font-family:'Cinzel',serif;font-size:8px;letter-spacing:.2em;cursor:pointer">FIT</button>
              <button id="imgEditorFill" style="flex:1;padding:10px 6px;background:rgba(176,138,91,.12);border:1px solid rgba(176,138,91,.3);border-radius:8px;color:var(--gold);font-family:'Cinzel',serif;font-size:8px;letter-spacing:.2em;cursor:pointer">FILL</button>
              <button id="imgEditorReplace" style="flex:1;padding:10px 6px;background:rgba(176,138,91,.12);border:1px solid rgba(205,180,136,.55);border-radius:8px;color:#cdb488;font-family:'Cinzel',serif;font-size:8px;letter-spacing:.2em;cursor:pointer">REPLACE</button>
              <button id="imgEditorSave" style="flex:2;padding:10px;background:var(--maroon);border:none;border-radius:8px;color:#fff;font-family:'Cinzel',serif;font-size:8px;letter-spacing:.25em;cursor:pointer;font-weight:600">SAVE ✦</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
  })();

  // Editor state
  let _edSlot=null, _edIsAvatar=false, _edUrl='', _edX=0, _edY=0, _edZoom=1;
  let _edNatW=0, _edNatH=0, _edFrameW=0, _edFrameH=0;
  let _edDragging=false, _edLastX=0, _edLastY=0;
  let _edPinching=false, _edLastPinchDist=0, _edZoomAtPinchStart=1;

  function openImgEditor(slotKey, url, isAvatar, savedData){
    _edSlot = slotKey;
    _edIsAvatar = isAvatar;
    _edUrl = url;

    const bg    = document.getElementById('imgEditorBg');
    const frame = document.getElementById('imgEditorFrame');
    const img   = document.getElementById('imgEditorImg');
    const zoom  = document.getElementById('imgEditorZoom');

    // Measure the ACTUAL slot element on screen for exact frame match
    const slotEl = document.querySelector('[data-slot="'+slotKey+'"]');
    const isCircle = isAvatar;

    // Modal inner width
    const modalW = Math.min(window.innerWidth * 0.92, 420) - 2;

    if(slotEl && !isCircle){
      // Scale slot's real aspect ratio to modal width
      const rect = slotEl.getBoundingClientRect();
      const ratio = rect.height / rect.width;
      _edFrameW = modalW;
      _edFrameH = Math.round(modalW * ratio);
    } else if(isCircle){
      _edFrameW = Math.min(modalW, 220);
      _edFrameH = _edFrameW;
    } else {
      _edFrameW = modalW;
      _edFrameH = Math.round(modalW * 4/3);
    }

    frame.style.width        = _edFrameW + 'px';
    frame.style.height       = _edFrameH + 'px';
    frame.style.borderRadius = isCircle ? '50%' : (slotEl ? getComputedStyle(slotEl).borderRadius : '0');
    frame.style.margin       = isCircle ? '0 auto' : '0';

    // Show modal
    bg.style.display = 'flex';

    // Load image
    img.onload = function(){
      _edNatW = img.naturalWidth;
      _edNatH = img.naturalHeight;

      if(savedData && savedData.zoom){
        _edZoom = savedData.zoom;
        _edX    = savedData.x || 0;
        _edY    = savedData.y || 0;
      } else {
        // Default: fill the frame
        const scaleX = _edFrameW / _edNatW;
        const scaleY = _edFrameH / _edNatH;
        _edZoom = Math.max(scaleX, scaleY);
        _edX = (_edFrameW - _edNatW * _edZoom) / 2;
        _edY = (_edFrameH - _edNatH * _edZoom) / 2;
      }
      const minScale = Math.max(0.05, Math.min(_edFrameW/_edNatW, _edFrameH/_edNatH) * 0.4);
      zoom.min   = minScale;
      zoom.max   = 6;
      zoom.value = _edZoom;
      applyEditorTransform();
    };
    img.src = url;
  }

  function applyEditorTransform(){
    const img  = document.getElementById('imgEditorImg');
    const zoom = document.getElementById('imgEditorZoom');
    _edZoom = parseFloat(zoom.value);

    const w = _edNatW * _edZoom;
    const h = _edNatH * _edZoom;

    // Clamp so image always covers frame
    const minX = _edFrameW/2 - w/2;
    const maxX = _edFrameW/2 + w/2 - _edFrameW;
    const minY = _edFrameH/2 - h/2;
    const maxY = _edFrameH/2 + h/2 - _edFrameH;

    if(w >= _edFrameW){ _edX = Math.max(minX, Math.min(maxX, _edX)); }
    else { _edX = _edFrameW/2 - w/2; }
    if(h >= _edFrameH){ _edY = Math.max(minY, Math.min(maxY, _edY)); }
    else { _edY = _edFrameH/2 - h/2; }

    img.style.width  = w + 'px';
    img.style.height = h + 'px';
    img.style.left   = _edX + 'px';
    img.style.top    = _edY + 'px';
  }

  // Fit & Fill buttons
  document.getElementById('imgEditorFit').addEventListener('click', function(){
    const zoom = document.getElementById('imgEditorZoom');
    const scale = Math.min(_edFrameW/_edNatW, _edFrameH/_edNatH);
    _edZoom = scale; zoom.value = scale;
    _edX = (_edFrameW - _edNatW*scale)/2;
    _edY = (_edFrameH - _edNatH*scale)/2;
    applyEditorTransform();
  });
  document.getElementById('imgEditorFill').addEventListener('click', function(){
    const zoom = document.getElementById('imgEditorZoom');
    const scale = Math.max(_edFrameW/_edNatW, _edFrameH/_edNatH);
    _edZoom = scale; zoom.value = scale;
    _edX = (_edFrameW - _edNatW*scale)/2;
    _edY = (_edFrameH - _edNatH*scale)/2;
    applyEditorTransform();
  });
  document.getElementById('imgEditorZoom').addEventListener('input', applyEditorTransform);
  document.getElementById('imgEditorClose').addEventListener('click', function(){
    document.getElementById('imgEditorBg').style.display='none';
  });

  // REPLACE — pick a new file for the same slot
  document.getElementById('imgEditorReplace').addEventListener('click', function(){
    document.getElementById('imgEditorBg').style.display='none';
    pickFile(_edSlot, _edIsAvatar);
  });

  // SAVE
  document.getElementById('imgEditorSave').addEventListener('click', function(){
    // Convert editor position to focal point percentage
    const imgW = _edNatW * _edZoom;
    const imgH = _edNatH * _edZoom;
    // _edX is left edge of image in frame, so focal x = how far into image the frame center is
    const focalPxPct = imgW > 0 ? Math.max(0, Math.min(100, ((_edFrameW/2 - _edX) / imgW) * 100)) : 50;
    const focalPyPct = imgH > 0 ? Math.max(0, Math.min(100, ((_edFrameH/2 - _edY) / imgH) * 100)) : 50;
    const data = { url:_edUrl, zoom:_edZoom, x:_edX, y:_edY, px:focalPxPct, py:focalPyPct };
    saveImgData(_edSlot, data);
    applyImage(_edSlot, data);
    document.getElementById('imgEditorBg').style.display='none';
    showToast('SAVED ✦');
  });

  // DRAG — mouse
  const frame = document.getElementById('imgEditorFrame');
  frame.addEventListener('mousedown', function(e){
    _edDragging=true; _edLastX=e.clientX; _edLastY=e.clientY; e.preventDefault();
  });
  document.addEventListener('mousemove', function(e){
    if(!_edDragging) return;
    _edX += e.clientX - _edLastX;
    _edY += e.clientY - _edLastY;
    _edLastX=e.clientX; _edLastY=e.clientY;
    applyEditorTransform();
  });
  document.addEventListener('mouseup', ()=>{ _edDragging=false; });

  // DRAG — touch (single finger)
  frame.addEventListener('touchstart', function(e){
    if(e.touches.length===1){
      _edDragging=true;
      _edLastX=e.touches[0].clientX; _edLastY=e.touches[0].clientY;
    } else if(e.touches.length===2){
      _edDragging=false; _edPinching=true;
      _edLastPinchDist=Math.hypot(
        e.touches[0].clientX-e.touches[1].clientX,
        e.touches[0].clientY-e.touches[1].clientY);
      _edZoomAtPinchStart=_edZoom;
    }
    e.preventDefault();
  },{passive:false});

  frame.addEventListener('touchmove', function(e){
    if(_edDragging && e.touches.length===1){
      _edX += e.touches[0].clientX - _edLastX;
      _edY += e.touches[0].clientY - _edLastY;
      _edLastX=e.touches[0].clientX; _edLastY=e.touches[0].clientY;
      applyEditorTransform();
    } else if(_edPinching && e.touches.length===2){
      const dist = Math.hypot(
        e.touches[0].clientX-e.touches[1].clientX,
        e.touches[0].clientY-e.touches[1].clientY);
      const newZoom = Math.max(0.1, Math.min(6, _edZoomAtPinchStart*(dist/_edLastPinchDist)));
      _edZoom = newZoom;
      document.getElementById('imgEditorZoom').value = newZoom;
      applyEditorTransform();
    }
    e.preventDefault();
  },{passive:false});

  frame.addEventListener('touchend', function(e){
    if(e.touches.length===0){ _edDragging=false; _edPinching=false; }
    else if(e.touches.length===1){ _edPinching=false; _edDragging=true; _edLastX=e.touches[0].clientX; _edLastY=e.touches[0].clientY; }
  });

  // pickFile: open file picker → upload → open editor
  function pickFile(slotKey, isAvatar){
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function(e){
      const file = e.target.files[0];
      if(!file) return;
      showToast('UPLOADING…');
      uploadToCloudinary(file, slotKey).then(function(url){
        showToast('POSITION IMAGE ✦');
        openImgEditor(slotKey, url, isAvatar, null);
      }).catch(function(err){
        console.error(err); showToast('UPLOAD FAILED');
      });
    };
    inp.click();
  }


  // pickImage: called from gallery/story slot onclick
  window.pickImage = function(slotKey){
    if(!editMode){ showToast('ENTER ADMIN MODE FIRST'); return; }
    pickFile(slotKey, false);
  };
  function pickImage(s){ window.pickImage(s); }

  // pickAvatar: called from avatar/wp onclick
  window.pickAvatar = function(slotKey, wrapEl){
    if(!editMode) return;
    pickFile(slotKey, true);
  };
  function pickAvatar(s,w){ window.pickAvatar(s,w); }

  // Load images for all guests when invite opens
  function loadAllImages(){
    if(!db) return;
    db.ref(IMG_PATH).once('value', snap => {
      if(!snap.exists()) return;
      snap.forEach(child => {
        const val = child.val();
        if(val && val.url) applyImage(child.key, val);
      });
    });
  }

  // Also attach a real-time listener so images appear as soon as uploaded
  function startImageListener(){
    if(!db){
      // Firebase not ready yet, retry
      setTimeout(startImageListener, 500);
      return;
    }
    db.ref(IMG_PATH).on('value', snap => {
      if(!snap.exists()) return;
      snap.forEach(child => {
        const val = child.val();
        if(val && val.url) applyImage(child.key, val);
      });
    });
  }




  let ev1Idx=0;
  function ev1Update(){
    const t=document.getElementById('ev1Track');
    if(!t)return;
    t.style.transform=`translateX(-${ev1Idx*100}%)`;
    document.querySelectorAll('#ev1Dots .cdot').forEach((d,i)=>d.classList.toggle('active',i===ev1Idx));
  }
  function ev1Next(){ ev1Idx=(ev1Idx+1)%6; ev1Update(); }
  function ev1Prev(){ ev1Idx=(ev1Idx-1+6)%6; ev1Update(); }
  function ev1GoTo(i){ ev1Idx=i; ev1Update(); }
  setTimeout(()=>{
    const w=document.getElementById('ev1Wrap');
    if(!w)return;
    let sx=0,sy=0;
    w.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    w.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
      if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>35){dx<0?ev1Next():ev1Prev();}
    },{passive:true});
  },800);

  // ev23 carousel
  let ev23Idx=0;
  function ev23Update(){
    const t=document.getElementById('ev23Track');
    if(!t)return;
    t.style.transform=`translateX(-${ev23Idx*100}%)`;
    document.querySelectorAll('#ev23Dots .cdot').forEach((d,i)=>d.classList.toggle('active',i===ev23Idx));
  }
  function ev23Next(){ ev23Idx=(ev23Idx+1)%6; ev23Update(); }
  function ev23Prev(){ ev23Idx=(ev23Idx-1+6)%6; ev23Update(); }
  function ev23GoTo(i){ ev23Idx=i; ev23Update(); }
  setTimeout(()=>{
    const w=document.getElementById('ev23Wrap');
    if(!w)return;
    let sx=0,sy=0;
    w.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    w.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
      if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>35){dx<0?ev23Next():ev23Prev();}
    },{passive:true});
  },800);
  // ── DRESS CODE CAROUSEL ──────────────────────────────────────────────────
  function renameDcLabel(el){
    const cur = el.textContent;
    const val = prompt('Rename colour:', cur);
    if(val && val.trim()) el.textContent = val.trim().toUpperCase();
  }
  let dcIdx=0;
  function dcUpdate(){
    const t=document.getElementById('dcTrack'); if(!t)return;
    t.style.transform=`translateX(-${dcIdx*100}%)`;
    document.querySelectorAll('#dcDots .cdot').forEach((d,i)=>d.classList.toggle('active',i===dcIdx));
  }
  function dcNext(){ dcIdx=(dcIdx+1)%2; dcUpdate(); }
  function dcPrev(){ dcIdx=(dcIdx-1+2)%2; dcUpdate(); }
  function dcGoTo(i){ dcIdx=i; dcUpdate(); }
  setTimeout(()=>{
    const w=document.getElementById('dcWrap'); if(!w)return;
    let sx=0,sy=0;
    w.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    w.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
      if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>35){dx<0?dcNext():dcPrev();}
    },{passive:true});
  },800);

  // ── GALLERY CAROUSEL ──────────────────────────────────────────────────────
  let galIdx = 0;
  const GAL_TOTAL = document.querySelectorAll('#galleryTrack .carousel-slide').length || 1;
  function galUpdate(){
    const track = document.getElementById('galleryTrack');
    if(!track) return;
    track.style.transform = `translateX(-${galIdx * 100}%)`;
    document.querySelectorAll('#galDots .cdot').forEach((d,i) => d.classList.toggle('active', i===galIdx));
    const cnt = document.getElementById('galCount'); if(cnt) cnt.textContent = String(galIdx+1).padStart(2,'0') + ' / ' + String(GAL_TOTAL).padStart(2,'0');
  }
  function galNext(){ galIdx = (galIdx + 1) % GAL_TOTAL; galUpdate(); }
  function galPrev(){ galIdx = (galIdx - 1 + GAL_TOTAL) % GAL_TOTAL; galUpdate(); }
  function galGoTo(i){ galIdx = i; galUpdate(); }

  // ── GALLERY SWIPE ─────────────────────────────────────────────────────────
  function initGallerySwipe(){
    const wrap = document.querySelector('.carousel-wrap');
    if(!wrap || wrap._swipeInit) return;
    wrap._swipeInit = true;
    let sx = 0, sy = 0, moving = false;
    wrap.addEventListener('touchstart', e => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      moving = false;
    }, {passive:true});
    wrap.addEventListener('touchmove', e => {
      moving = true;
    }, {passive:true});
    wrap.addEventListener('touchend', e => {
      if(!moving) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if(Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 35){
        dx < 0 ? galNext() : galPrev();
      }
    }, {passive:true});
  }


  document.querySelectorAll('.wp-track-wrap').forEach(wrap => {
    let isDown=false,startX,scrollLeft;
    wrap.addEventListener('mousedown',e=>{isDown=true;wrap.classList.add('dragging');startX=e.pageX-wrap.offsetLeft;scrollLeft=wrap.scrollLeft});
    wrap.addEventListener('mouseleave',()=>{isDown=false;wrap.classList.remove('dragging')});
    wrap.addEventListener('mouseup',()=>{isDown=false;wrap.classList.remove('dragging')});
    wrap.addEventListener('mousemove',e=>{if(!isDown)return;e.preventDefault();const x=e.pageX-wrap.offsetLeft;wrap.scrollLeft=scrollLeft-(x-startX)*1.2});
  });

  // Dashboard button handled by floating FAB
  (function(){
    const dg = document.getElementById('dashboardLink');
    if(!dg) return;
    let t;
    dg.addEventListener('touchstart',()=>{t=setTimeout(()=>{window.location.href='dashboard.html';},1000)},{passive:true});
    dg.addEventListener('touchend',()=>clearTimeout(t),{passive:true});
    dg.addEventListener('mousedown',()=>{t=setTimeout(()=>{window.location.href='dashboard.html';},1000)});
    dg.addEventListener('mouseup',()=>clearTimeout(t));
  })();

  // Firebase
  window.db = null;
  const RSVP_PATH = 'demo-ethan-olivia/rsvp';
  const WISH_PATH = 'demo-ethan-olivia/wishes';
  try {
    if(typeof firebase !== 'undefined'){
      const cfg = {
        apiKey:atob("QUl6YVN5ODQxZnZ4VmwxS2VIT3JvNldLSjcybzIyaXp1Q3BKLWI0"),
        authDomain:"yaseen-jumana-wedding.firebaseapp.com",
        databaseURL:"https://yaseen-jumana-wedding-default-rtdb.firebaseio.com",
        projectId:"yaseen-jumana-wedding",
        storageBucket:"yaseen-jumana-wedding.firebasestorage.app",
        messagingSenderId:"355557621111",
        appId:"1:355557621111:web:d0b78c34bfe5a53b69f572"
      };
      if(!firebase.apps.length) firebase.initializeApp(cfg);
      window.db = firebase.database();
    }
  } catch(e){ console.warn('Firebase:', e); }

  // Guest param
  const urlParams = new URLSearchParams(window.location.search);
  const GUEST_NAME = (urlParams.get('guest')||'').trim();
  if(GUEST_NAME){
    document.getElementById('landingGuest').textContent = 'Dear ' + GUEST_NAME + ',';
    document.getElementById('invitePersonal').textContent = 'Dearest ' + GUEST_NAME + ',';
    const rsvpGreetEl = document.getElementById('rsvpGreet');
    if(rsvpGreetEl) rsvpGreetEl.textContent = GUEST_NAME + ", your presence would mean the world to us 🌸";
    const nameFieldEl = document.getElementById('nameField');
    if(nameFieldEl) nameFieldEl.style.display = 'none';
    // Auto-fill wishes wall
    const wisherNameEl = document.getElementById('wisherName');
    if(wisherNameEl){ wisherNameEl.value = GUEST_NAME; wisherNameEl.style.opacity = '.7'; }
    // Auto-fill video comment
    const vcName = document.getElementById('videoCommenterName');
    if(vcName) vcName.value = GUEST_NAME;
    const vcMsg = document.getElementById('videoCommentMsg');
    if(vcMsg) vcMsg.placeholder = 'Add a comment, ' + GUEST_NAME.split(' ')[0] + '…';
    const av = document.getElementById('commentAvatarLetter');
    if(av) av.textContent = GUEST_NAME.charAt(0).toUpperCase();
  }

  // Open invite
  // ── WEDDING PARTY NOTES (Insta-style bubbles) ────────
  const WP_NOTES_PATH = 'demo-ethan-olivia/wp-notes';

  function loadWpNotes(){
    if(!window.db) return;
    window.db.ref(WP_NOTES_PATH).on('value', snap => {
      document.querySelectorAll('.wp-note').forEach(n => { n.textContent = ''; });
      if(!snap.exists()) return;
      snap.forEach(child => {
        const el = document.querySelector('[data-note-for="'+child.key+'"]');
        if(el) el.textContent = child.val();
      });
    });
  }
  document.addEventListener('DOMContentLoaded', ()=>setTimeout(loadWpNotes, 900));

  function editWpNote(el){
    const slot = el.getAttribute('data-note-for');
    const cur = el.textContent;
    let val = prompt('Note for this member (max 40 chars, empty to remove):', cur);
    if(val === null) return;
    val = val.trim().slice(0, 40);
    el.textContent = val;
    if(!window.db) return;
    if(val) window.db.ref(WP_NOTES_PATH + '/' + slot).set(val).then(()=>showToast('NOTE SAVED ✦'));
    else window.db.ref(WP_NOTES_PATH + '/' + slot).remove().then(()=>showToast('NOTE REMOVED'));
  }

  // ── BGM ──────────────────────────────────────────────
  const BGM_PATH = 'demo-ethan-olivia/bgm';
  const DEFAULT_BGM = 'assets/audio/demo-ambient.mp3';

  function initBgm(){
    if(!window.db) return;
    window.db.ref(BGM_PATH).on('value', s => {
      const a = document.getElementById('bgm');
      // Admin-set track if there is one, otherwise the bundled demo track.
      const url = (s.exists() && s.val()) ? s.val() : DEFAULT_BGM;
      if(a.getAttribute('src') !== url) a.src = url;
    });
  }
  document.addEventListener('DOMContentLoaded', ()=>setTimeout(initBgm, 700));

  function startBgm(){
    const a = document.getElementById('bgm');
    if(!a || !a.getAttribute('src')) return false;
    a.volume = 0.9;
    const btn = document.getElementById('bgmToggle');
    a.play().then(()=>{ btn.classList.add('on'); }).catch(()=>{});
    btn.onclick = function(){
      if(a.paused){ a.play(); btn.classList.remove('paused'); }
      else { a.pause(); btn.classList.add('paused'); }
    };
    return true;
  }

  function setBgmUpload(){
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'audio/*';
    inp.onchange = function(e){
      const file = e.target.files[0];
      if(!file) return;
      showToast('UPLOADING BGM…');
      // BGM streams from Cloudflare R2 via the Worker broker.
      uploadToCloudflare(file, 'bgm', 'audio')
        .then(url => {
          if(window.db) window.db.ref(BGM_PATH).set(url).then(()=>showToast('BGM SAVED ✦'));
          document.getElementById('bgm').src = url;
        })
        .catch(()=>showToast('UPLOAD FAILED'));
    };
    inp.click();
  }

  function openInvite(){
    startBgm();
    enterInvite();
  }

  function enterInvite(){
    document.getElementById('landing').classList.add('gone');
    document.getElementById('main').classList.add('show');
    document.body.classList.add('opened');
    document.body.style.overflow = 'auto';
    setTimeout(()=>{
      const io = new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on')}),{threshold:.1});
      document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
    },100);
    window.addEventListener('scroll',()=>{
      const b = document.getElementById('mono-badge');
      if(window.scrollY > 180) b.classList.add('show'); else b.classList.remove('show');
      const sh = document.getElementById('swipe-hint');
      if(sh){ if(window.scrollY > 120) sh.classList.add('hide'); else sh.classList.remove('hide'); }
    },{passive:true});
    loadWishes();
    setTimeout(()=>{ lastKey=null; loadWishes(); }, 1500); // retry after delay
    checkExistingRsvp();
    loadTextData();
    // Load all images for guests
    setTimeout(startImageListener, 800);
    setTimeout(startImageListener, 3000); // retry for slow connections
    // Wire invite bg button
    const bgBtn = document.getElementById('inviteBgPlusBtn');
    if(bgBtn) bgBtn.addEventListener('click', function(e){
      e.stopPropagation();
      const inp = document.createElement('input');
      inp.type='file'; inp.accept='image/*';
      inp.onchange = async function(ev){
        const file = ev.target.files[0];
        if(!file) return;
        showToast('UPLOADING…');
        try{
          const url = await uploadToCloudinary(file, 'invite_bg');
          const data = {url, x:50, y:50, zoom:1};
          saveImgData('invite_bg', data);
          const img = document.getElementById('inviteBgImg');
          if(img){ img.src=url; img.style.display='block'; }
          showToast('BACKGROUND SET ✦');
        } catch(err){ showToast('UPLOAD FAILED'); }
      };
      inp.click();
    });
    // Wire invite bg delete button
    const bgDelBtn = document.getElementById('inviteBgDelBtn');
    if(bgDelBtn) bgDelBtn.addEventListener('click', function(e){
      e.stopPropagation();
      if(!confirm('Remove background image?')) return;
      if(db) db.ref(IMG_PATH + '/invite_bg').remove();
      const img = document.getElementById('inviteBgImg');
      if(img){ img.src=''; img.style.display='none'; }
      showToast('BACKGROUND REMOVED');
    });
  }
  document.body.style.overflow = 'hidden';

  // Per-event checkboxes
  document.querySelectorAll('.ev-check').forEach(cb=>{
    cb.addEventListener('change',()=>{
      const pick = cb.closest('.event-pick');
      const cnt  = pick.querySelector('.ev-count');
      if(cb.checked){pick.classList.add('active');cnt.style.display='flex';}
      else{pick.classList.remove('active');cnt.style.display='none';pick.querySelector('.mini-count').textContent='1';}
    });
  });

  function evCount(btn,delta){
    const s = btn.parentElement.querySelector('.mini-count');
    let n = parseInt(s.textContent,10)||1;
    s.textContent = Math.max(1,Math.min(20,n+delta));
  }

  let attending = true;
  function setAttending(val){
    attending = val;
    document.getElementById('attendYes').classList.toggle('active', val);
    document.getElementById('attendNo').classList.toggle('active',!val);
    document.getElementById('fullForm').style.display = val ? 'block' : 'none';
  }

  function addToCal(title,start,end,loc){
    const fmt = s=>s.replace(/[-:]/g,'');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(start+'00')}/${fmt(end+'00')}&location=${encodeURIComponent(loc)}`;
    window.open(url,'_blank');
  }

  function showToast(m){
    const t=document.getElementById('toast');
    t.textContent=m; t.classList.add('show');
    setTimeout(()=>t.classList.remove('show'),3000);
  }

  // RSVP
  let existingRsvpKey = null;
  function checkExistingRsvp(){
    if(!GUEST_NAME || !db) return;
    db.ref(RSVP_PATH).orderByChild('name').equalTo(GUEST_NAME).limitToFirst(1).once('value', snap => {
      if(!snap.exists()) return;
      const data = snap.val();
      const key  = Object.keys(data)[0];
      const r    = data[key];
      existingRsvpKey = key;
      showExistingRsvp(r);
    });
  }

  function showExistingRsvp(r){
    document.getElementById('rsvpForm').style.display = 'none';
    document.getElementById('rsvpExisting').classList.add('show');
    document.getElementById('exAttending').textContent = r.attending ? '✓ Yes, I will be attending' : '✗ Unable to attend';
    document.getElementById('exTime').textContent = r.time || '—';
    if(r.attending && r.events && r.events.length){
      document.getElementById('exEventsRow').style.display = 'block';
      document.getElementById('exEvents').innerHTML = r.events.map(e => {
        const n = (r.eventsDetail && r.eventsDetail[e]) || r.members || 1;
        return `<span class="ex-tag">${e} × ${n}</span>`;
      }).join('');
    } else {
      document.getElementById('exEventsRow').style.display = 'none';
    }
    if(r.message){
      document.getElementById('exMsgRow').style.display = 'block';
      document.getElementById('exMsg').textContent = r.message;
    }
    document.getElementById('exSubMsg').textContent = `You've already responded${GUEST_NAME?' '+GUEST_NAME:''}. Here's what we have.`;
  }

  function editRsvp(){
    if(existingRsvpKey && db) db.ref(RSVP_PATH + '/' + existingRsvpKey).remove();
    document.getElementById('rsvpExisting').classList.remove('show');
    document.getElementById('rsvpForm').style.display = 'block';
    existingRsvpKey = null;
  }

  function submitRsvp(){
    const name = GUEST_NAME || document.getElementById('guestNameInput').value.trim();
    if(!name){showToast('Please enter your name');return;}
    let eventsList=[],eventsDetail={},totalMembers=0,maxMembers=0;
    if(attending){
      document.querySelectorAll('.ev-check:checked').forEach(cb=>{
        const ev=cb.value, pick=cb.closest('.event-pick');
        const n=parseInt(pick.querySelector('.mini-count').textContent,10)||1;
        eventsList.push(ev); eventsDetail[ev]=n; totalMembers+=n;
        if(n>maxMembers) maxMembers=n;
      });
      if(eventsList.length===0){showToast('Please select at least one event');return;}
    }
    const msg = '';
    const entry = {
      name, attending,
      events:eventsList, eventsDetail,
      members:maxMembers, totalMembers,
      message:msg,
      time:new Date().toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
      ts:Date.now()
    };
    const btn = document.getElementById('submitBtn');
    btn.disabled=true; btn.querySelector('span').textContent='SENDING…';
    const done=()=>{
      document.getElementById('rsvpForm').style.display='none';
      document.getElementById('success').classList.add('show');
      document.getElementById('successMsg').textContent = attending
        ? `Thank you, ${name}! We can't wait to celebrate this day with you.`
        : `Thank you, ${name}. We'll miss you there — your blessings mean the world to us.`;
    };
    if(!db){setTimeout(done,500);return;}
    const key=(name.replace(/[^a-zA-Z0-9]/g,'_').toLowerCase()||'guest')+'_'+Date.now();
    db.ref(RSVP_PATH+'/'+key).set(entry).then(done).catch(err=>{
      btn.disabled=false; btn.querySelector('span').textContent='CONFIRM RSVP';
      showToast('Failed. Please try again.'); console.error(err);
    });
  }

  // WISHES WALL
  const PAGE_SIZE = 6;
  let lastKey = null;
  let recentlySubmittedTs = null;

  let _allWishes = [];
  let _wishesShown = 6;
  const WISH_PAGE = 6;

  function renderWishes(){
    const grid = document.getElementById('wgrid');
    if(!grid) return;
    if(!_allWishes.length){
      grid.innerHTML='<div style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:17px;color:var(--muted);text-align:center;padding:20px 0">The wall is waiting for its first blessing — will it be yours? ✦</div>';
      document.getElementById('loadmore-wrap').style.display='none';
      return;
    }
    const visible = _allWishes.slice(0, _wishesShown);
    grid.innerHTML = visible.map(w => wishCard(w)).join('');
    document.getElementById('loadmore-wrap').style.display = _allWishes.length > _wishesShown ? 'block' : 'none';
  }

  function loadWishes(append=false){
    if(!window.db){ setTimeout(()=>loadWishes(append), 500); return; }
    window.db.ref(WISH_PATH).orderByKey().on('value', snap => {
      if(!snap.exists()){ _allWishes=[]; renderWishes(); return; }
      const all = [];
      snap.forEach(c => { const v=c.val(); if(v&&(v.name||v.msg)) all.push({key:c.key,...v}); });
      all.reverse();
      _allWishes = all;
      if(!append) _wishesShown = WISH_PAGE;
      renderWishes();
    });
  }

  function loadMore(){ _wishesShown += WISH_PAGE; renderWishes(); }

  function wishCard(w){
    const initial = esc(((w.name||'').trim()[0]||'✦').toUpperCase());
    const avatar = w.photo ? `<img src="${esc(w.photo)}" alt="" loading="lazy" onerror="this.remove()"/>` : initial;
    const del = w.key ? `<button class="wish-del" onclick="deleteWish('${esc(w.key)}')" aria-label="Delete wish">✕</button>` : '';
    return `<div class="wish-card">
      ${del}
      <div class="wish-avatar">${avatar}</div>
      <div class="wish-body">
        <div class="wish-card-name">${esc(w.name)}</div>
        <div class="wish-card-msg">${esc(w.msg)}</div>
        <div class="wish-card-time">${w.time||''}</div>
      </div>
    </div>`;
  }

  // Admin: delete a wish (edit mode only)
  function deleteWish(key){
    if(!editMode || !key) return;
    if(!confirm('Delete this wish?')) return;
    if(!window.db) return;
    window.db.ref(WISH_PATH + '/' + key).remove()
      .then(()=>showToast('WISH DELETED'))
      .catch(()=>showToast('DELETE FAILED'));
  }

  // Guest photo for wish — no admin mode needed
  let _wishPhotoUrl = '';
  let _wishPhotoUploading = false;
  function pickWishPhoto(){
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function(e){
      const file = e.target.files[0];
      if(!file) return;
      const btn = document.getElementById('wishPhotoBtn');
      btn.innerHTML = '<img src="'+URL.createObjectURL(file)+'" style="width:100%;height:100%;object-fit:cover;display:block"/>';
      _wishPhotoUploading = true;
      showToast('UPLOADING PHOTO…');
      uploadToCloudinary(file, 'guest_wish').then(function(url){
        _wishPhotoUrl = url; _wishPhotoUploading = false;
        showToast('PHOTO ADDED ✦');
      }).catch(function(){
        _wishPhotoUrl = ''; _wishPhotoUploading = false;
        btn.innerHTML = '📷';
        showToast('PHOTO UPLOAD FAILED');
      });
    };
    inp.click();
  }

  function esc(s){ const d=document.createElement('div');d.textContent=s||'';return d.innerHTML; }

  function submitWish(){
    const name = document.getElementById('wisherName').value.trim();
    const msg  = document.getElementById('wisherMsg').value.trim();
    if(!name || !msg){ showToast('Please enter your name and wish'); return; }
    const btn = document.querySelector('.wfl-submit');
    btn.disabled=true; btn.textContent='SENDING…';
    const ts = Date.now();
    if(recentlySubmittedTs && ts - recentlySubmittedTs < 10000){ showToast('Please wait before sending again'); btn.disabled=false; btn.textContent='SEND WISH ✦'; return; }
    if(_wishPhotoUploading){ showToast('Photo still uploading — one moment…'); btn.disabled=false; btn.textContent='SEND WISH ✦'; return; }
    const entry = { name, msg, time: new Date().toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}), ts };
    if(_wishPhotoUrl) entry.photo = _wishPhotoUrl;
    if(!window.db){ showToast('Wish sent! ✦'); btn.disabled=false; btn.textContent='SEND WISH ✦'; return; }
    window.db.ref(WISH_PATH).push(entry).then(()=>{
      recentlySubmittedTs = ts;
      document.getElementById('wisherName').value='';
      document.getElementById('wisherMsg').value='';
      _wishPhotoUrl='';
      const pbtn=document.getElementById('wishPhotoBtn'); if(pbtn) pbtn.innerHTML='📷';
      btn.textContent='SEND WISH ✦'; btn.disabled=false;
      showToast('Wish sent! ✦');
      lastKey=null;
      loadWishes();
    }).catch(e=>{ console.error(e); showToast('Failed. Try again.'); btn.disabled=false; btn.textContent='SEND WISH ✦'; });
  }

  // ── SAVE AS PDF (lazy-load html2canvas + jsPDF on first tap) ──────────────
  const PDF_FILENAME = 'Ethan-Olivia-Wedding-Invitation';
  function _loadScript(src){
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src=src; s.onload=resolve; s.onerror=()=>reject(new Error('load failed: '+src));
      document.head.appendChild(s);
    });
  }
  async function _ensurePdfLibs(){
    if(!window.html2canvas) await _loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    if(!(window.jspdf && window.jspdf.jsPDF)) await _loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  }
  async function downloadInvitePDF(){
    const btn=document.getElementById('pdfDownloadBtn');
    if(btn){ btn.disabled=true; btn.style.opacity='.3'; }
    showToast('Preparing your invitation PDF…');
    try{
      await _ensurePdfLibs();
    }catch(e){
      showToast('Opening print — choose "Save as PDF".');
      if(btn){ btn.disabled=false; btn.style.opacity='.55'; }
      window.print(); return;
    }
    if(!window.html2canvas || !(window.jspdf && window.jspdf.jsPDF)){
      if(btn){ btn.disabled=false; btn.style.opacity='.55'; }
      window.print(); return;
    }
    document.body.classList.add('pdf-capturing');
    try{
      if(document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise(r=>setTimeout(r,350));
      const canvas=await html2canvas(document.body,{
        scale:Math.min(2,window.devicePixelRatio||1.5),
        useCORS:true,
        backgroundColor:getComputedStyle(document.body).backgroundColor||'#f6f3f7',
        windowWidth:document.documentElement.scrollWidth,
        windowHeight:document.documentElement.scrollHeight,
        scrollX:0, scrollY:0
      });
      const { jsPDF }=window.jspdf;
      const pdf=new jsPDF('p','mm','a4');
      const pw=pdf.internal.pageSize.getWidth();
      const ph=pdf.internal.pageSize.getHeight();
      const imgW=pw;
      const imgH=canvas.height*imgW/canvas.width;
      const img=canvas.toDataURL('image/jpeg',0.92);
      let position=0, heightLeft=imgH;
      pdf.addImage(img,'JPEG',0,position,imgW,imgH);
      heightLeft-=ph;
      while(heightLeft>0){
        position-=ph;
        pdf.addPage();
        pdf.addImage(img,'JPEG',0,position,imgW,imgH);
        heightLeft-=ph;
      }
      pdf.save(PDF_FILENAME+'.pdf');
      showToast('Invitation saved 🤍');
    }catch(e){
      console.error(e);
      showToast('Could not build the PDF — opening print instead.');
      window.print();
    }finally{
      document.body.classList.remove('pdf-capturing');
      if(btn){ btn.disabled=false; btn.style.opacity='.55'; }
    }
  }

  // ── GALLERY: swipe, arrows, keyboard, gentle autoplay (redesign) ─────────
  initGallerySwipe();
  (function(){
    const wrap = document.querySelector('.carousel-wrap');
    if(!wrap) return;
    let timer = null;
    const play = () => { stop(); timer = setInterval(()=>{ if(!editMode && document.body.classList.contains('opened')) galNext(); }, 5200); };
    const stop = () => { if(timer){ clearInterval(timer); timer = null; } };
    ['touchstart','mouseenter','focusin'].forEach(ev => wrap.addEventListener(ev, stop, {passive:true}));
    ['mouseleave','focusout'].forEach(ev => wrap.addEventListener(ev, play, {passive:true}));
    wrap.addEventListener('touchend', ()=>setTimeout(play, 4000), {passive:true});
    wrap.addEventListener('keydown', e => { if(e.key==='ArrowRight') galNext(); if(e.key==='ArrowLeft') galPrev(); });
    galUpdate(); play();
  })();

  // ── STICKY SECTION NAV highlight (redesign) ──────────────────────────────
  (function(){
    const links = document.querySelectorAll('#quickNav a');
    if(!links.length || !('IntersectionObserver' in window)) return;
    const map = {};
    links.forEach(a => { const id = a.getAttribute('href').slice(1); const s = document.getElementById(id); if(s) map[id] = a; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if(e.isIntersecting){ links.forEach(l=>l.classList.remove('on')); const a = map[e.target.id]; if(a) a.classList.add('on'); }
    }), {rootMargin:'-45% 0px -50% 0px'});
    Object.keys(map).forEach(id => io.observe(document.getElementById(id)));
    window.addEventListener('scroll', ()=>{
      const nav = document.getElementById('quickNav');
      if(nav) nav.classList.toggle('show', window.scrollY > window.innerHeight * .6);
    }, {passive:true});
  })();

// ── Dashboard access: long-press the footer "E & O" monogram ──
(function(){
  const dg = document.getElementById('dashLongPress');
  if(!dg) return;
  let t = null, fired = false;
  const start = () => { fired = false; t = setTimeout(() => { fired = true; window.location.href = 'dashboard.html'; }, 900); };
  const cancel = () => { if(t){ clearTimeout(t); t = null; } };
  dg.addEventListener('touchstart', start, {passive:true});
  dg.addEventListener('touchend', cancel, {passive:true});
  dg.addEventListener('touchmove', cancel, {passive:true});
  dg.addEventListener('mousedown', start);
  dg.addEventListener('mouseup', cancel);
  dg.addEventListener('mouseleave', cancel);
  dg.addEventListener('contextmenu', e => e.preventDefault());
  // If the long-press fired, swallow the click
  dg.addEventListener('click', e => { if(fired){ e.preventDefault(); fired = false; } });
})();

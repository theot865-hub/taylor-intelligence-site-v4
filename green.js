(() => {
  const nav = document.querySelector('.top-nav');
  const menu = document.querySelector('.m-nav-toggle');
  const compact = matchMedia('(max-width: 1100px)');
  const disclosures = [...nav.querySelectorAll('.nav-disclosure')];
  const closeDisclosures = () => disclosures.forEach(item => { item.open = false; });
  const close = () => { closeDisclosures(); nav.classList.remove('m-open'); menu.classList.remove('is-open'); menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Open menu'); };
  disclosures.forEach(item => item.addEventListener('toggle', () => {
    if (item.open) disclosures.filter(other => other !== item).forEach(other => { other.open = false; });
  }));
  menu.addEventListener('click', event => {
    const open = nav.classList.toggle('m-open'); menu.classList.toggle('is-open',open);
    if (!open) closeDisclosures();
    menu.setAttribute('aria-expanded',String(open)); menu.setAttribute('aria-label',open?'Close menu':'Open menu');
    // Keyboard and assistive activation should land inside the opened menu.
    if (open && event.detail === 0) nav.querySelector(':scope > a')?.focus({preventScroll:true});
  });
  compact.addEventListener('change', close);
  document.addEventListener('focusin', e => {
    if (nav.classList.contains('m-open') && !nav.contains(e.target) && e.target !== menu) close();
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click',close));
  document.addEventListener('click', e => { if (!nav.contains(e.target) && !menu.contains(e.target)) close(); });
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) closeDisclosures(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = disclosures.find(item => item.open);
    if (open) { open.open = false; open.querySelector('summary').focus(); }
    else if (nav.classList.contains('m-open')) { close(); menu.focus(); }
  });
  const background = document.querySelector('.team-background');
  if (background) {
    const clients = document.querySelector('.past-clients');
    const details = clients.querySelector('details');
    const miniatures = clients.querySelector('.client-miniatures');
    const credentials = document.getElementById('credentials');
    const academy = credentials.querySelector('.academy-course');

    // Restore original desktop positions when crossing the layout breakpoint.
    const relocate = (node, destination) => {
      const slot = document.createComment('desktop position');
      node.before(slot);
      return () => compact.matches ? destination.append(node) : slot.after(node);
    };
    const moveBooking = relocate(document.querySelector('.footer-contact a[href^="https://calendar.google.com"]'), document.querySelector('#start .direct'));
    const moveClients = relocate(document.getElementById('clients'), details);
    const moveCourses = relocate(credentials, background);
    const moveAcademy = relocate(document.querySelector('.academy-link a'), academy);

    // Reuse the course titles and the footer's matching verification URLs.
    const courses = [...credentials.querySelectorAll('li[data-issuer]')].map(row => {
      const title = row.querySelector('h2');
      const link = document.querySelector(`.credential-verification [data-issuer="${row.dataset.issuer}"]`).cloneNode();
      link.textContent = title.textContent;
      return () => compact.matches ? title.replaceWith(link) : link.replaceWith(title);
    });

    const revealTarget = () => {
      if (!compact.matches) return;
      if (['#studio', '#start', '#software', '#main-content'].includes(location.hash)) {
        requestAnimationFrame(() => window.scrollTo({top:0, behavior:'instant'}));
      } else if (location.hash === '#clients') {
        details.open = true;
        requestAnimationFrame(() => details.scrollIntoView({block:'start'}));
      } else if (location.hash === '#credentials') {
        requestAnimationFrame(() => credentials.scrollIntoView({block:'start'}));
      }
    };
    const placeBackground = () => {
      background.hidden = clients.hidden = !compact.matches;
      // Source the small marks from the real list so a logo change applies to both.
      if (compact.matches && !miniatures.childElementCount) {
        document.querySelectorAll('#clients img').forEach(image => {
          const mark = image.cloneNode();
          mark.alt = '';
          mark.className = image.parentElement.className;
          miniatures.append(mark);
        });
      }
      moveBooking();
      moveClients();
      moveCourses();
      moveAcademy();
      academy.hidden = !compact.matches;
      courses.forEach(placeTitle => placeTitle());
      revealTarget();
    };
    compact.addEventListener('change', placeBackground);
    window.addEventListener('hashchange', revealTarget);
    placeBackground();
  }
  const player = document.getElementById('film-player');
  if (player) {
    const video = player.querySelector('video');
    const launch = document.getElementById('film');
    const widePoster = video.getAttribute('poster');
    const portrait = video.querySelector('source[media]');
    // Choose at launch so rotation never interrupts a film in progress.
    let playingPortrait;
    launch.addEventListener('click', () => {
      const usePortrait = matchMedia(portrait.media).matches;
      if (playingPortrait !== usePortrait) {
        playingPortrait = usePortrait;
        player.classList.toggle('portrait', usePortrait);
        video.poster = usePortrait ? portrait.dataset.poster : widePoster;
        video.load();
      }
      player.showModal();
      video.play().catch(() => video.focus({preventScroll:true}));
    });
    player.querySelector('.film-close').addEventListener('click', () => player.close());
    player.addEventListener('click', event => {
      if (event.target === player) player.close();
    });
    player.addEventListener('close', () => {
      // A quick reopen can happen before the queued close event fires.
      if (player.open) return;
      video.pause();
      launch.focus({preventScroll:true});
    });
  }
  const route={services:'software',approach:'studio',contact:'start',card:'start'}[location.pathname.split('/').filter(Boolean)[0]];
  if (route && !location.hash) {
    if (background && compact.matches) location.replace('#' + route);
    else requestAnimationFrame(() => document.getElementById(route)?.scrollIntoView());
  }
  const form=document.querySelector('form[data-lead-form]');
  form?.addEventListener('submit',async e=>{
    e.preventDefault(); const button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Sending…';
    form.querySelector('.form-note')?.remove();
    try{
      const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)});
      const result=await response.json();if(!response.ok||result.success!==true)throw new Error('Submission not accepted');
      const note=document.createElement('p');note.className='form-note';note.setAttribute('role','status');note.textContent='Thanks — your message has been sent. We’ll be in touch.';form.replaceWith(note);
    }catch{
      button.disabled=false;button.textContent='Send it';const note=document.createElement('p');note.className='form-note';note.setAttribute('role','alert');note.innerHTML='Your message wasn’t sent. Please try again or email <a href="mailto:theo@taylorintelligence.ai">theo@taylorintelligence.ai</a>.';form.append(note);
    }
  });
})();

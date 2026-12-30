// @ts-check
// Art direction for the fixed 1280 × 800 recording viewport. Copy comes from the catalog's preview configuration.
/** @param {string} file */
const photo = file => `<img alt="" src="../photos/${file}.jpg">`;
/** @param {string} brand @param {string[]} links */
const bar = (brand, links) => `<header><b>${brand}</b><nav>${links.map(x=>`<span>${x}</span>`).join('')}</nav></header>`;
/** @param {string} label */
const action = label => `<strong>${label}&emsp;↗</strong>`;
/** @param {string} name @param {string} text */
const finish = (name,text) => `<footer><small>${name}</small><h2>${text}</h2></footer>`;

/** @param {import('./previews.config.js').EventPage} p */
function event(p) {
  const wedding = p.cta === 'RSVP';
  return `${bar(wedding?'S + R':'▲&emsp;PINE LAKE', ['The plan','Travel',p.cta])}
  <main>${photo(wedding?'wedding':'lodge')}<article>
    <small>${p.kicker}</small>
    <h1>${wedding?p.names.replace('&','<i>&</i>'):'The Delgado<br><i>Family Reunion</i>'}</h1>
    <p>${p.date}&emsp;·&emsp;${p.place}</p>${action(p.cta)}
  </article></main>
  <section class="pair">${photo(wedding?'flowers':'fire')}<div><small>${p.date}</small><h2>${wedding?'The wedding day':'Our weekend'}</h2>
  ${p.schedule.map(x=>`<div class="line"><b>${x.time}</b>${x.what}</div>`).join('')}</div></section>
  <section class="tiles">${p.details.map(x=>`<div><h3>${x.title}</h3><p>${x.text}</p></div>`).join('')}</section>
  <footer>${wedding?photo('barn'):''}<h2>${wedding?'Join us at the farm':'See you at the lake'}</h2>${action(p.cta)}</footer>`;
}

/** @param {import('./previews.config.js').FamilyPage} p */
function family(p) {
  return `${bar('✿&emsp;Little letters',['Milestones','Photo journal','Next up'])}
  <main><article><small>❀&emsp; Our little girl&emsp; ❀</small><h1>${p.title.split(' ')[0]} <i>June</i></h1>
  <p>${p.tagline.replace('. ','.<br>')}</p>${action('Open the journal')}</article>
  <aside>${photo('june')}<em>six months of you ♡</em></aside></main>
  <section><small>Chapter 01&emsp; /&emsp; The first year</small><h2>${p.storyTitle}</h2>
  <div class="tiles">${p.entries.map(x=>`<div><small>${x.date}</small><h3>${x.title}</h3><p>${x.text}</p></div>`).join('')}</div></section>
  <section><h2>${p.galleryTitle}</h2><div class="tiles">${['hand','puppy','boots'].map(photo).join('')}</div></section>
  ${finish(p.noteTitle,p.note)}`;
}

/** @param {boolean} light */
function sculpture(light) {
  const paths = Array.from({length:76},(_,j)=>{
    const a=j*Math.PI/38;
    const x=300+139*Math.cos(a),y=300+132*Math.sin(a);
    return light
      ? `<rect x="135" y="117" width="330" height="366" rx="42" fill="none" stroke="#3424db" stroke-width="3" transform="rotate(${j*1.2} 300 300) translate(${(j-38)*1.9} 0)"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="${72+34*Math.cos(3*a)}" ry="${101+33*Math.sin(3*a)}" transform="rotate(${j*360/76} ${x} ${y})"/>`;
  });
  return `<svg viewBox="0 0 600 600" fill="none" stroke="currentColor" stroke-width="1.8">${paths.join('')}</svg>`;
}

/** @param {string} id @param {import('./previews.config.js').PortfolioPage} p */
function portfolio(id,p) {
  const interiors=id==='atelier', clay=id==='folio', dev=!interiors&&!clay;
  const art=interiors?['house','library','loft','cafe']:['bowls','mugs','vases','clay'];
  const title=interiors?'Atelier <i>Morrow</i>':clay?'Nora <i>Kim</i>':id==='terminal'?'~/jordan<br>_lee<span>▮</span>':'Ada<br>Brooks.';
  return `${bar(interiors?'AM&emsp;/&emsp;Studio':clay?'◒&emsp;Nora Kim':id==='terminal'?'●&emsp;shell / 01':'✳&emsp;AB®',p.nav)}
  <main>${dev?sculpture(id==='monoline'):photo(interiors?'house':'clay')}<article>
  <small>${p.role}</small><h1>${title}</h1><p>${p.intro}</p>${action(interiors?'View projects':clay?'Explore the collection':'Selected work')}</article></main>
  <section><small>01&emsp;/&emsp;${p.nav[0]}</small><h2>${clay?'The collection':interiors?'Selected spaces':'Project index'}</h2>
  <div class="${dev?'index':'gallery'}">${p.projects.map((x,i)=>`<div>${dev?'':photo(art[i])}<div class="line"><small>0${i+1}</small><h3>${x.title}</h3>${x.kind}&emsp;↗</div></div>`).join('')}</div></section>
  <section><small>${interiors?'Approach':'About'}</small><h2>${p.about}</h2></section>${finish('Contact',p.contact)}`;
}

/** @param {import('./previews.config.js').LandingPage} p */
function landing(p) {
  return `${bar('✳ Fernly',p.nav)}<main><article><small>●&emsp;${p.eyebrow}</small><h1>Your week,<br><i>planned</i> in<br>one place.</h1><p>${p.sub}</p>${action(p.cta)}</article>
  <aside><small>Workspace&emsp; /&emsp; Team calendar</small><h3>September&emsp;2026</h3>
  <div class="week">${['Mon 14','Tue 15','Wed 16','Thu 17','Fri 18'].map((day,i)=>`<div>${day}<b style="margin-top:${[32,102,20,150,65][i]}px">${['Planning','Standup','Review','Research','Demo'][i]}<br>↗</b>
  <b>${['Design','Lunch','Sync','Walk','Retro'][i]}</b></div>`).join('')}</div>
  <div class="line">Coming up&emsp; •&emsp; Product review <b>10:30 AM</b></div></aside></main>
  <section class="tiles">${p.features.map(x=>`<div><h3>${x.title}</h3><p>${x.text}</p></div>`).join('')}</section>
  <section><small>How it works</small>${p.steps.map((x,i)=>`<div class="line">0${i+1}<h3>${x}</h3>↗</div>`).join('')}</section>
  <footer><h2>${p.closing}</h2>${action(p.cta)}</footer>`;
}

/** @param {import('./previews.config.js').DashboardPage} p */
function dashboard(p) {
  const ops=p.app==='Control Panel';
  const points=p.series.map((v,i)=>`${i*92},${290-v*3}`).join(' ');
  return `${bar('◈&emsp;'+p.app,[...p.nav,p.user])}
  <section><small>${ops?'●&emsp; Production&emsp; /&emsp; Infrastructure':'Workspace&emsp; /&emsp; Analytics'}</small>
  <h2>${ops?'Service health':'Welcome back, '+p.user}</h2>
  <div class="tiles">${p.kpis.map(x=>`<div>${x.label}<h3>${x.value}</h3><b>${x.change}</b></div>`).join('')}</div>
  <article><b>${ops?'Request volume':'User growth'}</b>&emsp;&emsp; Last 12 weeks
  <svg viewBox="0 0 1012 310"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".55"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
  <polygon points="0,310 ${points} 1012,310" fill="url(#shade)"/>
  <polyline points="${points}" fill="none" stroke="currentColor" stroke-width="4"/>
  ${p.series.map((v,i)=>`<circle cx="${i*92}" cy="${290-v*3}" r="6" fill="currentColor"/>`).join('')}</svg>
  <nav>${p.series.map((_,i)=>`<span>W${i+1}</span>`).join('')}</nav></article>
  <article><h3>${ops?'Deployments':'Customers'}</h3>${p.rows.map(row=>`<div class="line">${row.map(x=>`<span>${x}</span>`).join('')}</div>`).join('')}</article>
  <article><h3>Recent activity</h3>${p.activity.map(x=>`<div class="line"><b>${x.when}</b>${x.what}</div>`).join('')}</article></section>`;
}

/** @param {string} id @param {import('./previews.config.js').PreviewPage} p */
export function edition(id,p) {
  switch (p.layout) {
    case 'event': return event(p);
    case 'family': return family(p);
    case 'portfolio': return portfolio(id,p);
    case 'landing': return landing(p);
    case 'dashboard': return dashboard(p);
  }
}

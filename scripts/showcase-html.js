/* Pre-render the existing carousel slots; no additional interface is created. */
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function selections(source) {
  const match=source.match(/const curatedShowcaseCodes=(\{[\s\S]*?\n  \});/);
  if(!match) throw new Error('Curated carousel selections are missing');
  return JSON.parse(match[1]);
}
function render(items) {
  if(!items.length) throw new Error('Carousel has no records');
  const active=items[0], releases=[...new Set(items.map(item=>item.release))];
  const activation=index=>`onclick="if(window.uapShowcaseActivate)uapShowcaseActivate(event,${index})" onkeydown="if(event.key===' '){event.preventDefault();this.click()}"`;
  return {
    summary:`<a href="${esc(active.url)}">${esc(active.title)}</a>`,
    date:`[${esc(active.date)}]`,
    tabs:releases.map(release=>{const index=items.findIndex(item=>item.release===release),item=items[index];return `<a class="${release===active.release?'active':''}" href="${esc(item.url)}" role="tab" aria-selected="${release===active.release?'true':'false'}" ${activation(index)}><b>${esc(release.toUpperCase())}</b><span>${esc(item.releaseLabel)}</span></a>`;}).join(''),
    track:[-2,-1,0,1,2].map(offset=>{const index=(offset+items.length)%items.length,item=items[index],cls=`showcase-card pos-${offset}${offset===0?' active':''}`;return `<a class="${cls}" href="${esc(item.url)}"${offset===0?'':` role="button" ${activation(index)}`}>${item.imageHtml}</a>`;}).join(''),
    dots:items.map((item,index)=>`<a href="${esc(item.url)}" role="button" class="${index===0?'active':''}" ${activation(index)} aria-label="${esc(item.title)}" title="${esc(item.title)}"></a>`).join('')
  };
}
module.exports={selections,render};

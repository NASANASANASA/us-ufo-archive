/* Source-based search descriptions and HTML reuse of reviewed translation text. */
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();

function shorten(value, limit) {
  const chars = Array.from(normalize(value));
  if (chars.length <= limit) return chars.join('');
  let result = chars.slice(0, limit - 1).join('');
  const sentences = [...result.matchAll(/[。！？]|[.!?](?=\s|$)/g)];
  const sentence = sentences.at(-1);
  if (sentence && sentence.index >= limit * 0.55) return result.slice(0, sentence.index + 1).trimEnd() + '…';
  const boundary = result.lastIndexOf(' ');
  if (boundary >= limit * 0.7) result = result.slice(0, boundary);
  return result.trimEnd() + '…';
}

function sourceDescription(identifier, description, limit = 260) {
  const body = normalize(String(description ?? '').split(/\n\s*\n/).find(part => part.trim()) || '');
  if (!body) return '';
  const prefix = shorten(identifier, 72);
  const available = limit - Array.from(prefix).length - 3;
  return prefix ? `${prefix} — ${shorten(body, available)}` : shorten(body, limit);
}

function fullTextLabels(lang, count) {
  const traditional = lang === 'zh-Hant';
  return {
    link: traditional ? `閱讀中文全文（${count}頁）↓` : `阅读中文全文（${count}页）↓`,
    title: traditional ? '中文全文譯文（逐頁）' : '中文全文译文（逐页）',
    source: traditional ? '官方英文原件' : '官方英文原件',
    page: number => traditional ? `第 ${number} 頁` : `第 ${number} 页`,
    deleted: traditional ? '原文劃去部分' : '原文划去部分'
  };
}

function renderTranslation(data, lang) {
  const translation = data.languages[lang];
  if (!translation) return '';
  const pages = translation.pages;
  if (pages.length !== data.sourcePages || pages.some((page, i) => page.page !== i + 1)) throw new Error('Translation page sequence mismatch');
  const labels = fullTextLabels(lang, data.sourcePages);
  const navigation = pages.map(page => `<a href="#translation-page-${page.page}">${escapeHtml(labels.page(page.page))}</a>`).join('\n');
  const content = pages.map(page => {
    const blocks = page.blocks.map(block => {
      const text = escapeHtml(block.text);
      if (block.type === 'deleted') return `<p class="translation-deleted"><del>${text}</del><small>${escapeHtml(labels.deleted)}</small></p>`;
      if (!['p','list'].includes(block.type)) throw new Error(`Unsupported translation block: ${block.type}`);
      return `<p${block.type === 'list' ? ' class="translation-list-item"' : ''} data-translation-block="${block.type}">${text}</p>`;
    }).join('\n');
    const notes = page.notes?.length ? `<aside class="translation-notes"><h4>${escapeHtml(translation.notesLabel)}</h4><ul>${page.notes.map(note => `<li>${escapeHtml(note)}</li>`).join('')}</ul></aside>` : '';
    return `<section id="translation-page-${page.page}" class="translation-page" data-translation-page="${page.page}"><h3>${escapeHtml(labels.page(page.page))}</h3>${page.heading ? `<h4>${escapeHtml(page.heading)}</h4>` : ''}${page.date ? `<p>${escapeHtml(page.date)}</p>` : ''}${page.status ? `<p><strong>${escapeHtml(page.status)}</strong></p>` : ''}${blocks}${notes}</section>`;
  }).join('\n');
  return `<section id="record-full-text" class="static-panel record-full-text" lang="${escapeHtml(lang)}" data-full-text-record="${escapeHtml(data.recordCode)}"><h2>${escapeHtml(labels.title)}</h2><p class="translation-notice">${escapeHtml(translation.notice)}</p><p><a href="${escapeHtml(data.officialUrl)}" target="_blank" rel="noopener">${escapeHtml(labels.source)} ↗</a></p><nav class="translation-page-nav" aria-label="${escapeHtml(labels.title)}">${navigation}</nav>${content}</section>`;
}

module.exports = {sourceDescription, renderTranslation, fullTextLabels};

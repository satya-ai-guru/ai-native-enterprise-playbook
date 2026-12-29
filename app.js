/* ==========================================================================
   THE AI-NATIVE ENTERPRISE (Second Edition) — Main Application Controller
   Author: Satya Gunampalli · Interactive Executive Playbook
   ========================================================================== */

import { renderChapterTool } from './widgets.js';
import { renderChapterQuiz, getBookMasteryStats } from './quiz.js';

const READ_KEY = 'aine_read_chapters_v2';
const FONT_KEY = 'aine_large_font_v1';

const state = {
  book: null,
  view: 'overview',        // overview | chapter | tools | resources | cases | quotes | roadmap | editorial
  chapterNum: 1,
  chapterTab: 'narrative', // narrative | tool | quiz | resources | deliverable | cases_data | visuals
  readChapters: new Set(),
  caseFilter: { q: '', part: 'all', type: 'all' },
  quoteFilter: { q: '', kind: 'verified', chapter: 'all' },
  resFilter: { q: '', kind: 'all', chapter: 'all' },
  chResKind: 'all',
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2400);
}

function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
    state.readChapters = new Set(saved);
    if (localStorage.getItem(FONT_KEY) === '1') {
      document.body.classList.add('large-text');
      document.getElementById('btn-font-toggle')?.classList.add('active');
    }
  } catch { /* ignore */ }
}

function toggleChapterRead(num) {
  if (state.readChapters.has(num)) state.readChapters.delete(num);
  else state.readChapters.add(num);
  try { localStorage.setItem(READ_KEY, JSON.stringify([...state.readChapters])); } catch { /* ignore */ }
  renderSidebar();
  if (state.view === 'chapter' && state.chapterNum === num) {
    const btn = document.getElementById('btn-mark-read');
    if (btn) {
      const isRead = state.readChapters.has(num);
      btn.classList.toggle('is-read', isRead);
      btn.textContent = isRead ? '✓ Chapter Completed' : 'Mark Read';
    }
  }
}

/* --------------------------------------------------------------------------
   ROUTING & NAVIGATION
   -------------------------------------------------------------------------- */
function navigate(view, chapterNum = state.chapterNum, chapterTab = 'narrative', pushHash = true) {
  state.view = view;
  if (chapterNum) state.chapterNum = Number(chapterNum);
  if (chapterTab) state.chapterTab = chapterTab;

  if (pushHash) {
    let hash = `#${view}`;
    if (view === 'chapter') hash = `#chapter/${state.chapterNum}/${state.chapterTab}`;
    if (window.location.hash !== hash) window.location.hash = hash;
  }

  closeMobileSidebar();
  updateNavPills();
  renderSidebar();
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function parseHash() {
  const h = (window.location.hash || '#overview').replace(/^#/, '');
  const parts = h.split('/');
  const v = parts[0] || 'overview';
  if (v === 'chapter') {
    const n = Math.max(1, Math.min(12, Number(parts[1]) || 1));
    let tab = parts[2] || 'narrative';
    if (tab === 'cases' || tab === 'research') tab = 'cases_data';
    navigate('chapter', n, tab, false);
  } else if (['overview', 'tools', 'resources', 'cases', 'quotes', 'roadmap', 'editorial'].includes(v)) {
    navigate(v, state.chapterNum, state.chapterTab, false);
  } else {
    navigate('overview', 1, 'narrative', false);
  }
}

function updateNavPills() {
  document.querySelectorAll('.nav-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === state.view);
  });
}

/* --------------------------------------------------------------------------
   LEFT EXECUTIVE TABLE OF CONTENTS RAIL
   -------------------------------------------------------------------------- */
function renderSidebar() {
  if (!state.book) return;
  const tocEl = document.getElementById('rail-toc');
  const readCount = state.readChapters.size;
  document.getElementById('rail-progress-text').textContent = `${readCount} / 12 Read`;
  document.getElementById('rail-progress-fill').style.width = `${Math.round((readCount / 12) * 100)}%`;
  document.getElementById('rail-quotes-count').textContent = `${state.book.meta.total_verified_quotes + state.book.meta.total_pull_quotes}`;
  document.getElementById('rail-resources-count').textContent = `${state.book.meta.total_resources || 144}`;

  tocEl.innerHTML = state.book.parts.map(part => {
    const chs = part.chapters.map(n => state.book.chapters[n - 1]);
    return `
      <div class="rail-part-group">
        <div class="rail-part-label">${esc(part.roman)} · ${esc(part.title)}</div>
        ${chs.map(c => {
          const isActive = state.view === 'chapter' && state.chapterNum === c.number;
          const isRead = state.readChapters.has(c.number);
          const shortTitle = c.title.split('—')[0].trim();
          return `
            <button class="rail-chapter-btn ${isActive ? 'active' : ''}" data-open-ch="${c.number}" title="${esc(c.title)}">
              <span class="rail-ch-num">${String(c.number).padStart(2, '0')}</span>
              <span class="rail-ch-title">${esc(shortTitle)}</span>
              ${isRead ? '<span class="rail-ch-check" aria-label="Read">✓</span>' : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;
  }).join('');

  tocEl.querySelectorAll('[data-open-ch]').forEach(btn => {
    btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.openCh), 'narrative'));
  });
}

/* --------------------------------------------------------------------------
   MAIN VIEW ROUTER
   -------------------------------------------------------------------------- */
function renderCurrentView() {
  const main = document.getElementById('main-content');
  if (!state.book) return;

  if (state.view === 'overview') renderOverview(main);
  else if (state.view === 'chapter') renderChapterView(main);
  else if (state.view === 'tools') renderToolsDirectory(main);
  else if (state.view === 'resources') renderResourcesHub(main);
  else if (state.view === 'cases') renderCaseStudiesLibrary(main);
  else if (state.view === 'quotes') renderQuotesLibrary(main);
  else if (state.view === 'roadmap') renderMasterRoadmap(main);
  else if (state.view === 'editorial') renderEditorialReviewView(main);
}

/* --------------------------------------------------------------------------
   VIEW 1: EXECUTIVE COVER PAGE & BOOK OVERVIEW
   -------------------------------------------------------------------------- */
function renderOverview(main) {
  const b = state.book;
  const author = b.author || {};
  const houses = b.editorial_review?.publishing_houses || [];
  const mastery = getBookMasteryStats(b.chapters);
  document.title = 'The AI-Native Enterprise by Satya Gunampalli — Second Edition';

  main.innerHTML = `
    <div class="view-container">
      <!-- Luxury Hardcover Book Cover Stage -->
      <section class="cover-stage">
        <div class="hardcover-wrap">
          <button class="hardcover-book" data-lightbox-src="${esc(author.cover_image)}" data-lightbox-cap="The AI-Native Enterprise (Second Edition) by Satya Gunampalli — Hardcover Cover">
            <img src="${esc(author.cover_image)}" alt="The AI-Native Enterprise hardcover book cover featuring Satya Gunampalli" />
          </button>
          <span class="cover-caption-hint">Click cover to inspect full jacket</span>
        </div>

        <div class="cover-right">
          <div class="hero-kicker">Revised Second Edition · 5-House Editorial Board Upgraded</div>
          <h1 class="hero-title">The AI-Native Enterprise</h1>
          <p class="hero-subtitle">An Executive Playbook for Rebuilding Your Organization — moving beyond bolt-on software toward twelve enduring laws of AI-native advantage.</p>

          <div class="author-byline-bar">
            <img src="${esc(author.photo)}" alt="${esc(author.name)}" />
            <div>
              <div class="author-byline-name">${esc(author.name)}</div>
              <div class="author-byline-meta">
                ${esc(author.role)} ·
                <a href="${esc(author.profile_url)}" target="_blank" rel="noopener noreferrer">Executive Profile ↗</a> ·
                <a href="mailto:${esc(author.email)}">${esc(author.email)}</a>
              </div>
            </div>
          </div>

          <div class="hero-actions">
            <button class="btn-primary" id="hero-start-reading">Read Chapter 01 →</button>
            <button class="btn-secondary-on-dark" id="hero-open-pdfs">Download Chapter PDFs</button>
            <button class="btn-secondary-on-dark" id="hero-open-editorial">5-House Editorial Review</button>
            <button class="btn-secondary-on-dark" id="hero-open-roadmap">12-Month Roadmap</button>
          </div>

          <div class="hero-metrics">
            <div>
              <span class="hero-metric-val">${(b.meta.manuscript_words / 1000).toFixed(1)}K</span>
              <span class="hero-metric-lbl">2nd Ed. Words</span>
            </div>
            <div>
              <span class="hero-metric-val">${b.meta.total_resources || 144}</span>
              <span class="hero-metric-lbl">Videos &amp; Papers</span>
            </div>
            <div>
              <span class="hero-metric-val">${b.meta.total_questions || 72}</span>
              <span class="hero-metric-lbl">Exec Questions</span>
            </div>
            <div>
              <span class="hero-metric-val">${mastery.mastered}/${mastery.totalScored}</span>
              <span class="hero-metric-lbl">Quiz Mastery</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 5-Publishing-House Editorial Board Strip -->
      ${houses.length ? `
        <div class="section-header">
          <div>
            <div class="section-kicker">Peer-Reviewed Second Edition</div>
            <h2 class="section-title">Audited by Five Publishing-House Editorial Lenses</h2>
            <p class="section-desc">Every chapter was rewritten against forensic critiques from five publishing-house personas—introducing 12 proprietary laws, global regulated enterprise cases, and zero cross-chapter repetition.</p>
          </div>
          <button class="btn-outline" id="ov-go-editorial">Read Full 5-House Critique →</button>
        </div>
        <div class="houses-ribbon">
          ${houses.map(h => `
            <button class="house-mini-card" data-open-editorial="1">
              <div class="house-mini-name">${esc(h.house)}</div>
              <div class="house-mini-lens">${esc(h.lens)}</div>
              <span class="house-mini-score">Pre: ${esc(h.rating)} → 2nd Ed. ✓</span>
            </button>
          `).join('')}
        </div>
      ` : ''}

      <!-- Executive Role-Based Fast Entry -->
      <div class="section-header">
        <div>
          <div class="section-kicker">Navigate by C-Suite Mandate</div>
          <h2 class="section-title">Where Should Your Leadership Team Start?</h2>
        </div>
      </div>
      <div class="role-strip">
        <button class="role-card" data-jump-ch="1" data-jump-tab="tool">
          <div class="role-tag">CEO &amp; Board Directors</div>
          <h3>Diagnose &amp; Model from the Top</h3>
          <p>Run the AI Maturity Audit (Ch. 1), launch the 30-Day CEO Immersion Plan (Ch. 2), and set the 12-Month Board Roadmap (Ch. 12).</p>
        </button>
        <button class="role-card" data-jump-ch="3" data-jump-tab="tool">
          <div class="role-tag">COO &amp; BU Presidents</div>
          <h3>Flatten &amp; Empower Mini-CEO DRIs</h3>
          <p>Stress-test management relay layers for the Elastic Span (Ch. 3) and charter single-threaded DRIs with outcome incentives (Ch. 4).</p>
        </button>
        <button class="role-card" data-jump-ch="5" data-jump-tab="tool">
          <div class="role-tag">CTO, CISO &amp; Legal</div>
          <h3>Map Autonomy &amp; Prevent Atrophy</h3>
          <p>Tier workflows across the Risk &amp; Autonomy Matrix (Ch. 5), deploy the AI Transparency Charter (Ch. 9), and enforce 5-Gate Rigor (Ch. 10).</p>
        </button>
        <button class="role-card" data-jump-ch="6" data-jump-tab="tool">
          <div class="role-tag">CHRO &amp; Talent Leaders</div>
          <h3>Reskill, Re-Hire &amp; Rebuild Pipeline</h3>
          <p>Deploy the Mobility Dividend Pledge (Ch. 6), AI-Era Hiring Rubric (Ch. 7), and 12-Month Apprenticeship Guild (Ch. 8).</p>
        </button>
      </div>

      <!-- Complete 4-Part Book Map -->
      <div class="section-header">
        <div>
          <div class="section-kicker">Complete Book Architecture · Second Edition</div>
          <h2 class="section-title">Four Parts, Twelve Chapters &amp; Twelve Proprietary Laws</h2>
          <p class="section-desc">Each chapter pairs a rewritten narrative with a downloadable PDF, interactive executive tool, boardroom quiz &amp; reflection workbook, 12 verified YouTube/blog/white-paper links, and high-res diagrams.</p>
        </div>
      </div>

      ${b.parts.map(part => `
        <section class="part-block">
          <div class="part-block-head">
            <span class="part-roman">${esc(part.roman)}</span>
            <h3 class="part-heading">${esc(part.title)}</h3>
          </div>
          <p class="part-summary">${esc(part.summary)}</p>
          <div class="chapter-grid">
            ${part.chapters.map(n => {
              const ch = b.chapters[n - 1];
              const law = ch.coined_concept?.name || ch.deliverable_name;
              return `
                <article class="chapter-card" data-open-ch="${ch.number}">
                  <div class="chapter-card-thumb">
                    <img src="${esc(ch.hero_image)}" alt="Chapter ${ch.number} editorial artwork" />
                    <span class="chapter-card-num">CHAPTER ${String(ch.number).padStart(2, '0')} · PDF ↓</span>
                  </div>
                  <div class="chapter-card-body">
                    <h4 class="chapter-card-title">${esc(ch.title)}</h4>
                    <p class="chapter-card-thesis">${esc(ch.core_thesis)}</p>
                    <div class="chapter-card-meta">
                      <span class="chapter-card-deliv" title="${esc(law)}">★ ${esc(law)}</span>
                      <span>${ch.read_minutes} min · 12 Media</span>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      `).join('')}
    </div>
  `;

  main.querySelector('#hero-start-reading').addEventListener('click', () => navigate('chapter', 1, 'narrative'));
  main.querySelector('#hero-open-pdfs').addEventListener('click', () => navigate('resources'));
  main.querySelector('#hero-open-editorial').addEventListener('click', () => navigate('editorial'));
  main.querySelector('#hero-open-roadmap').addEventListener('click', () => navigate('roadmap'));
  main.querySelector('#ov-go-editorial')?.addEventListener('click', () => navigate('editorial'));
  main.querySelectorAll('[data-open-editorial]').forEach(el => el.addEventListener('click', () => navigate('editorial')));
  main.querySelectorAll('[data-jump-ch]').forEach(el => el.addEventListener('click', () => navigate('chapter', Number(el.dataset.jumpCh), el.dataset.jumpTab)));
  main.querySelectorAll('[data-open-ch]').forEach(el => el.addEventListener('click', () => navigate('chapter', Number(el.dataset.openCh), 'narrative')));
  wireLightboxes(main);
}

/* --------------------------------------------------------------------------
   VIEW 2: CHAPTER READER (7 CLEAN TABS + DIRECT PDF DOWNLOAD)
   -------------------------------------------------------------------------- */
function renderChapterView(main) {
  const ch = state.book.chapters[state.chapterNum - 1];
  if (!ch) return navigate('overview');
  const full = state.book.chapter_contents?.[ch.key];
  if (!full) return navigate('overview');

  document.title = `Ch. ${ch.number}: ${ch.title} — The AI-Native Enterprise`;
  const isRead = state.readChapters.has(ch.number);
  const prevCh = ch.number > 1 ? state.book.chapters[ch.number - 2] : null;
  const nextCh = ch.number < 12 ? state.book.chapters[ch.number] : null;
  const resCount = (ch.resources?.youtube_videos?.length || 0) + (ch.resources?.blogs_and_essays?.length || 0) + (ch.resources?.white_papers?.length || 0);

  const tabs = [
    { id: 'narrative', label: 'Narrative' },
    { id: 'tool', label: 'Interactive Tool' },
    { id: 'quiz', label: 'Quiz & Reflect' },
    { id: 'resources', label: `Resources (${resCount})` },
    { id: 'deliverable', label: 'Playbook' },
    { id: 'cases_data', label: 'Cases & Data' },
    { id: 'visuals', label: 'Visuals & Quotes' },
  ];

  main.innerHTML = `
    <div class="view-container">
      <section class="chapter-hero-banner">
        <div class="chapter-hero-text">
          <div class="chapter-kicker">${esc(ch.part_roman)} · ${esc(ch.part_title)} · Chapter ${String(ch.number).padStart(2, '0')} · 2nd Ed.</div>
          <h1 class="chapter-h1">${esc(ch.title)}</h1>
          <p class="chapter-thesis-box">${esc(ch.core_thesis)}</p>
          <div class="chapter-meta-row">
            <span>${ch.word_count.toLocaleString()} words · ${ch.read_minutes} min</span>
            <span>·</span>
            <a class="ch-pdf-btn" href="${esc(ch.pdf_url)}" download="${esc(ch.pdf_filename)}">Download PDF (${ch.pdf_size_mb} MB) ↓</a>
            <button id="btn-mark-read" class="mark-read-btn ${isRead ? 'is-read' : ''}">
              ${isRead ? '✓ Chapter Completed' : 'Mark Read'}
            </button>
            <a href="${esc(ch.drive_folder_url)}" target="_blank" rel="noopener noreferrer">Drive Folder ↗</a>
          </div>
        </div>
        <div class="chapter-hero-img" data-lightbox-src="${esc(ch.hero_image)}" data-lightbox-cap="Chapter ${ch.number} Editorial Artwork — ${esc(ch.title)}">
          <img src="${esc(ch.hero_image)}" alt="Chapter ${ch.number} hero illustration" />
        </div>
      </section>

      <div class="chapter-tabs-bar">
        <div class="chapter-tabs" role="tablist">
          ${tabs.map(t => `
            <button class="ch-tab-btn ${state.chapterTab === t.id ? 'active' : ''}" role="tab" aria-selected="${state.chapterTab === t.id}" data-tab="${t.id}">
              ${esc(t.label)}
            </button>
          `).join('')}
        </div>
      </div>

      <div id="chapter-tab-panel"></div>

      <nav class="chapter-footer-nav" aria-label="Chapter pagination">
        ${prevCh ? `
          <button class="footer-nav-card prev" data-go-ch="${prevCh.number}">
            <div class="footer-nav-dir">← Previous Chapter</div>
            <div class="footer-nav-title">Ch. ${String(prevCh.number).padStart(2, '0')} · ${esc(prevCh.title)}</div>
          </button>
        ` : '<div></div>'}
        ${nextCh ? `
          <button class="footer-nav-card next" data-go-ch="${nextCh.number}">
            <div class="footer-nav-dir">Next Chapter →</div>
            <div class="footer-nav-title">Ch. ${String(nextCh.number).padStart(2, '0')} · ${esc(nextCh.title)}</div>
          </button>
        ` : `
          <button class="footer-nav-card next" id="footer-go-roadmap">
            <div class="footer-nav-dir">Board Execution →</div>
            <div class="footer-nav-title">View 12-Month Master Roadmap</div>
          </button>
        `}
      </nav>
    </div>
  `;

  main.querySelectorAll('.ch-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => navigate('chapter', ch.number, btn.dataset.tab));
  });
  main.querySelector('#btn-mark-read').addEventListener('click', () => toggleChapterRead(ch.number));
  main.querySelectorAll('[data-go-ch]').forEach(btn => {
    btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.goCh), 'narrative'));
  });
  main.querySelector('#footer-go-roadmap')?.addEventListener('click', () => navigate('roadmap'));
  wireLightboxes(main);

  renderChapterTabPanel(main.querySelector('#chapter-tab-panel'), ch, full);
}

function renderResourceCardHTML(r, showChapter = false) {
  const kindMap = {
    youtube: { cls: 'youtube', label: '▶ YouTube Video', cta: 'Watch on YouTube ↗', desc: r.why_watch || r.summary || '' },
    blog: { cls: 'blog', label: 'Essay / Blog', cta: 'Read Article ↗', desc: r.summary || r.why_watch || '' },
    paper: { cls: 'paper', label: 'White Paper / Report', cta: 'Open Research ↗', desc: r.key_takeaway || r.summary || '' },
  };
  const m = kindMap[r.kind] || kindMap.blog;
  const srcLine = [r.speaker || r.author, r.channel || r.source, r.year].filter(Boolean).join(' · ');

  return `
    <a class="resource-card" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
      <div class="case-card-top">
        <span class="res-badge ${m.cls}">${m.label}</span>
        ${showChapter ? `<span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);">Ch. ${String(r.chapter_number).padStart(2, '0')}</span>` : ''}
      </div>
      <h4 class="res-title">${esc(r.title)}</h4>
      <div class="res-source">${esc(srcLine)}</div>
      <p class="res-desc">${esc(m.desc)}</p>
      <div class="res-cta">${m.cta}</div>
    </a>
  `;
}

function renderChapterTabPanel(panel, ch, full) {
  const tab = state.chapterTab;

  if (tab === 'narrative') {
    const topStats = ch.key_stats.slice(0, 4);
    const coined = ch.coined_concept;
    panel.innerHTML = `
      ${coined?.name ? `
        <div class="coined-law-banner">
          <div>
            <div class="coined-law-kicker">Chapter ${String(ch.number).padStart(2, '0')} Signature Law · Second Edition</div>
            <h3 class="coined-law-name">${esc(coined.name)}</h3>
            <p class="coined-law-def">${esc(coined.definition)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-self:center;">
            <button class="btn-primary-dark" id="banner-quiz-btn">Take Chapter Quiz →</button>
            <button class="btn-outline" id="banner-res-btn">12 Curated Resources</button>
          </div>
        </div>
      ` : ''}

      ${topStats.length ? `
        <div class="stats-ribbon">
          ${topStats.map(s => `
            <div class="stat-tile">
              <div class="stat-tile-val">${esc(s.metric)}</div>
              <div class="stat-tile-lbl">${esc(s.label)}</div>
              <div class="stat-tile-src">${esc(s.source)}${s.year ? ` (${esc(s.year)})` : ''}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="narrative-layout">
        <article class="prose-sheet">
          <div class="prose">${full.narrative_html}</div>
        </article>
        <aside class="in-page-toc">
          ${full.narrative_toc?.length ? `
            <div class="in-page-toc-title">In This Chapter</div>
            ${full.narrative_toc.map(h => `<a href="#${esc(h.id)}" data-scroll-id="${esc(h.id)}">${esc(h.title)}</a>`).join('')}
          ` : ''}
          <div class="in-page-cta">
            <h4>Executive Challenge</h4>
            <p>Answer 4 boardroom scenarios &amp; 2 offsite reflection prompts for this chapter.</p>
            <button class="btn-primary-dark" id="toc-launch-quiz" style="width:100%;justify-content:center;">Open Quiz &amp; Reflect →</button>
          </div>
          <div class="in-page-cta" style="margin-top:12px;">
            <h4>Interactive Toolkit</h4>
            <p>Apply <strong>${esc(ch.tool_title)}</strong> with your own org numbers.</p>
            <button class="btn-outline" id="toc-launch-tool" style="width:100%;justify-content:center;">Launch Tool</button>
          </div>
          <div class="in-page-cta" style="margin-top:12px;">
            <h4>Offline Board Packet</h4>
            <p>Download the typeset PDF including diagrams, questions, and citations.</p>
            <a class="pdf-dl-link" href="${esc(ch.pdf_url)}" download="${esc(ch.pdf_filename)}" style="width:100%;">Download PDF (${ch.pdf_size_mb} MB) ↓</a>
          </div>
        </aside>
      </div>
    `;
    panel.querySelectorAll('[data-scroll-id]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        document.getElementById(a.dataset.scrollId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    panel.querySelector('#banner-quiz-btn')?.addEventListener('click', () => navigate('chapter', ch.number, 'quiz'));
    panel.querySelector('#banner-res-btn')?.addEventListener('click', () => navigate('chapter', ch.number, 'resources'));
    panel.querySelector('#toc-launch-quiz')?.addEventListener('click', () => navigate('chapter', ch.number, 'quiz'));
    panel.querySelector('#toc-launch-tool')?.addEventListener('click', () => navigate('chapter', ch.number, 'tool'));
    return;
  }

  if (tab === 'tool') {
    renderChapterTool(panel, ch, { showToast, openChapter: (n, t) => navigate('chapter', n, t) });
    return;
  }

  if (tab === 'quiz') {
    renderChapterQuiz(panel, ch, { showToast });
    return;
  }

  if (tab === 'resources') {
    const yt = (ch.resources?.youtube_videos || []).map(x => ({ ...x, kind: 'youtube' }));
    const bl = (ch.resources?.blogs_and_essays || []).map(x => ({ ...x, kind: 'blog' }));
    const wp = (ch.resources?.white_papers || []).map(x => ({ ...x, kind: 'paper' }));
    const all = [...yt, ...bl, ...wp];
    const shown = state.chResKind === 'all' ? all : all.filter(x => x.kind === state.chResKind);

    panel.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-kicker">Verified Deep-Research Companion</div>
          <h2 class="section-title" style="font-size:1.55rem;">Chapter ${String(ch.number).padStart(2, '0')} Multimedia Resources (${all.length})</h2>
          <p class="section-desc">Curated, verified YouTube talks, executive essays, and empirical white papers selected to deepen your team's discussion of this chapter.</p>
        </div>
        <a class="btn-primary-dark" href="${esc(ch.pdf_url)}" download="${esc(ch.pdf_filename)}" style="text-decoration:none;">Download Chapter PDF ↓</a>
      </div>

      <div class="filter-bar">
        <button class="filter-chip ${state.chResKind === 'all' ? 'active' : ''}" data-chres="all">All Resources (${all.length})</button>
        <button class="filter-chip ${state.chResKind === 'youtube' ? 'active' : ''}" data-chres="youtube">▶ YouTube Videos (${yt.length})</button>
        <button class="filter-chip ${state.chResKind === 'blog' ? 'active' : ''}" data-chres="blog">Blogs &amp; Essays (${bl.length})</button>
        <button class="filter-chip ${state.chResKind === 'paper' ? 'active' : ''}" data-chres="paper">White Papers (${wp.length})</button>
      </div>

      <div class="resources-grid">
        ${shown.map(r => renderResourceCardHTML(r, false)).join('')}
      </div>
    `;
    panel.querySelectorAll('[data-chres]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.chResKind = btn.dataset.chres;
        renderChapterTabPanel(panel, ch, full);
      });
    });
    return;
  }

  if (tab === 'deliverable') {
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="section-kicker">Board-Ready Executive Playbook</div>
          <h2 class="section-title" style="font-size:1.55rem;">${esc(ch.deliverable_name)}</h2>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-primary-dark" id="deliv-open-tool">Launch Interactive Version</button>
          <a class="btn-outline" href="${esc(ch.pdf_url)}" download="${esc(ch.pdf_filename)}" style="text-decoration:none;">Download Chapter PDF ↓</a>
          <button class="btn-outline" id="deliv-print">Print View</button>
        </div>
      </div>
      <article class="prose-sheet">
        <div class="prose" style="max-width:none;">${full.deliverable_html}</div>
      </article>
    `;
    panel.querySelector('#deliv-open-tool').addEventListener('click', () => navigate('chapter', ch.number, 'tool'));
    panel.querySelector('#deliv-print').addEventListener('click', () => window.print());
    return;
  }

  if (tab === 'cases_data') {
    panel.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-kicker">Real-World Enterprise Evidence</div>
          <h2 class="section-title" style="font-size:1.5rem;">Chapter ${String(ch.number).padStart(2, '0')} Case Studies (${ch.case_studies.length})</h2>
        </div>
      </div>
      <div class="cases-grid">
        ${ch.case_studies.map(c => renderCaseCardHTML(c, false)).join('')}
      </div>
      <div class="section-header" style="margin-top:26px;">
        <div>
          <div class="section-kicker">Empirical Evidence Bank</div>
          <h2 class="section-title" style="font-size:1.5rem;">Verified Research Dossier &amp; Deep-Dive Cases</h2>
        </div>
      </div>
      <article class="prose-sheet" style="margin-bottom:24px;">
        <div class="prose" style="max-width:none;">${full.research_html}</div>
      </article>
      <article class="prose-sheet">
        <div class="prose" style="max-width:none;">${full.case_studies_html}</div>
      </article>
    `;
    return;
  }

  if (tab === 'visuals') {
    panel.innerHTML = `
      <div class="section-header">
        <div>
          <div class="section-kicker">Executive Framework Diagrams</div>
          <h2 class="section-title" style="font-size:1.5rem;">High-Resolution Blueprints (Click to Zoom)</h2>
        </div>
      </div>
      <div class="diagrams-grid">
        ${ch.diagrams.map((d, idx) => `
          <figure class="diagram-figure">
            <button class="diagram-img-btn" data-lightbox-src="${esc(d.src)}" data-lightbox-cap="Chapter ${ch.number} — Figure ${idx + 1}: ${esc(d.label)}">
              <img src="${esc(d.src)}" alt="${esc(d.label)}" />
            </button>
            <figcaption class="diagram-figcaption">
              <span>Figure ${ch.number}.${idx + 1} — ${esc(d.label)}</span>
              <span class="zoom-hint">Inspect Full Resolution ↗</span>
            </figcaption>
          </figure>
        `).join('')}
      </div>

      <div class="section-header">
        <div>
          <div class="section-kicker">Key Aphorisms for Board Decks</div>
          <h2 class="section-title" style="font-size:1.5rem;">Original Book Pull-Quotes</h2>
        </div>
      </div>
      <div class="quotes-grid">
        ${ch.pull_quotes.map(q => `
          <div class="quote-card pull-quote">
            <p class="quote-text">“${esc(q)}”</p>
            <div class="quote-foot">
              <div>
                <div class="quote-author">Satya Gunampalli · The AI-Native Enterprise</div>
                <div class="quote-role">Chapter ${String(ch.number).padStart(2, '0')} Pull-Quote</div>
              </div>
              <button class="copy-quote-btn" data-copy="${esc(q)}">Copy</button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section-header">
        <div>
          <div class="section-kicker">Primary-Source Evidence</div>
          <h2 class="section-title" style="font-size:1.5rem;">Verified Executive &amp; Academic Quotes (${ch.verified_quotes.length})</h2>
        </div>
      </div>
      <div class="quotes-grid">
        ${ch.verified_quotes.map(q => `
          <div class="quote-card">
            <p class="quote-text">“${esc(q.quote)}”</p>
            <div class="quote-foot">
              <div>
                <div class="quote-author">${esc(q.speaker)}</div>
                <div class="quote-role">${esc(q.title)}${q.source ? ` · ${esc(q.source)}` : ''}${q.year ? ` (${esc(q.year)})` : ''}</div>
              </div>
              <button class="copy-quote-btn" data-copy="“${esc(q.quote)}” — ${esc(q.speaker)}">Copy</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    wireLightboxes(panel);
    wireCopyButtons(panel);
  }
}

/* --------------------------------------------------------------------------
   VIEW 3: INTERACTIVE TOOLS & QUIZZES DIRECTORY
   -------------------------------------------------------------------------- */
function renderToolsDirectory(main) {
  document.title = 'Interactive Tools & Executive Quizzes — The AI-Native Enterprise';
  const mastery = getBookMasteryStats(state.book.chapters);

  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">C-Suite Strategy &amp; Diagnostic Suite · Quiz Mastery: ${mastery.mastered}/${mastery.totalScored}</div>
          <h1 class="section-title" style="font-size:2.1rem;">12 Interactive Executive Tools &amp; Boardroom Quizzes</h1>
          <p class="section-desc">Every chapter includes both a live diagnostic/simulator tool and an interactive 6-question boardroom challenge &amp; reflection notebook.</p>
        </div>
      </div>
      <div class="tools-directory-grid">
        ${state.book.chapters.map(ch => `
          <article class="tool-dir-card">
            <div class="tool-dir-meta">${esc(ch.part_roman)} · Chapter ${String(ch.number).padStart(2, '0')}</div>
            <h3>${esc(ch.tool_title)}</h3>
            <p>${esc(ch.coined_concept?.name ? `Law: ${ch.coined_concept.name} — ` : '')}${esc(ch.core_thesis)}</p>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button class="btn-primary-dark" data-launch-tool="${ch.number}" style="flex:1;justify-content:center;padding:8px 10px;font-size:0.78rem;">Open Tool →</button>
              <button class="btn-outline" data-launch-quiz="${ch.number}" style="flex:1;justify-content:center;padding:8px 10px;font-size:0.78rem;">Quiz &amp; Reflect</button>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `;
  main.querySelectorAll('[data-launch-tool]').forEach(el => el.addEventListener('click', () => navigate('chapter', Number(el.dataset.launchTool), 'tool')));
  main.querySelectorAll('[data-launch-quiz]').forEach(el => el.addEventListener('click', () => navigate('chapter', Number(el.dataset.launchQuiz), 'quiz')));
}

/* --------------------------------------------------------------------------
   VIEW 4: DOWNLOADABLE PDFs & 144-RESOURCE MULTIMEDIA HUB
   -------------------------------------------------------------------------- */
function renderResourcesHub(main) {
  document.title = 'Downloadable Chapter PDFs & Curated Media — The AI-Native Enterprise';
  const f = state.resFilter;
  const q = f.q.toLowerCase().trim();
  const allRes = state.book.all_resources || [];

  const filtered = allRes.filter(r => {
    if (f.kind !== 'all' && r.kind !== f.kind) return false;
    if (f.chapter !== 'all' && String(r.chapter_number) !== f.chapter) return false;
    if (q) {
      const hay = `${r.title} ${r.speaker || ''} ${r.author || ''} ${r.channel || ''} ${r.source || ''} ${r.why_watch || ''} ${r.summary || ''} ${r.key_takeaway || ''} ${r.chapter_title}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">Typeset Executive Editions · Ready for Board Packets</div>
          <h1 class="section-title" style="font-size:2.1rem;">Downloadable Chapter PDFs (All 12 Chapters)</h1>
          <p class="section-desc">Each print-typeset PDF includes the chapter cover sheet with Satya Gunampalli's author edition branding, the full Second Edition manuscript, embedded framework diagrams, reflection questions, and verified citations.</p>
        </div>
      </div>

      <div class="pdf-shelf">
        ${state.book.chapters.map(ch => `
          <article class="pdf-card">
            <div class="pdf-card-head">
              <span>CHAPTER ${String(ch.number).padStart(2, '0')} · ${esc(ch.part_roman)}</span>
              <span>${ch.pdf_size_mb} MB PDF</span>
            </div>
            <h3 class="pdf-card-title">${esc(ch.title)}</h3>
            <div class="pdf-card-law">${esc(ch.coined_concept?.name || ch.deliverable_name)}</div>
            <div class="pdf-card-actions">
              <a class="pdf-dl-link" href="${esc(ch.pdf_url)}" download="${esc(ch.pdf_filename)}">Download PDF ↓</a>
              <button class="btn-outline" data-pdf-read="${ch.number}" style="padding:7px 10px;font-size:0.76rem;">Read Online</button>
            </div>
          </article>
        `).join('')}
      </div>

      <div class="section-header">
        <div>
          <div class="section-kicker">Deep Research Multimedia Companion</div>
          <h2 class="section-title" style="font-size:1.75rem;">Verified YouTube Talks, Blogs &amp; White Papers (${filtered.length} of ${allRes.length})</h2>
          <p class="section-desc">Every single link below was researched and verified across all 12 chapters—featuring keynotes from Stanford, MIT, HBR, Jensen Huang, Satya Nadella, Ethan Mollick, Amy Edmondson, Hamilton Helmer, NIST, BCG, and McKinsey.</p>
        </div>
      </div>

      <div class="filter-bar">
        <input id="res-search" class="filter-search" type="search" value="${esc(f.q)}" placeholder="Search YouTube speaker, topic, publication, or report (e.g., Brynjolfsson, NIST, Haier)…" />
        <button class="filter-chip ${f.kind === 'all' ? 'active' : ''}" data-rkind="all">All (${allRes.length})</button>
        <button class="filter-chip ${f.kind === 'youtube' ? 'active' : ''}" data-rkind="youtube">▶ YouTube (${state.book.meta.total_youtube})</button>
        <button class="filter-chip ${f.kind === 'blog' ? 'active' : ''}" data-rkind="blog">Blogs (${state.book.meta.total_blogs})</button>
        <button class="filter-chip ${f.kind === 'paper' ? 'active' : ''}" data-rkind="paper">White Papers (${state.book.meta.total_papers})</button>
        <select id="res-ch-sel" class="exec-select" style="width:auto;min-width:150px;">
          <option value="all">All Chapters</option>
          ${state.book.chapters.map(c => `<option value="${c.number}" ${f.chapter === String(c.number) ? 'selected' : ''}>Chapter ${String(c.number).padStart(2, '0')}</option>`).join('')}
        </select>
      </div>

      <div class="resources-grid">
        ${filtered.length ? filtered.map(r => renderResourceCardHTML(r, true)).join('') : '<p style="color:var(--text-muted);">No matching resources found.</p>'}
      </div>
    </div>
  `;

  main.querySelectorAll('[data-pdf-read]').forEach(btn => btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.pdfRead), 'narrative')));
  const inp = main.querySelector('#res-search');
  inp.addEventListener('input', e => {
    state.resFilter.q = e.target.value;
    renderResourcesHub(main);
    const nextInp = main.querySelector('#res-search');
    if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
  });
  main.querySelectorAll('[data-rkind]').forEach(btn => btn.addEventListener('click', () => { state.resFilter.kind = btn.dataset.rkind; renderResourcesHub(main); }));
  main.querySelector('#res-ch-sel').addEventListener('change', e => { state.resFilter.chapter = e.target.value; renderResourcesHub(main); });
}

/* --------------------------------------------------------------------------
   VIEW 5: 5-PUBLISHING-HOUSE EDITORIAL BOARD REVIEW & AUTHOR BIO
   -------------------------------------------------------------------------- */
function renderEditorialReviewView(main) {
  document.title = '5-House Editorial Board Review — The AI-Native Enterprise';
  const ed = state.book.editorial_review || {};
  const author = state.book.author || {};
  const scores = ed.scores || [];
  const houses = ed.publishing_houses || [];
  const dirs = ed.chapter_directives || [];

  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">Manuscript Governance &amp; Second Edition Provenance</div>
          <h1 class="section-title" style="font-size:2.1rem;">Five-Publishing-House Editorial Board Review</h1>
          <p class="section-desc">${esc(ed.overall_verdict?.summary || 'Every chapter of the First Edition was subjected to a forensic critique across five iconic publishing-house personas and rewritten to Second Edition publication standards.')}</p>
        </div>
        <button class="btn-primary-dark" id="ed-start-ch1">Read Revised Ch. 01 →</button>
      </div>

      <!-- Author Bio Card -->
      <section class="author-bio-card">
        <img src="${esc(author.photo)}" alt="${esc(author.name)}" />
        <div>
          <div class="hero-kicker" style="margin-bottom:6px;">About the Author</div>
          <h2 style="font-family:var(--font-serif);font-size:1.75rem;margin:0 0 6px;color:#FFFFFF;">${esc(author.name)}</h2>
          <div style="font-size:0.84rem;color:#F59E0B;font-weight:600;margin-bottom:10px;">${esc(author.role)}</div>
          <p style="font-size:0.88rem;color:#CBD5E1;line-height:1.58;margin:0 0 14px;">${esc(author.bio)}</p>
          <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:0.8rem;">
            <a href="${esc(author.profile_url)}" target="_blank" rel="noopener noreferrer" style="color:#7DD3FC;font-weight:600;text-decoration:none;">Executive Profile ↗</a>
            <span style="color:#475569;">·</span>
            <a href="mailto:${esc(author.email)}" style="color:#7DD3FC;font-weight:600;text-decoration:none;">${esc(author.email)}</a>
          </div>
        </div>
      </section>

      <!-- 6-Dimension Editorial Upgrade Scorecard -->
      <div class="section-header">
        <div>
          <div class="section-kicker">First Edition → Second Edition Elevation</div>
          <h2 class="section-title" style="font-size:1.6rem;">Six-Dimension Editorial Scorecard (${ed.manuscript_meta?.composite_pre_revision_score || '7.0'} → ${ed.manuscript_meta?.composite_target_score || '9.5'} / 10)</h2>
        </div>
      </div>
      <div class="editorial-score-grid">
        ${scores.map(s => `
          <div class="tool-panel">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
              <strong style="font-size:0.88rem;color:var(--bg-ink);">${esc(s.dimension)}</strong>
              <span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--accent-emerald);font-weight:700;">${s.pre_revision} → ${s.target_post_revision}</span>
            </div>
            <div class="bar-track" style="margin-bottom:10px;">
              <div class="bar-fill" style="width:${Math.min(100, s.target_post_revision * 10)}%;background:var(--accent-emerald);"></div>
            </div>
            <p style="font-size:0.79rem;color:var(--text-secondary);margin:0;line-height:1.45;">${esc(s.rationale)}</p>
          </div>
        `).join('')}
      </div>

      <!-- Five Publishing House Personas -->
      <div class="section-header">
        <div>
          <div class="section-kicker">The Acquisitions Panel</div>
          <h2 class="section-title" style="font-size:1.6rem;">Critiques &amp; Second Edition Mandates by Publishing House</h2>
        </div>
      </div>
      <div class="editorial-house-grid">
        ${houses.map(h => `
          <article class="house-card">
            <div class="house-card-head">
              <div>
                <h3>${esc(h.house)}</h3>
                <div style="font-size:0.78rem;color:var(--accent-blue);font-weight:600;margin-top:2px;">${esc(h.editor_persona)} · ${esc(h.lens)}</div>
              </div>
              <span class="house-rating-badge">${esc(h.rating)} / 10</span>
            </div>
            <p style="font-size:0.83rem;margin:0;line-height:1.5;"><strong style="color:var(--accent-emerald);">What Stood Out:</strong> ${esc(h.praise)}</p>
            <p style="font-size:0.83rem;margin:0;line-height:1.5;"><strong style="color:var(--accent-crimson);">Sharpest Critique:</strong> ${esc(h.critique)}</p>
            <div style="background:var(--bg-paper);border-left:3px solid var(--accent-brass);padding:10px 13px;border-radius:0 6px 6px 0;font-size:0.81rem;">
              <strong>Implemented in 2nd Edition:</strong> ${esc(h.second_edition_upgrade)}
            </div>
          </article>
        `).join('')}
      </div>

      <!-- Twelve Laws & Chapter Upgrade Ledger -->
      <div class="section-header">
        <div>
          <div class="section-kicker">Second Edition Revision Ledger</div>
          <h2 class="section-title" style="font-size:1.6rem;">The Twelve Proprietary Laws &amp; Chapter Upgrades</h2>
        </div>
      </div>
      <div class="pdf-shelf">
        ${state.book.chapters.map((ch, idx) => {
          const d = dirs[idx] || {};
          return `
            <article class="pdf-card">
              <div class="pdf-card-head">
                <span>CHAPTER ${String(ch.number).padStart(2, '0')}</span>
                <span>${ch.word_count.toLocaleString()} words</span>
              </div>
              <h3 class="pdf-card-title">${esc(ch.coined_concept?.name || d.coined_concept || ch.title)}</h3>
              <div class="pdf-card-law">${esc(d.primary_upgrade || ch.coined_concept?.definition || '')}</div>
              <div class="pdf-card-actions">
                <button class="btn-outline" data-ed-ch="${ch.number}" style="width:100%;justify-content:center;padding:7px 10px;font-size:0.76rem;">Read 2nd Edition →</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;

  main.querySelector('#ed-start-ch1').addEventListener('click', () => navigate('chapter', 1, 'narrative'));
  main.querySelectorAll('[data-ed-ch]').forEach(btn => btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.edCh), 'narrative')));
}

/* --------------------------------------------------------------------------
   VIEW 6: 48-CASE EXECUTIVE LIBRARY
   -------------------------------------------------------------------------- */
function renderCaseCardHTML(c, showChapterLink = true) {
  return `
    <article class="case-card">
      <div class="case-card-top">
        <span class="case-badge ${c.is_cautionary ? 'cautionary' : 'vanguard'}">${c.is_cautionary ? 'Cautionary Case' : 'Vanguard Case'}</span>
        ${showChapterLink ? `<button class="case-ch-link" data-open-case-ch="${c.chapter_number}">Ch. ${String(c.chapter_number).padStart(2, '0')} →</button>` : `<span style="font-size:0.72rem;color:var(--text-muted);">${esc(c.archetype)}</span>`}
      </div>
      <h3 class="case-org">${esc(c.organization)}</h3>
      <p class="case-headline">${esc(c.headline)}</p>
      ${c.summary ? `<p class="case-summary">${esc(c.summary)}</p>` : ''}
      ${c.results?.length ? `<ul class="case-results">${c.results.slice(0, 3).map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      ${c.lesson ? `<div class="case-lesson"><strong>Executive Lesson:</strong> ${esc(c.lesson)}</div>` : ''}
    </article>
  `;
}

function renderCaseStudiesLibrary(main) {
  document.title = '48 Enterprise Case Studies — The AI-Native Enterprise';
  const f = state.caseFilter;
  const q = f.q.toLowerCase().trim();

  const filtered = state.book.all_case_studies.filter(c => {
    if (f.part !== 'all' && c.part !== f.part) return false;
    if (f.type === 'vanguard' && c.is_cautionary) return false;
    if (f.type === 'cautionary' && !c.is_cautionary) return false;
    if (q) {
      const hay = `${c.organization} ${c.headline} ${c.summary} ${c.lesson} ${c.chapter_title}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">Verified Real-World Evidence · Global &amp; Regulated</div>
          <h1 class="section-title" style="font-size:2.1rem;">Executive Case Study Library (${filtered.length} of ${state.book.all_case_studies.length})</h1>
          <p class="section-desc">Vanguard enterprise transformations alongside candid cautionary failures—plus 15+ new global regulated proofs added in the Second Edition (Siemens, BBVA, Ping An, ING, Nubank, Allianz, Bosch, Toyota, Komatsu).</p>
        </div>
      </div>

      <div class="filter-bar">
        <input id="cases-search" class="filter-search" type="search" value="${esc(f.q)}" placeholder="Search company, topic, or lesson (e.g., Shopify, Air Canada)…" />
        <button class="filter-chip ${f.type === 'all' ? 'active' : ''}" data-ctype="all">All Types</button>
        <button class="filter-chip ${f.type === 'vanguard' ? 'active' : ''}" data-ctype="vanguard">Vanguard Wins</button>
        <button class="filter-chip ${f.type === 'cautionary' ? 'active' : ''}" data-ctype="cautionary">Cautionary Tales</button>
      </div>
      <div class="filter-bar" style="margin-top:-12px;">
        ${['all', 'Part I', 'Part II', 'Part III', 'Part IV'].map(p => `
          <button class="filter-chip ${f.part === p ? 'active' : ''}" data-cpart="${p}">${p === 'all' ? 'All Parts' : p}</button>
        `).join('')}
      </div>

      <div class="cases-grid">
        ${filtered.length ? filtered.map(c => renderCaseCardHTML(c, true)).join('') : '<p style="color:var(--text-muted);">No matching case studies found.</p>'}
      </div>
    </div>
  `;

  const inp = main.querySelector('#cases-search');
  inp.addEventListener('input', e => {
    state.caseFilter.q = e.target.value;
    renderCaseStudiesLibrary(main);
    const nextInp = main.querySelector('#cases-search');
    if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
  });
  main.querySelectorAll('[data-ctype]').forEach(btn => btn.addEventListener('click', () => { state.caseFilter.type = btn.dataset.ctype; renderCaseStudiesLibrary(main); }));
  main.querySelectorAll('[data-cpart]').forEach(btn => btn.addEventListener('click', () => { state.caseFilter.part = btn.dataset.cpart; renderCaseStudiesLibrary(main); }));
  main.querySelectorAll('[data-open-case-ch]').forEach(btn => btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.openCaseCh), 'cases_data')));
}

/* --------------------------------------------------------------------------
   VIEW 7: QUOTES & EPIGRAPHS BANK
   -------------------------------------------------------------------------- */
function renderQuotesLibrary(main) {
  document.title = 'Executive Quotes Bank — The AI-Native Enterprise';
  const f = state.quoteFilter;
  const q = f.q.toLowerCase().trim();

  const items = f.kind === 'verified'
    ? state.book.all_quotes
    : state.book.chapters.flatMap(ch => ch.pull_quotes.map(txt => ({ quote: txt, speaker: 'Satya Gunampalli · The AI-Native Enterprise', title: `Ch. ${String(ch.number).padStart(2, '0')} Pull-Quote`, source: ch.title, year: '', chapter_number: ch.number })));

  const filtered = items.filter(it => {
    if (f.chapter !== 'all' && String(it.chapter_number) !== f.chapter) return false;
    if (q && !`${it.quote} ${it.speaker} ${it.title} ${it.source}`.toLowerCase().includes(q)) return false;
    return true;
  });

  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">Boardroom Speech &amp; Presentation Bank</div>
          <h1 class="section-title" style="font-size:2.1rem;">Executive Quotes &amp; Pull-Quotes (${filtered.length})</h1>
        </div>
      </div>

      <div class="filter-bar">
        <input id="quotes-search" class="filter-search" type="search" value="${esc(f.q)}" placeholder="Search by speaker, topic, or keyword…" />
        <button class="filter-chip ${f.kind === 'verified' ? 'active' : ''}" data-qkind="verified">Verified External (${state.book.meta.total_verified_quotes})</button>
        <button class="filter-chip ${f.kind === 'pull' ? 'active' : ''}" data-qkind="pull">Book Pull-Quotes (${state.book.meta.total_pull_quotes})</button>
        <select id="quotes-ch-sel" class="exec-select" style="width:auto;min-width:170px;">
          <option value="all">All 12 Chapters</option>
          ${state.book.chapters.map(c => `<option value="${c.number}" ${f.chapter === String(c.number) ? 'selected' : ''}>Chapter ${String(c.number).padStart(2, '0')}</option>`).join('')}
        </select>
      </div>

      <div class="quotes-grid">
        ${filtered.map(it => `
          <div class="quote-card ${f.kind === 'pull' ? 'pull-quote' : ''}">
            <p class="quote-text">“${esc(it.quote)}”</p>
            <div class="quote-foot">
              <div>
                <div class="quote-author">${esc(it.speaker)}</div>
                <div class="quote-role">Ch. ${String(it.chapter_number).padStart(2, '0')} · ${esc(it.title)}${it.year ? ` (${esc(it.year)})` : ''}</div>
              </div>
              <button class="copy-quote-btn" data-copy="“${esc(it.quote)}” — ${esc(it.speaker)}">Copy</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const inp = main.querySelector('#quotes-search');
  inp.addEventListener('input', e => {
    state.quoteFilter.q = e.target.value;
    renderQuotesLibrary(main);
    const nextInp = main.querySelector('#quotes-search');
    if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
  });
  main.querySelectorAll('[data-qkind]').forEach(btn => btn.addEventListener('click', () => { state.quoteFilter.kind = btn.dataset.qkind; renderQuotesLibrary(main); }));
  main.querySelector('#quotes-ch-sel').addEventListener('change', e => { state.quoteFilter.chapter = e.target.value; renderQuotesLibrary(main); });
  wireCopyButtons(main);
}

/* --------------------------------------------------------------------------
   VIEW 8: 12-MONTH BOARD TRANSFORMATION ROADMAP
   -------------------------------------------------------------------------- */
function renderMasterRoadmap(main) {
  document.title = '12-Month Transformation Roadmap — The AI-Native Enterprise';
  const ch12 = state.book.chapters[11];
  const roadmapImg = ch12.diagrams.find(d => d.filename.includes('roadmap')) || ch12.diagrams[1] || ch12.diagrams[0];
  const flywheelImg = ch12.diagrams.find(d => d.filename.includes('flywheel')) || ch12.diagrams[0];

  const quarters = [
    { q: 'Q1 · Days 1–90', title: 'Foundation & C-Suite Alignment', chs: [1, 2, 9], owners: 'CEO · CFO · CLO',
      gate: 'Baseline Maturity Audit signed off; 100% C-suite daily AI fluency verified; 3–5 P&L-linked workflows selected; zero new bolt-on pilots funded without workflow redesign.' },
    { q: 'Q2 · Days 91–180', title: 'Re-Architecture, DRIs & Risk Governance', chs: [3, 4, 5], owners: 'COO · CTO · CRO',
      gate: 'First 5–10 Single-Threaded DRIs chartered with outcome incentives; 100% core workflows mapped across Autonomy Zones 1–4 with fail-closed circuit breakers and audit trails.' },
    { q: 'Q3 · Days 181–270', title: 'Talent, Reskilling & Pipeline Reinvention', chs: [6, 7, 8], owners: 'CHRO · BU Presidents',
      gate: 'No-Punishment-for-Automation Mobility Pledge ratified; live-AI orchestration interviews active; first cohorts enrolled in 4-Track Academy & 12-Month Apprenticeship Guild.' },
    { q: 'Q4 · Days 271–365', title: 'Cultural Rigor & Compounding Moat', chs: [10, 11, 12], owners: 'Full Executive Committee & Board',
      gate: 'Skeptic-led Red-Team Council operating with closed-loop SLAs; 5-Gate Critical Thinking live on Tier 1–2 decisions; proprietary workflow telemetry compounding; Year-2 Annual Cadence locked.' }
  ];

  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">Master Board Execution Blueprint</div>
          <h1 class="section-title" style="font-size:2.1rem;">The 12-Month AI-Native Transformation Roadmap</h1>
          <p class="section-desc">A quarter-by-quarter operating schedule uniting all 12 chapter deliverables, C-suite accountability, mandatory Board Phase Gates, and the BCG 10-20-70 capital allocation discipline.</p>
        </div>
        <button class="btn-primary-dark" id="rm-open-sim">Open Interactive Roadmap Tracker →</button>
      </div>

      ${roadmapImg ? `
        <figure class="diagram-figure" style="margin-bottom:28px;">
          <button class="diagram-img-btn" data-lightbox-src="${esc(roadmapImg.src)}" data-lightbox-cap="The 12-Month AI-Native Enterprise Transformation Roadmap">
            <img src="${esc(roadmapImg.src)}" alt="12-Month AI-Native Transformation Roadmap Diagram" />
          </button>
          <figcaption class="diagram-figcaption">
            <span>Master Board Blueprint — 12-Month Transformation Roadmap (All 12 Deliverables)</span>
            <span class="zoom-hint">Inspect Full Resolution ↗</span>
          </figcaption>
        </figure>
      ` : ''}

      <div class="roadmap-quarters">
        ${quarters.map(qr => `
          <article class="quarter-card">
            <div class="quarter-tag">${qr.q} · Owners: ${qr.owners}</div>
            <h3>${qr.title}</h3>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              ${qr.chs.map(n => {
                const c = state.book.chapters[n - 1];
                return `<button class="workflow-pill" data-rm-ch="${n}">Ch. ${String(n).padStart(2, '0')}: ${esc(c.deliverable_name)}</button>`;
              }).join('')}
            </div>
            <div class="quarter-gate"><strong>Board Phase Gate:</strong> ${qr.gate}</div>
          </article>
        `).join('')}
      </div>

      ${flywheelImg && flywheelImg !== roadmapImg ? `
        <figure class="diagram-figure">
          <button class="diagram-img-btn" data-lightbox-src="${esc(flywheelImg.src)}" data-lightbox-cap="The Self-Compounding AI-Native Moat Flywheel">
            <img src="${esc(flywheelImg.src)}" alt="Self-Compounding AI-Native Moat Flywheel" />
          </button>
          <figcaption class="diagram-figcaption">
            <span>Year 2+ Sustaining Advantage — The Self-Compounding AI-Native Moat Flywheel</span>
            <span class="zoom-hint">Inspect Full Resolution ↗</span>
          </figcaption>
        </figure>
      ` : ''}
    </div>
  `;

  main.querySelector('#rm-open-sim').addEventListener('click', () => navigate('chapter', 12, 'tool'));
  main.querySelectorAll('[data-rm-ch]').forEach(btn => btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.rmCh), 'deliverable')));
  wireLightboxes(main);
}

/* --------------------------------------------------------------------------
   GLOBAL SEARCH MODAL (Cmd+K / Ctrl+K)
   -------------------------------------------------------------------------- */
function openSearchModal() {
  const modal = document.getElementById('search-modal');
  const inp = document.getElementById('search-input');
  modal.hidden = false;
  inp.value = '';
  renderSearchResults('');
  setTimeout(() => inp.focus(), 30);
}

function closeSearchModal() {
  document.getElementById('search-modal').hidden = true;
}

function renderSearchResults(query) {
  const box = document.getElementById('search-results');
  const q = query.trim().toLowerCase();
  if (!state.book) return;

  const chHits = state.book.chapters.filter(c =>
    !q || `${c.title} ${c.core_thesis} ${c.deliverable_name} ${c.tool_title} ${c.coined_concept?.name || ''}`.toLowerCase().includes(q)
  ).slice(0, q ? 5 : 5);

  const resHits = q ? (state.book.all_resources || []).filter(r =>
    `${r.title} ${r.speaker || ''} ${r.author || ''} ${r.source || ''} ${r.channel || ''}`.toLowerCase().includes(q)
  ).slice(0, 5) : [];

  const caseHits = q ? state.book.all_case_studies.filter(c =>
    `${c.organization} ${c.headline} ${c.lesson}`.toLowerCase().includes(q)
  ).slice(0, 4) : [];

  let html = '';
  if (chHits.length) {
    html += `<div class="search-group-lbl">${q ? 'Matching Chapters & Laws' : 'Quick Jump — Chapters'}</div>`;
    html += chHits.map(c => `
      <button class="search-hit" data-sh-ch="${c.number}" data-sh-tab="narrative">
        <div class="search-hit-title">Ch. ${String(c.number).padStart(2, '0')} · ${esc(c.title)}</div>
        <div class="search-hit-sub">${esc(c.coined_concept?.name || c.deliverable_name)} — ${esc(c.core_thesis.slice(0, 95))}…</div>
      </button>
    `).join('');
  }
  if (resHits.length) {
    html += `<div class="search-group-lbl">Videos, Blogs &amp; White Papers</div>`;
    html += resHits.map(r => `
      <button class="search-hit" data-sh-ch="${r.chapter_number}" data-sh-tab="resources">
        <div class="search-hit-title">${r.kind === 'youtube' ? '▶ ' : ''}${esc(r.title)} (Ch. ${String(r.chapter_number).padStart(2, '0')})</div>
        <div class="search-hit-sub">${esc(r.speaker || r.author || '')} · ${esc(r.channel || r.source || '')}</div>
      </button>
    `).join('');
  }
  if (caseHits.length) {
    html += `<div class="search-group-lbl">Enterprise Case Studies</div>`;
    html += caseHits.map(c => `
      <button class="search-hit" data-sh-ch="${c.chapter_number}" data-sh-tab="cases_data">
        <div class="search-hit-title">${esc(c.organization)} (${c.is_cautionary ? 'Cautionary' : 'Vanguard'} · Ch. ${String(c.chapter_number).padStart(2, '0')})</div>
        <div class="search-hit-sub">${esc(c.headline)}</div>
      </button>
    `).join('');
  }
  if (!html) {
    html = `<div style="padding:28px;text-align:center;color:var(--text-muted);font-size:0.88rem;">No results for “${esc(query)}”. Try <em>Group-Drive</em>, <em>Brynjolfsson</em>, <em>Toyota</em>, or <em>NIST</em>.</div>`;
  }
  box.innerHTML = html;

  box.querySelectorAll('[data-sh-ch]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeSearchModal();
      navigate('chapter', Number(btn.dataset.shCh), btn.dataset.shTab);
    });
  });
}

/* --------------------------------------------------------------------------
   LIGHTBOX, COPY & MOBILE SIDEBAR HELPERS
   -------------------------------------------------------------------------- */
function wireLightboxes(root) {
  root.querySelectorAll('[data-lightbox-src]').forEach(el => {
    el.addEventListener('click', () => {
      document.getElementById('lightbox-img').src = el.dataset.lightboxSrc;
      document.getElementById('lightbox-img').alt = el.dataset.lightboxCap || '';
      document.getElementById('lightbox-caption').textContent = el.dataset.lightboxCap || '';
      document.getElementById('lightbox-modal').hidden = false;
    });
  });
}

function wireCopyButtons(root) {
  root.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard?.writeText(btn.dataset.copy).then(
        () => showToast('Quote copied to clipboard'),
        () => showToast('Ready to copy')
      );
    });
  });
}

function closeMobileSidebar() {
  document.getElementById('chapter-rail')?.classList.remove('open');
  document.getElementById('rail-backdrop')?.classList.remove('open');
  document.getElementById('btn-sidebar-toggle')?.setAttribute('aria-expanded', 'false');
}

/* --------------------------------------------------------------------------
   BOOTSTRAP
   -------------------------------------------------------------------------- */
async function init() {
  loadPrefs();

  document.querySelectorAll('.nav-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.view;
      navigate(v, state.chapterNum, v === 'chapter' ? 'narrative' : state.chapterTab);
    });
  });

  document.getElementById('nav-brand').addEventListener('click', e => {
    e.preventDefault();
    navigate('overview');
  });

  document.getElementById('btn-sidebar-toggle').addEventListener('click', () => {
    const rail = document.getElementById('chapter-rail');
    const open = !rail.classList.contains('open');
    rail.classList.toggle('open', open);
    document.getElementById('rail-backdrop').classList.toggle('open', open);
    document.getElementById('btn-sidebar-toggle').setAttribute('aria-expanded', String(open));
  });
  document.getElementById('rail-backdrop').addEventListener('click', closeMobileSidebar);

  document.getElementById('btn-rail-roadmap').addEventListener('click', () => navigate('roadmap'));
  document.getElementById('btn-rail-quotes').addEventListener('click', () => navigate('quotes'));
  document.getElementById('btn-rail-pdfs').addEventListener('click', () => navigate('resources'));

  document.getElementById('btn-font-toggle').addEventListener('click', () => {
    const on = document.body.classList.toggle('large-text');
    document.getElementById('btn-font-toggle').classList.toggle('active', on);
    try { localStorage.setItem(FONT_KEY, on ? '1' : '0'); } catch { /* ignore */ }
    showToast(on ? 'Large executive reading text enabled' : 'Standard reading text enabled');
  });

  document.getElementById('btn-search-open').addEventListener('click', openSearchModal);
  document.getElementById('btn-search-close').addEventListener('click', closeSearchModal);
  document.getElementById('search-modal').addEventListener('click', e => {
    if (e.target.id === 'search-modal') closeSearchModal();
  });
  document.getElementById('search-input').addEventListener('input', e => renderSearchResults(e.target.value));

  document.getElementById('btn-lightbox-close').addEventListener('click', () => {
    document.getElementById('lightbox-modal').hidden = true;
  });
  document.getElementById('lightbox-modal').addEventListener('click', e => {
    if (e.target.id === 'lightbox-modal') document.getElementById('lightbox-modal').hidden = true;
  });

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === 'Escape') {
      closeSearchModal();
      document.getElementById('lightbox-modal').hidden = true;
      closeMobileSidebar();
    }
  });

  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
    document.getElementById('reading-progress').style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  window.addEventListener('hashchange', parseHash);

  try {
    const res = await fetch('data/book-full.json');
    if (!res.ok) throw new Error('Could not load data/book-full.json');
    state.book = await res.json();
    window.__preloadedDiagrams = [];
    state.book.chapters.forEach(c => {
      (c.diagrams || []).forEach(d => {
        const img = new Image();
        img.src = d.src;
        window.__preloadedDiagrams.push(img);
      });
    });
    renderSidebar();
    parseHash();
  } catch (err) {
    document.getElementById('main-content').innerHTML = `
      <div class="view-container"><div class="tool-panel"><h2>Loading Error</h2><p>${esc(err.message)}</p></div></div>
    `;
  }
}

init();

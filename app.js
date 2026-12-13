/* ==========================================================================
   THE AI-NATIVE ENTERPRISE — Main Application Controller
   Fast, accessible executive book reader, interactive toolkit, 48-case
   library, 120+ quote bank, 12-month board roadmap, and instant Cmd+K search.
   ========================================================================== */

import { renderChapterTool } from './widgets.js';

const READ_KEY = 'aine_read_chapters_v1';
const FONT_KEY = 'aine_large_font_v1';

const state = {
  book: null,
  chapterCache: {},
  view: 'overview',        // overview | chapter | tools | cases | quotes | roadmap
  chapterNum: 1,
  chapterTab: 'narrative', // narrative | tool | deliverable | research | cases | visuals
  readChapters: new Set(),
  caseFilter: { q: '', part: 'all', type: 'all' },
  quoteFilter: { q: '', kind: 'verified', chapter: 'all' },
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
  try {
    localStorage.setItem(READ_KEY, JSON.stringify([...state.readChapters]));
  } catch { /* ignore */ }
  renderSidebar();
  if (state.view === 'chapter' && state.chapterNum === num) {
    const btn = document.getElementById('btn-mark-read');
    if (btn) {
      const isRead = state.readChapters.has(num);
      btn.classList.toggle('is-read', isRead);
      btn.textContent = isRead ? '✓ Chapter Completed' : 'Mark Chapter Read';
    }
  }
}

async function fetchChapterContent(num) {
  const key = `ch${String(num).padStart(2, '0')}`;
  if (state.book?.chapter_contents?.[key]) return state.book.chapter_contents[key];
  if (state.chapterCache[key]) return state.chapterCache[key];
  const res = await fetch(`data/chapters/${key}.json`);
  if (!res.ok) throw new Error(`Failed loading ${key}`);
  const data = await res.json();
  state.chapterCache[key] = data;
  return data;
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
    const tab = parts[2] || 'narrative';
    navigate('chapter', n, tab, false);
  } else if (['overview', 'tools', 'cases', 'quotes', 'roadmap'].includes(v)) {
    navigate(v, state.chapterNum, state.chapterTab, false);
  } else {
    navigate('overview', 1, 'narrative', false);
  }
}

function updateNavPills() {
  document.querySelectorAll('.nav-pill').forEach(btn => {
    const v = btn.dataset.view;
    btn.classList.toggle('active', v === state.view);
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
async function renderCurrentView() {
  const main = document.getElementById('main-content');
  if (!state.book) return;

  if (state.view === 'overview') renderOverview(main);
  else if (state.view === 'chapter') await renderChapterView(main);
  else if (state.view === 'tools') renderToolsDirectory(main);
  else if (state.view === 'cases') renderCaseStudiesLibrary(main);
  else if (state.view === 'quotes') renderQuotesLibrary(main);
  else if (state.view === 'roadmap') renderMasterRoadmap(main);
}

/* --------------------------------------------------------------------------
   VIEW 1: EXECUTIVE OVERVIEW & BOOK COVER
   -------------------------------------------------------------------------- */
function renderOverview(main) {
  const b = state.book;
  const heroArt = b.chapters[0]?.hero_image || '';
  document.title = 'The AI-Native Enterprise — Executive Playbook';

  main.innerHTML = `
    <div class="view-container">
      <section class="editorial-hero">
        <div class="hero-copy">
          <div class="hero-kicker">Interactive Executive Edition · 4 Parts · 12 Playbooks</div>
          <h1 class="hero-title">The AI-Native Enterprise</h1>
          <p class="hero-subtitle">An Executive Playbook for Rebuilding Your Organization — moving beyond bolt-on software toward a compounding operating system.</p>
          <div class="hero-actions">
            <button class="btn-primary" id="hero-start-reading">Start Chapter 01 →</button>
            <button class="btn-secondary-on-dark" id="hero-open-audit">Run AI Maturity Audit</button>
            <button class="btn-secondary-on-dark" id="hero-open-roadmap">12-Month Board Roadmap</button>
          </div>
          <div class="hero-metrics">
            <div>
              <span class="hero-metric-val">${(b.meta.manuscript_words / 1000).toFixed(1)}K</span>
              <span class="hero-metric-lbl">Manuscript Words</span>
            </div>
            <div>
              <span class="hero-metric-val">${b.meta.total_case_studies}</span>
              <span class="hero-metric-lbl">Enterprise Cases</span>
            </div>
            <div>
              <span class="hero-metric-val">12</span>
              <span class="hero-metric-lbl">Interactive Tools</span>
            </div>
            <div>
              <span class="hero-metric-val">${b.meta.total_verified_quotes + b.meta.total_pull_quotes}</span>
              <span class="hero-metric-lbl">Curated Quotes</span>
            </div>
          </div>
        </div>
        <div class="hero-artwork">
          <img src="${esc(heroArt)}" alt="The AI-Native Enterprise architectural editorial artwork" />
        </div>
      </section>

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
          <p>Stress-test management relay layers for the 1:9 ratio (Ch. 3) and charter single-threaded DRIs with outcome incentives (Ch. 4).</p>
        </button>
        <button class="role-card" data-jump-ch="5" data-jump-tab="tool">
          <div class="role-tag">CTO, CISO &amp; Legal</div>
          <h3>Map Autonomy &amp; Prevent Atrophy</h3>
          <p>Tier workflows across the Risk &amp; Autonomy Matrix (Ch. 5), deploy the AI Transparency Charter (Ch. 9), and enforce 5-Gate Rigor (Ch. 10).</p>
        </button>
        <button class="role-card" data-jump-ch="6" data-jump-tab="tool">
          <div class="role-tag">CHRO &amp; Talent Leaders</div>
          <h3>Reskill, Re-Hire &amp; Rebuild Pipeline</h3>
          <p>Deploy the Workforce Mobility Pledge (Ch. 6), AI-Era Hiring Rubric (Ch. 7), and 12-Month Apprenticeship Guild (Ch. 8).</p>
        </button>
      </div>

      <!-- Complete 4-Part Book Map -->
      <div class="section-header">
        <div>
          <div class="section-kicker">Complete Book Architecture</div>
          <h2 class="section-title">Four Parts, Twelve Chapters</h2>
          <p class="section-desc">Each chapter pairs a full executive narrative with verified 2024–2026 research, 4 real-world enterprise case studies, custom framework diagrams, and an interactive C-suite tool.</p>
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
              return `
                <article class="chapter-card" data-open-ch="${ch.number}">
                  <div class="chapter-card-thumb">
                    <img src="${esc(ch.hero_image)}" alt="Chapter ${ch.number} editorial artwork" />
                    <span class="chapter-card-num">CHAPTER ${String(ch.number).padStart(2, '0')}</span>
                  </div>
                  <div class="chapter-card-body">
                    <h4 class="chapter-card-title">${esc(ch.title)}</h4>
                    <p class="chapter-card-thesis">${esc(ch.core_thesis)}</p>
                    <div class="chapter-card-meta">
                      <span class="chapter-card-deliv" title="${esc(ch.deliverable_name)}">${esc(ch.deliverable_name)}</span>
                      <span>${ch.read_minutes} min read</span>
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
  main.querySelector('#hero-open-audit').addEventListener('click', () => navigate('chapter', 1, 'tool'));
  main.querySelector('#hero-open-roadmap').addEventListener('click', () => navigate('roadmap'));
  main.querySelectorAll('[data-jump-ch]').forEach(el => {
    el.addEventListener('click', () => navigate('chapter', Number(el.dataset.jumpCh), el.dataset.jumpTab));
  });
  main.querySelectorAll('[data-open-ch]').forEach(el => {
    el.addEventListener('click', () => navigate('chapter', Number(el.dataset.openCh), 'narrative'));
  });
}

/* --------------------------------------------------------------------------
   VIEW 2: CHAPTER READER (6 CLEAN SUB-TABS PER CHAPTER)
   -------------------------------------------------------------------------- */
async function renderChapterView(main) {
  const ch = state.book.chapters[state.chapterNum - 1];
  if (!ch) return navigate('overview');
  document.title = `Ch. ${ch.number}: ${ch.title} — The AI-Native Enterprise`;

  main.innerHTML = `
    <div class="view-container">
      <div class="loading-state"><div class="loading-spinner"></div><p>Opening Chapter ${ch.number}…</p></div>
    </div>
  `;

  let full;
  try {
    full = await fetchChapterContent(ch.number);
  } catch (err) {
    main.innerHTML = `<div class="view-container"><p>Unable to load chapter data: ${esc(err.message)}</p></div>`;
    return;
  }

  const isRead = state.readChapters.has(ch.number);
  const prevCh = ch.number > 1 ? state.book.chapters[ch.number - 2] : null;
  const nextCh = ch.number < 12 ? state.book.chapters[ch.number] : null;

  const tabs = [
    { id: 'narrative', label: 'Narrative' },
    { id: 'tool', label: 'Interactive Tool' },
    { id: 'deliverable', label: 'Playbook & Deliverable' },
    { id: 'research', label: 'Research & Data' },
    { id: 'cases', label: `Case Studies (${ch.case_studies.length})` },
    { id: 'visuals', label: 'Visuals & Quotes' },
  ];

  main.innerHTML = `
    <div class="view-container">
      <!-- Chapter Editorial Hero -->
      <section class="chapter-hero-banner">
        <div class="chapter-hero-text">
          <div class="chapter-kicker">${esc(ch.part_roman)} · ${esc(ch.part_title)} · Chapter ${String(ch.number).padStart(2, '0')}</div>
          <h1 class="chapter-h1">${esc(ch.title)}</h1>
          <p class="chapter-thesis-box">${esc(ch.core_thesis)}</p>
          <div class="chapter-meta-row">
            <span>${ch.word_count.toLocaleString()} words · ${ch.read_minutes} min read</span>
            <span>·</span>
            <span>Deliverable: <strong style="color:#FFFFFF;">${esc(ch.deliverable_name)}</strong></span>
            <span>·</span>
            <a href="${esc(ch.drive_folder_url)}" target="_blank" rel="noopener noreferrer">Open Google Drive Folder ↗</a>
            <button id="btn-mark-read" class="mark-read-btn ${isRead ? 'is-read' : ''}">
              ${isRead ? '✓ Chapter Completed' : 'Mark Chapter Read'}
            </button>
          </div>
        </div>
        <div class="chapter-hero-img" data-lightbox-src="${esc(ch.hero_image)}" data-lightbox-cap="Chapter ${ch.number} Editorial Artwork — ${esc(ch.title)}">
          <img src="${esc(ch.hero_image)}" alt="Chapter ${ch.number} hero illustration" />
        </div>
      </section>

      <!-- Sticky Chapter Sub-Navigation -->
      <div class="chapter-tabs-bar">
        <div class="chapter-tabs" role="tablist">
          ${tabs.map(t => `
            <button class="ch-tab-btn ${state.chapterTab === t.id ? 'active' : ''}" role="tab" aria-selected="${state.chapterTab === t.id}" data-tab="${t.id}">
              ${esc(t.label)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Dynamic Tab Panel -->
      <div id="chapter-tab-panel"></div>

      <!-- Prev / Next Chapter Navigation -->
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

  // Wire tab switcher & hero zoom
  main.querySelectorAll('.ch-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => navigate('chapter', ch.number, btn.dataset.tab));
  });
  main.querySelector('#btn-mark-read').addEventListener('click', () => toggleChapterRead(ch.number));
  main.querySelectorAll('[data-go-ch]').forEach(btn => {
    btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.goCh), 'narrative'));
  });
  main.querySelector('#footer-go-roadmap')?.addEventListener('click', () => navigate('roadmap'));
  wireLightboxes(main);

  // Render active tab body
  const panel = main.querySelector('#chapter-tab-panel');
  renderChapterTabPanel(panel, ch, full);
}

function renderChapterTabPanel(panel, ch, full) {
  const tab = state.chapterTab;

  if (tab === 'narrative') {
    const topStats = ch.key_stats.slice(0, 4);
    panel.innerHTML = `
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
            <h4>Executive Action</h4>
            <p>Apply this chapter immediately using <strong>${esc(ch.tool_title)}</strong>.</p>
            <button class="btn-primary-dark" id="toc-launch-tool" style="width:100%;justify-content:center;">Open Interactive Tool →</button>
          </div>
          ${ch.diagrams?.[0] ? `
            <div class="in-page-cta" style="margin-top:14px;">
              <h4>Framework Visuals</h4>
              <p>Inspect ${ch.diagrams.length} high-resolution consulting diagrams built for this chapter.</p>
              <button class="btn-outline" id="toc-launch-visuals" style="width:100%;justify-content:center;">View Diagrams &amp; Quotes</button>
            </div>
          ` : ''}
        </aside>
      </div>
    `;
    panel.querySelectorAll('[data-scroll-id]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        document.getElementById(a.dataset.scrollId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    panel.querySelector('#toc-launch-tool')?.addEventListener('click', () => navigate('chapter', ch.number, 'tool'));
    panel.querySelector('#toc-launch-visuals')?.addEventListener('click', () => navigate('chapter', ch.number, 'visuals'));
    return;
  }

  if (tab === 'tool') {
    renderChapterTool(panel, ch, { showToast, openChapter: (n, t) => navigate('chapter', n, t) });
    return;
  }

  if (tab === 'deliverable') {
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="section-kicker">Board-Ready Executive Deliverable</div>
          <h2 class="section-title" style="font-size:1.55rem;">${esc(ch.deliverable_name)}</h2>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn-primary-dark" id="deliv-open-tool">Launch Interactive Version</button>
          <button class="btn-outline" id="deliv-print">Print / Save PDF</button>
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

  if (tab === 'research') {
    panel.innerHTML = `
      <div class="stats-ribbon">
        ${ch.key_stats.map(s => `
          <div class="stat-tile">
            <div class="stat-tile-val">${esc(s.metric)}</div>
            <div class="stat-tile-lbl">${esc(s.label)}</div>
            <div class="stat-tile-src">${esc(s.source)}${s.year ? ` · ${esc(s.year)}` : ''}</div>
          </div>
        `).join('')}
      </div>
      <article class="prose-sheet">
        <div class="prose" style="max-width:none;">${full.research_html}</div>
      </article>
    `;
    return;
  }

  if (tab === 'cases') {
    panel.innerHTML = `
      <div class="cases-grid">
        ${ch.case_studies.map(c => renderCaseCardHTML(c, false)).join('')}
      </div>
      <div class="section-header" style="margin-top:24px;">
        <div>
          <div class="section-kicker">Full Chapter Case Analysis</div>
          <h2 class="section-title" style="font-size:1.45rem;">Deep-Dive Executive Case Studies</h2>
        </div>
      </div>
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
                <div class="quote-author">The AI-Native Enterprise</div>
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
   VIEW 3: INTERACTIVE TOOLS DIRECTORY (ALL 12 TOOLS)
   -------------------------------------------------------------------------- */
function renderToolsDirectory(main) {
  document.title = 'Interactive Executive Tools — The AI-Native Enterprise';
  main.innerHTML = `
    <div class="view-container">
      <div class="section-header">
        <div>
          <div class="section-kicker">C-Suite Strategy &amp; Diagnostic Suite</div>
          <h1 class="section-title" style="font-size:2.1rem;">12 Interactive Executive Tools</h1>
          <p class="section-desc">Every chapter includes a bespoke calculator, scorecard, matrix, or policy builder designed for live boardrooms and leadership offsites. Your inputs save locally in your browser.</p>
        </div>
      </div>
      <div class="tools-directory-grid">
        ${state.book.chapters.map(ch => `
          <article class="tool-dir-card" data-launch-tool="${ch.number}">
            <div class="tool-dir-meta">${esc(ch.part_roman)} · Chapter ${String(ch.number).padStart(2, '0')}</div>
            <h3>${esc(ch.tool_title)}</h3>
            <p>${esc(ch.core_thesis)}</p>
            <div class="tool-dir-cta">Launch Tool →</div>
          </article>
        `).join('')}
      </div>
    </div>
  `;
  main.querySelectorAll('[data-launch-tool]').forEach(el => {
    el.addEventListener('click', () => navigate('chapter', Number(el.dataset.launchTool), 'tool'));
  });
}

/* --------------------------------------------------------------------------
   VIEW 4: 48-CASE EXECUTIVE LIBRARY (SEARCHABLE & FILTERABLE)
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
          <div class="section-kicker">Verified Real-World Evidence · 2023–2026</div>
          <h1 class="section-title" style="font-size:2.1rem;">Executive Case Study Library (${filtered.length} of ${state.book.all_case_studies.length})</h1>
          <p class="section-desc">Explore vanguard enterprise transformations alongside candid cautionary failures—including Moderna, Shopify, NVIDIA, Amazon, Morgan Stanley, DBS Bank, ServiceNow, Mercado Libre, Air Canada, and Chegg.</p>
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
        ${filtered.length ? filtered.map(c => renderCaseCardHTML(c, true)).join('') : '<p style="color:var(--text-muted);">No matching case studies found. Try clearing your filter.</p>'}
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
  main.querySelectorAll('[data-open-case-ch]').forEach(btn => btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.openCaseCh), 'cases')));
}

/* --------------------------------------------------------------------------
   VIEW 5: QUOTES & EPIGRAPHS BANK (120 VERIFIED + 96 PULL-QUOTES)
   -------------------------------------------------------------------------- */
function renderQuotesLibrary(main) {
  document.title = 'Executive Quotes Bank — The AI-Native Enterprise';
  const f = state.quoteFilter;
  const q = f.q.toLowerCase().trim();

  const items = f.kind === 'verified'
    ? state.book.all_quotes
    : state.book.chapters.flatMap(ch => ch.pull_quotes.map(txt => ({ quote: txt, speaker: 'The AI-Native Enterprise', title: `Ch. ${String(ch.number).padStart(2, '0')} Pull-Quote`, source: ch.title, year: '', chapter_number: ch.number })));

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
          <p class="section-desc">One-click copyable primary-source quotes from CEOs, economists, and researchers alongside original aphorisms authored for <em>The AI-Native Enterprise</em>.</p>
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
   VIEW 6: 12-MONTH BOARD TRANSFORMATION ROADMAP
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
  main.querySelectorAll('[data-rm-ch]').forEach(btn => {
    btn.addEventListener('click', () => navigate('chapter', Number(btn.dataset.rmCh), 'deliverable'));
  });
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
    !q || `${c.title} ${c.core_thesis} ${c.deliverable_name} ${c.tool_title}`.toLowerCase().includes(q)
  ).slice(0, q ? 6 : 5);

  const caseHits = q ? state.book.all_case_studies.filter(c =>
    `${c.organization} ${c.headline} ${c.lesson}`.toLowerCase().includes(q)
  ).slice(0, 6) : [];

  const quoteHits = q ? state.book.all_quotes.filter(it =>
    `${it.quote} ${it.speaker} ${it.source}`.toLowerCase().includes(q)
  ).slice(0, 4) : [];

  let html = '';
  if (chHits.length) {
    html += `<div class="search-group-lbl">${q ? 'Matching Chapters & Executive Tools' : 'Quick Jump — Chapters'}</div>`;
    html += chHits.map(c => `
      <button class="search-hit" data-sh-ch="${c.number}" data-sh-tab="narrative">
        <div class="search-hit-title">Ch. ${String(c.number).padStart(2, '0')} · ${esc(c.title)}</div>
        <div class="search-hit-sub">${esc(c.deliverable_name)} — ${esc(c.core_thesis.slice(0, 100))}…</div>
      </button>
    `).join('');
  }
  if (caseHits.length) {
    html += `<div class="search-group-lbl">Enterprise Case Studies</div>`;
    html += caseHits.map(c => `
      <button class="search-hit" data-sh-ch="${c.chapter_number}" data-sh-tab="cases">
        <div class="search-hit-title">${esc(c.organization)} (${c.is_cautionary ? 'Cautionary' : 'Vanguard'} · Ch. ${String(c.chapter_number).padStart(2, '0')})</div>
        <div class="search-hit-sub">${esc(c.headline)}</div>
      </button>
    `).join('');
  }
  if (quoteHits.length) {
    html += `<div class="search-group-lbl">Verified Quotes</div>`;
    html += quoteHits.map(it => `
      <button class="search-hit" data-sh-ch="${it.chapter_number}" data-sh-tab="visuals">
        <div class="search-hit-title">${esc(it.speaker)} (Ch. ${String(it.chapter_number).padStart(2, '0')})</div>
        <div class="search-hit-sub">“${esc(it.quote.slice(0, 115))}…”</div>
      </button>
    `).join('');
  }
  if (!html) {
    html = `<div style="padding:28px;text-align:center;color:var(--text-muted);font-size:0.88rem;">No results for “${esc(query)}”. Try searching <em>Shopify</em>, <em>DRI</em>, <em>Air Canada</em>, or <em>Maturity</em>.</div>`;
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

  // Top nav pills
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

  // Mobile sidebar
  document.getElementById('btn-sidebar-toggle').addEventListener('click', () => {
    const rail = document.getElementById('chapter-rail');
    const open = !rail.classList.contains('open');
    rail.classList.toggle('open', open);
    document.getElementById('rail-backdrop').classList.toggle('open', open);
    document.getElementById('btn-sidebar-toggle').setAttribute('aria-expanded', String(open));
  });
  document.getElementById('rail-backdrop').addEventListener('click', closeMobileSidebar);

  // Rail utilities
  document.getElementById('btn-rail-quotes').addEventListener('click', () => navigate('quotes'));
  document.getElementById('btn-rail-print').addEventListener('click', () => window.print());

  // Font size toggle
  document.getElementById('btn-font-toggle').addEventListener('click', () => {
    const on = document.body.classList.toggle('large-text');
    document.getElementById('btn-font-toggle').classList.toggle('active', on);
    try { localStorage.setItem(FONT_KEY, on ? '1' : '0'); } catch { /* ignore */ }
    showToast(on ? 'Large executive reading text enabled' : 'Standard reading text enabled');
  });

  // Search modal
  document.getElementById('btn-search-open').addEventListener('click', openSearchModal);
  document.getElementById('btn-search-close').addEventListener('click', closeSearchModal);
  document.getElementById('search-modal').addEventListener('click', e => {
    if (e.target.id === 'search-modal') closeSearchModal();
  });
  document.getElementById('search-input').addEventListener('input', e => renderSearchResults(e.target.value));

  // Lightbox close
  document.getElementById('btn-lightbox-close').addEventListener('click', () => {
    document.getElementById('lightbox-modal').hidden = true;
  });
  document.getElementById('lightbox-modal').addEventListener('click', e => {
    if (e.target.id === 'lightbox-modal') document.getElementById('lightbox-modal').hidden = true;
  });

  // Keyboard shortcuts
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

  // Scroll reading progress bar
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
    document.getElementById('reading-progress').style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  window.addEventListener('hashchange', parseHash);

  // Load compiled book index
  try {
    const res = await fetch('data/book-full.json');
    if (!res.ok) throw new Error('Could not load data/book-full.json');
    state.book = await res.json();
    // Warm image cache for all 24 framework diagrams so Visuals & Roadmap tabs render instantaneously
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

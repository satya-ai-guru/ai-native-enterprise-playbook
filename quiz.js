/* ==========================================================================
   THE AI-NATIVE ENTERPRISE — Interactive Executive Challenge & Reflection Studio
   Renders scenario decisions, empirical myth-busters, and boardroom
   reflection notebooks with localStorage persistence & 1-click export.
   ========================================================================== */

const QUIZ_PREFIX = 'aine_quiz_v2_';

function loadQuizState(chNum) {
  try {
    const raw = localStorage.getItem(`${QUIZ_PREFIX}ch${chNum}`);
    return raw ? JSON.parse(raw) : { answers: {}, notes: {}, revealedStarters: {} };
  } catch {
    return { answers: {}, notes: {}, revealedStarters: {} };
  }
}

function saveQuizState(chNum, data) {
  try {
    localStorage.setItem(`${QUIZ_PREFIX}ch${chNum}`, JSON.stringify(data));
  } catch { /* ignore */ }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getBookMasteryStats(chapters) {
  let mastered = 0;
  let totalScored = 0;
  chapters.forEach(ch => {
    const st = loadQuizState(ch.number);
    const scoredQs = (ch.questions || []).filter(q => q.type !== 'reflection');
    totalScored += scoredQs.length;
    scoredQs.forEach(q => {
      if (st.answers?.[q.id] === q.correct_index) mastered++;
    });
  });
  return { mastered, totalScored };
}

export function renderChapterQuiz(container, chapter, { showToast }) {
  const qs = chapter.questions || [];
  const scoredQs = qs.filter(q => q.type !== 'reflection');
  const reflectQs = qs.filter(q => q.type === 'reflection');
  const st = loadQuizState(chapter.number);
  const letters = ['A', 'B', 'C', 'D'];

  function draw() {
    let answeredCount = 0;
    let correctCount = 0;
    scoredQs.forEach(q => {
      if (typeof st.answers[q.id] === 'number') {
        answeredCount++;
        if (st.answers[q.id] === q.correct_index) correctCount++;
      }
    });

    const pct = scoredQs.length ? Math.round((correctCount / scoredQs.length) * 100) : 0;
    const isMastered = scoredQs.length > 0 && correctCount === scoredQs.length;
    const coined = chapter.coined_concept?.name || chapter.title;

    container.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-header">
          <div>
            <div class="tool-kicker">Chapter ${String(chapter.number).padStart(2, '0')} · Interactive Boardroom Assessment</div>
            <h2 class="tool-title">Executive Challenge &amp; Reflection Studio</h2>
            <p class="tool-subtitle">Test your strategic instincts against <strong>${esc(coined)}</strong> through real boardroom scenarios, empirical myth-busters, and saved offsite reflections.</p>
          </div>
          <div class="quiz-score-pill ${isMastered ? 'mastered' : ''}">
            <span class="quiz-score-num">${correctCount} / ${scoredQs.length}</span>
            <span class="quiz-score-lbl">${isMastered ? '✓ Chapter Mastered' : `${answeredCount} of ${scoredQs.length} Answered · ${pct}%`}</span>
          </div>
        </div>

        <div class="quiz-body">
          <div class="quiz-section-head">
            <div>
              <div class="section-kicker">Part I · Decision Scenarios &amp; Empirical Myth-Buster</div>
              <h3>Test Your Boardroom Judgment</h3>
            </div>
            <button class="btn-outline" id="quiz-reset-btn">Reset Answers</button>
          </div>

          <div class="quiz-cards-stack">
            ${scoredQs.map((q, idx) => {
              const picked = st.answers[q.id];
              const isAnswered = typeof picked === 'number';
              const isCorrect = isAnswered && picked === q.correct_index;
              const isMyth = q.type === 'myth_buster';

              return `
                <article class="quiz-card ${isAnswered ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}">
                  <div class="quiz-card-top">
                    <span class="quiz-type-badge ${isMyth ? 'myth' : 'scenario'}">
                      ${isMyth ? 'Empirical Myth-Buster' : `Boardroom Scenario ${idx + 1}`}
                    </span>
                    ${isAnswered ? `<span class="quiz-status-tag ${isCorrect ? 'ok' : 'retry'}">${isCorrect ? '✓ Optimal Executive Call' : 'Re-Examine Trade-Off'}</span>` : ''}
                  </div>
                  <h4 class="quiz-q-title">${esc(q.title)}</h4>
                  <p class="quiz-q-prompt">${esc(q.prompt)}</p>

                  <div class="quiz-options ${isMyth ? 'myth-grid' : ''}">
                    ${(q.options || []).map((opt, oi) => {
                      let cls = '';
                      if (isAnswered) {
                        if (oi === q.correct_index) cls = 'opt-correct';
                        else if (oi === picked && oi !== q.correct_index) cls = 'opt-wrong';
                      }
                      return `
                        <button class="quiz-opt-btn ${cls}" data-qid="${esc(q.id)}" data-oi="${oi}">
                          <span class="quiz-opt-letter">${isMyth ? (oi === 0 ? 'T' : 'F') : letters[oi] || oi + 1}</span>
                          <span class="quiz-opt-text">${esc(opt)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>

                  ${isAnswered ? `
                    <div class="quiz-verdict">
                      <div class="quiz-verdict-title">Executive Verdict</div>
                      <p>${esc(q.executive_verdict)}</p>
                      ${q.benchmark_note ? `<div class="quiz-benchmark"><strong>Empirical Anchor:</strong> ${esc(q.benchmark_note)}</div>` : ''}
                    </div>
                  ` : ''}
                </article>
              `;
            }).join('')}
          </div>

          <div class="quiz-section-head" style="margin-top:34px;">
            <div>
              <div class="section-kicker">Part II · Personal Executive Reflection Workbook</div>
              <h3>Prepare Your Leadership Offsite Notes</h3>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-primary-dark" id="quiz-export-btn">Copy Reflection Workbook</button>
              <a class="btn-outline" href="${esc(chapter.pdf_url)}" download="${esc(chapter.pdf_filename)}" style="text-decoration:none;">Download Printable PDF ↓</a>
            </div>
          </div>

          <div class="reflection-grid">
            ${reflectQs.map((q, ri) => {
              const savedNote = st.notes[q.id] || '';
              const showStarter = !!st.revealedStarters[q.id];
              return `
                <article class="reflection-card">
                  <div class="reflection-top">
                    <span class="quiz-type-badge reflect">Executive Reflection ${ri + 1}</span>
                    ${q.target_role ? `<span class="role-chip">Focus: ${esc(q.target_role)}</span>` : ''}
                  </div>
                  <h4 class="quiz-q-title">${esc(q.title)}</h4>
                  <p class="quiz-q-prompt">${esc(q.prompt)}</p>
                  ${q.facilitation_tip ? `<div class="facilitation-tip"><strong>Offsite Facilitation Tip:</strong> ${esc(q.facilitation_tip)}</div>` : ''}

                  <label class="control-label" for="note-${esc(q.id)}" style="margin-top:12px;">
                    <span>Your Organization's Action Notes (auto-saved)</span>
                    <button type="button" class="text-link-btn" data-toggle-starter="${esc(q.id)}">${showStarter ? 'Hide Starter Framework' : 'Show Starter Framework'}</button>
                  </label>
                  ${showStarter && q.sample_starter ? `<div class="starter-box">${esc(q.sample_starter)}</div>` : ''}
                  <textarea id="note-${esc(q.id)}" class="exec-textarea reflection-textarea" rows="4" data-note-id="${esc(q.id)}" placeholder="Capture specific owners, blockers, or 30-day actions for your executive team…">${esc(savedNote)}</textarea>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        st.answers[btn.dataset.qid] = Number(btn.dataset.oi);
        saveQuizState(chapter.number, st);
        draw();
      });
    });

    container.querySelectorAll('[data-toggle-starter]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleStarter;
        st.revealedStarters[id] = !st.revealedStarters[id];
        saveQuizState(chapter.number, st);
        draw();
      });
    });

    container.querySelectorAll('.reflection-textarea').forEach(ta => {
      ta.addEventListener('input', () => {
        st.notes[ta.dataset.noteId] = ta.value;
        saveQuizState(chapter.number, st);
      });
    });

    container.querySelector('#quiz-reset-btn')?.addEventListener('click', () => {
      st.answers = {};
      saveQuizState(chapter.number, st);
      draw();
      showToast('Chapter challenge answers reset');
    });

    container.querySelector('#quiz-export-btn')?.addEventListener('click', () => {
      const lines = [
        `THE AI-NATIVE ENTERPRISE — CHAPTER ${String(chapter.number).padStart(2, '0')} EXECUTIVE WORKBOOK`,
        `Chapter: ${chapter.title}`,
        `Signature Law: ${coined}`,
        `Assessment Score: ${correctCount}/${scoredQs.length} (${pct}%)`,
        ``,
        `=== EXECUTIVE REFLECTIONS ===`,
        ...reflectQs.flatMap((q, i) => [
          ``,
          `${i + 1}. ${q.title} (${q.target_role || 'Executive Team'})`,
          `Prompt: ${q.prompt}`,
          `My Notes: ${st.notes[q.id]?.trim() || '[Not yet completed]'}`
        ])
      ];
      navigator.clipboard?.writeText(lines.join('\n')).then(
        () => showToast('Executive Reflection Workbook copied to clipboard'),
        () => showToast('Ready to copy workbook')
      );
    });
  }

  draw();
}

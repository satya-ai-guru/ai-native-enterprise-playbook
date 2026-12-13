/* ==========================================================================
   THE AI-NATIVE ENTERPRISE — 12 Bespoke Interactive Executive Tools
   Each chapter ships a stateful, interactive C-suite diagnostic, simulator,
   or policy generator backed by verified playbook models & localStorage.
   ========================================================================== */

const STORE_PREFIX = 'aine_tool_v1_';

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function saveState(key, data) {
  try {
    localStorage.setItem(STORE_PREFIX + key, JSON.stringify(data));
  } catch { /* ignore storage quota */ }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderChapterTool(container, chapter, helpers) {
  const { showToast, openChapter } = helpers;
  const num = chapter.number;

  const renderers = {
    1: renderCh01Audit,
    2: renderCh02Immersion,
    3: renderCh03OrgStressTest,
    4: renderCh04DriCharter,
    5: renderCh05RiskMatrix,
    6: renderCh06Reskilling,
    7: renderCh07HiringRubric,
    8: renderCh08Apprenticeship,
    9: renderCh09TransparencyCharter,
    10: renderCh10CriticalThinking,
    11: renderCh11ConstructiveDissent,
    12: renderCh12RoadmapSimulator,
  };

  const fn = renderers[num];
  if (fn) {
    fn(container, chapter, { showToast, openChapter });
  }
}

function copyText(text, showToast, label = 'Copied to clipboard') {
  navigator.clipboard?.writeText(text).then(
    () => showToast(label),
    () => showToast('Copy ready — press Ctrl+C')
  );
}

/* --------------------------------------------------------------------------
   CHAPTER 1: THE AI MATURITY AUDIT (6-Dimension Weighted Diagnostic)
   -------------------------------------------------------------------------- */
function renderCh01Audit(container, chapter, { showToast }) {
  const dimensions = [
    { id: 'strategy', name: 'Strategic Mandate & P&L Linkage', weight: 20, qs: [
      'AI investments are tied to audited EBIT, revenue growth, or cycle-time targets—not license counts.',
      'The Board reviews AI transformation progress quarterly alongside core financial KPIs.'
    ]},
    { id: 'workflows', name: 'End-to-End Workflow Redesign', weight: 25, qs: [
      'Core processes have been rebuilt from scratch around AI rather than bolting copilots onto legacy steps.',
      'At least 3 mission-critical workflows run with agentic automation in production (beyond PoCs).'
    ]},
    { id: 'leadership', name: 'C-Suite Modeling & Incentives', weight: 15, qs: [
      'The CEO and executive team use AI daily for strategy, board prep, and red-teaming.',
      'Executive and VP bonuses explicitly reward workflow transformation over headcount preservation.'
    ]},
    { id: 'data', name: 'Proprietary Data & Eval Loops', weight: 15, qs: [
      'Operational telemetry and domain edge cases continuously feed back into model/agent accuracy.',
      'Enterprise data is permission-aware, clean, and accessible to AI agents without manual exports.'
    ]},
    { id: 'talent', name: 'Talent, DRIs & Reskilling', weight: 15, qs: [
      'Single-threaded DRIs own end-to-end business outcomes with clear AI orchestration standards.',
      'Employees have a formal upward-mobility guarantee and applied reskilling academy.'
    ]},
    { id: 'governance', name: 'Tiered Risk & Trust Governance', weight: 10, qs: [
      'Workflows are explicitly tiered by error tolerance (High-Autonomy vs. Human-in-the-Loop).',
      'Human-verified quality gates prevent unreviewed AI "workslop" from reaching customers or executives.'
    ]}
  ];

  const defaultScores = {};
  dimensions.forEach(d => d.qs.forEach((_, qi) => { defaultScores[`${d.id}_${qi}`] = 2; }));
  const state = loadState('ch01', defaultScores);

  function draw() {
    let totalWeighted = 0;
    const dimResults = dimensions.map(d => {
      const avg = (state[`${d.id}_0`] + state[`${d.id}_1`]) / 2; // 1..5
      const pct = ((avg - 1) / 4) * 100;
      totalWeighted += (pct * d.weight) / 100;
      return { ...d, avg, pct: Math.round(pct) };
    });
    const score = Math.round(totalWeighted);

    let archetype, desc, action;
    if (score < 25) {
      archetype = 'Level 1 — Ad-Hoc Tool Collector';
      desc = 'Scattered copilot licenses and shadow AI with zero workflow redesign. High risk of rising software spend with flat EBIT.';
      action = 'Freeze new point-solution SaaS purchases; launch the 30-Day CEO Immersion Plan (Ch. 2) and pick 3 P&L-linked workflows.';
    } else if (score < 48) {
      archetype = 'Level 2 — Pilot Purgatory';
      desc = 'Active department experiments and demos, but 70–90% fail to cross into production due to legacy handoffs and IT siloing.';
      action = 'Shift capital to the 10-20-70 rule (70% workflow & org redesign) and charter single-threaded DRIs (Ch. 4).';
    } else if (score < 70) {
      archetype = 'Level 3 — Workflow Optimizer';
      desc = 'Selective production wins delivering localized cost reduction, but org chart, incentives, and hiring rubrics remain legacy.';
      action = 'Run the Org-Chart Stress Test (Ch. 3) and deploy the Enterprise Risk & Autonomy Matrix (Ch. 5) to scale safely.';
    } else if (score < 88) {
      archetype = 'Level 4 — AI-First Enterprise';
      desc = 'Top-down executive alignment, redesigned workflows, and measurable EBIT/growth impact across multiple business units.';
      action = 'Institutionalize Critical Thinking Gates (Ch. 10) and Next-Gen Apprenticeships (Ch. 8) to prevent cognitive atrophy.';
    } else {
      archetype = 'Level 5 — AI-Native Compounder';
      desc = 'Top 5–6% Frontier Firm: proprietary workflow telemetry and autonomous agent fleets compound margin and market share every quarter.';
      action = 'Lock in the Annual AI-Native Leadership Cadence (Ch. 12) and monetize internal AI capabilities into adjacent markets.';
    }

    const weakest = [...dimResults].sort((a, b) => a.pct - b.pct)[0];

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 01 Interactive Executive Diagnostic</div>
            <h2 class="tool-title">The AI Maturity Audit Scorecard</h2>
            <p class="tool-subtitle">Rate each capability from <strong>1 (Not Started)</strong> to <strong>5 (AI-Native Standard)</strong> to diagnose whether your enterprise is merely enabling software or rebuilding structurally.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-secondary-on-dark" id="ch01-copy">Copy Board Summary</button>
            <button class="btn-secondary-on-dark" id="ch01-reset">Reset</button>
          </div>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              ${dimensions.map(d => `
                <div class="tool-panel" style="margin-bottom:16px;">
                  <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">
                    <h3 style="margin:0;font-size:1.02rem;">${esc(d.name)}</h3>
                    <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-brass);font-weight:600;">Weight: ${d.weight}%</span>
                  </div>
                  ${d.qs.map((q, qi) => {
                    const k = `${d.id}_${qi}`;
                    return `
                      <div class="rating-row">
                        <div class="rating-q">${esc(q)}</div>
                        <div class="rating-pills">
                          ${[1,2,3,4,5].map(v => `<button class="r-pill ${state[k] === v ? 'active' : ''}" data-k="${k}" data-v="${v}">${v}</button>`).join('')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `).join('')}
            </div>

            <div style="position:sticky;top:128px;">
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Composite AI-Native Maturity Score</div>
                <div class="score-big">${score}<span style="font-size:1.25rem;color:#94A3B8;"> / 100</span></div>
                <div class="score-archetype">${esc(archetype)}</div>
                <div class="score-desc">${esc(desc)}</div>
              </div>

              <div class="tool-panel" style="margin-bottom:16px;">
                <h3>6-Dimension Breakdown</h3>
                ${dimResults.map(d => `
                  <div class="bar-row">
                    <div class="bar-row-head">
                      <span>${esc(d.name)}</span>
                      <span style="font-family:var(--font-mono);color:var(--accent-blue);">${d.pct}%</span>
                    </div>
                    <div class="bar-track"><div class="bar-fill" style="width:${d.pct}%;background:${d.pct < 40 ? 'var(--accent-crimson)' : d.pct < 70 ? 'var(--accent-brass)' : 'var(--accent-emerald)'}"></div></div>
                  </div>
                `).join('')}
              </div>

              <div class="tool-panel">
                <h3>Immediate Boardroom Priority</h3>
                <p style="font-size:0.84rem;color:var(--text-primary);margin:0 0 10px;"><strong>Biggest Structural Bottleneck:</strong> ${esc(weakest.name)} (${weakest.pct}%)</p>
                <p style="font-size:0.83rem;color:var(--text-secondary);margin:0;">${esc(action)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.r-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state[btn.dataset.k] = Number(btn.dataset.v);
        saveState('ch01', state);
        draw();
      });
    });

    container.querySelector('#ch01-reset').addEventListener('click', () => {
      Object.assign(state, defaultScores);
      saveState('ch01', state);
      draw();
      showToast('Audit reset to baseline');
    });

    container.querySelector('#ch01-copy').addEventListener('click', () => {
      const summary = [
        `AI MATURITY AUDIT EXECUTIVE SUMMARY`,
        `Composite Score: ${score}/100 — ${archetype}`,
        `Biggest Bottleneck: ${weakest.name} (${weakest.pct}%)`,
        ``,
        `Dimension Scores:`,
        ...dimResults.map(d => `- ${d.name} (${d.weight}%): ${d.pct}%`),
        ``,
        `Recommended Next Action: ${action}`
      ].join('\n');
      copyText(summary, showToast, 'Copied Audit Summary to clipboard');
    });
  }

  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 2: 30-DAY CEO AI IMMERSION TRACKER & EXTERNAL BRAIN BUILDER
   -------------------------------------------------------------------------- */
function renderCh02Immersion(container, chapter, { showToast }) {
  const weeks = [
    { w: 'Week 1', title: 'Personal Fluency & Executive Stack', tasks: [
      'Provision enterprise zero-data-retention frontier LLM workspaces on laptop & phone (no personal delegation).',
      'Spend 20 minutes every morning using AI directly on live strategy memos, earnings prep, and market research.',
      'Replace one weekly analyst briefing with a live AI-assisted deep dive conducted personally.'
    ]},
    { w: 'Week 2', title: 'Building the Executive External Brain', tasks: [
      'Upload board decks, quarterly OKRs, and competitor filings into a secure executive synthesis workspace.',
      'Run an adversarial "Red-Team My Strategy" session before the executive committee meeting.',
      'Use AI to simulate 3 downside macro scenarios and challenge capital allocation assumptions.'
    ]},
    { w: 'Week 3', title: 'Visible C-Suite Modeling & Ritual Redesign', tasks: [
      'Share screens in an executive staff meeting to demonstrate a live AI workflow (normalize experimentation).',
      'Require every C-suite direct report to present one redesigned workflow they personally built.',
      'Audit meeting decks: ban unverified AI boilerplate and demand concise AI-sparring pre-reads.'
    ]},
    { w: 'Week 4', title: 'Incentive Alignment & Unfreezing the Middle', tasks: [
      'Institute the "AI-Sufficiency Gate" before approving new incremental headcount requisitions.',
      'Publish a transparent CEO memo tying AI-native workflow transformation to VP promotion & bonus criteria.',
      'Deliver the Day-30 Board Memo with audited personal fluency metrics and Q2 transformation targets.'
    ]}
  ];

  const state = loadState('ch02', { done: {}, promptFocus: 'board_redteam' });

  const prompts = {
    board_redteam: `Act as an activist institutional investor and skeptical Board Chair reviewing our Q3 strategic plan. Identify the 5 weakest assumptions in our margin expansion and market-share targets. For each assumption, provide: (1) the empirical counter-evidence from our industry, (2) the exact operational failure mode that would break our forecast, and (3) the single hardest question I should expect in tomorrow's Board session.`,
    competitor_war: `You are the newly appointed CEO of an AI-native startup with $40M in funding and a 1:9 human-to-agent operating model tasked with capturing 30% of our enterprise customer base in 24 months. Design our exact attack playbook: which legacy pricing friction, response latency, and onboarding bloat will you exploit first?`,
    frozen_middle: `Analyze our proposed AI transformation rollout from the perspective of a tenured SVP with 140 direct reports whose status historically depended on team size and information control. Identify the 4 rational self-interest reasons they will quietly stall this initiative, and redesign their KPIs and equity incentives so they win financially by leading it.`
  };

  function draw() {
    const total = weeks.reduce((a, w) => a + w.tasks.length, 0);
    const doneCount = Object.values(state.done).filter(Boolean).length;
    const pct = Math.round((doneCount / total) * 100);
    const level = pct < 25 ? 'Level 1 — Observer (Delegator Risk)' : pct < 55 ? 'Level 2 — Daily Practitioner' : pct < 85 ? 'Level 3 — Visible C-Suite Modeler' : 'Level 4 — AI-Native Chief Executive';

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 02 Executive Immersion Blueprint</div>
            <h2 class="tool-title">The 30-Day CEO AI Immersion Tracker</h2>
            <p class="tool-subtitle">Non-delegable 4-week leadership cadence to move from outsourcing AI to IT toward modeling daily executive fluency.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch02-reset">Reset Progress</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              ${weeks.map((wk, wi) => `
                <div class="tool-panel" style="margin-bottom:16px;">
                  <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-brass);font-weight:700;text-transform:uppercase;">${wk.w}</div>
                  <h3 style="margin:4px 0 12px;">${esc(wk.title)}</h3>
                  ${wk.tasks.map((t, ti) => {
                    const id = `w${wi}_t${ti}`;
                    const checked = !!state.done[id];
                    return `
                      <label class="checklist-item ${checked ? 'checked' : ''}">
                        <input type="checkbox" data-id="${id}" ${checked ? 'checked' : ''} />
                        <span style="font-size:0.84rem;line-height:1.45;">${esc(t)}</span>
                      </label>
                    `;
                  }).join('')}
                </div>
              `).join('')}
            </div>

            <div style="position:sticky;top:128px;">
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">30-Day Immersion Completion</div>
                <div class="score-big">${pct}%</div>
                <div class="score-archetype">${level}</div>
                <div class="score-desc">${doneCount} of ${total} executive leadership rituals completed. Progress saves automatically in your browser.</div>
              </div>

              <div class="tool-panel">
                <h3>Executive "External Brain" Prompt Library</h3>
                <div class="control-group">
                  <label class="control-label" for="ch02-prompt-sel">Select Executive Scenario</label>
                  <select id="ch02-prompt-sel" class="exec-select">
                    <option value="board_redteam" ${state.promptFocus === 'board_redteam' ? 'selected' : ''}>Board Deck Activist Red-Team</option>
                    <option value="competitor_war" ${state.promptFocus === 'competitor_war' ? 'selected' : ''}>AI-Native Competitor Attack Simulation</option>
                    <option value="frozen_middle" ${state.promptFocus === 'frozen_middle' ? 'selected' : ''}>Unfreezing the Middle Incentive Audit</option>
                  </select>
                </div>
                <div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:8px;padding:14px;font-family:var(--font-serif);font-size:0.9rem;line-height:1.55;margin-bottom:12px;">
                  ${esc(prompts[state.promptFocus])}
                </div>
                <button class="btn-primary-dark" id="ch02-copy-prompt">Copy Executive Prompt</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.done[cb.dataset.id] = cb.checked;
        saveState('ch02', state);
        draw();
      });
    });

    container.querySelector('#ch02-prompt-sel').addEventListener('change', e => {
      state.promptFocus = e.target.value;
      saveState('ch02', state);
      draw();
    });

    container.querySelector('#ch02-copy-prompt').addEventListener('click', () => {
      copyText(prompts[state.promptFocus], showToast, 'Executive prompt copied');
    });

    container.querySelector('#ch02-reset').addEventListener('click', () => {
      state.done = {};
      saveState('ch02', state);
      draw();
      showToast('Immersion tracker cleared');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 3: ORG-CHART STRESS TEST & 1:9 RATIO SIMULATOR
   -------------------------------------------------------------------------- */
function renderCh03OrgStressTest(container, chapter, { showToast }) {
  const state = loadState('ch03', {
    revenueM: 500,
    headcount: 1500,
    layers: 7,
    relayPct: 68,
    strategicPct: 42,
    agentRatio: 9,
    growthMode: 'scale' // 'margin' | 'scale'
  });

  function draw() {
    const rpeNow = Math.round((state.revenueM * 1000000) / Math.max(1, state.headcount));
    const targetLayers = Math.max(3, Math.min(4, Math.round(state.layers * 0.5)));
    const decisionSpeedup = (state.layers / targetLayers).toFixed(1);

    let projectedRevM, projectedHC;
    if (state.growthMode === 'margin') {
      projectedRevM = Math.round(state.revenueM * 1.15);
      projectedHC = Math.round(state.headcount * 0.65);
    } else {
      projectedRevM = Math.round(state.revenueM * 2.35);
      projectedHC = Math.round(state.headcount * 1.05);
    }
    const rpeTarget = Math.round((projectedRevM * 1000000) / Math.max(1, projectedHC));
    const agentFleet = projectedHC * state.agentRatio;

    let quadrant, quadColor, quadAction;
    if (state.relayPct >= 50 && state.strategicPct < 50) {
      quadrant = 'Automate & Delayer (Pure Information Relay)';
      quadColor = 'var(--accent-crimson)';
      quadAction = 'Replace status rollups and slide-deck translation with synchronized AI telemetry; redeploy managers into DRI or frontline coaching roles.';
    } else if (state.relayPct >= 50 && state.strategicPct >= 50) {
      quadrant = 'Redesign & Strip Admin Tax (Overloaded Hybrid)';
      quadColor = 'var(--accent-brass)';
      quadAction = 'Automate the 50%+ reporting burden via AI agents so leaders double span of control while focusing exclusively on judgment and talent.';
    } else if (state.relayPct < 50 && state.strategicPct >= 50) {
      quadrant = 'Elevate & Scale Leverage (High-Value Strategic Core)';
      quadColor = 'var(--accent-emerald)';
      quadAction = 'Preserve and equip with 1:9 agent fleets. These leaders create asymmetric market differentiation.';
    } else {
      quadrant = 'Consolidate & Re-Scope (Low-Leverage Fringe)';
      quadColor = 'var(--accent-blue)';
      quadAction = 'Fold narrow sub-functions into single-threaded cross-functional pods.';
    }

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 03 Organizational Architecture Simulator</div>
            <h2 class="tool-title">The Org-Chart Stress Test &amp; 1:9 Ratio Simulator</h2>
            <p class="tool-subtitle">Audit any management layer on Relay Tax vs. Strategic Value, and model the financial trade-off between Shrinking for Margin vs. Scaling for Market Capture.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch03-copy">Copy Model Brief</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              <div class="tool-panel" style="margin-bottom:18px;">
                <h3>1. Enterprise Baseline &amp; Growth Path</h3>
                <div class="control-group">
                  <label class="control-label"><span>Annual Revenue ($M)</span><span class="control-val">$${state.revenueM}M</span></label>
                  <input type="range" min="50" max="5000" step="50" value="${state.revenueM}" data-f="revenueM" />
                </div>
                <div class="control-group">
                  <label class="control-label"><span>Current Human Headcount</span><span class="control-val">${state.headcount.toLocaleString()}</span></label>
                  <input type="range" min="100" max="15000" step="100" value="${state.headcount}" data-f="headcount" />
                </div>
                <div class="control-group">
                  <label class="control-label"><span>Current Hierarchy Layers (CEO → IC)</span><span class="control-val">${state.layers} layers</span></label>
                  <input type="range" min="4" max="12" step="1" value="${state.layers}" data-f="layers" />
                </div>
                <div class="control-group">
                  <label class="control-label"><span>Target Human-to-Agent Ratio</span><span class="control-val">1 : ${state.agentRatio}</span></label>
                  <input type="range" min="2" max="15" step="1" value="${state.agentRatio}" data-f="agentRatio" />
                </div>
                <div style="display:flex;gap:8px;margin-top:12px;">
                  <button class="filter-chip ${state.growthMode === 'scale' ? 'active' : ''}" data-mode="scale">Scale for Market Capture</button>
                  <button class="filter-chip ${state.growthMode === 'margin' ? 'active' : ''}" data-mode="margin">Shrink for EBITDA Margin</button>
                </div>
              </div>

              <div class="tool-panel">
                <h3>2. Management Layer Stress Test</h3>
                <div class="control-group">
                  <label class="control-label"><span>Time Spent on Information Relay / Status Rollups</span><span class="control-val">${state.relayPct}%</span></label>
                  <input type="range" min="5" max="95" step="5" value="${state.relayPct}" data-f="relayPct" />
                </div>
                <div class="control-group">
                  <label class="control-label"><span>Irreplaceable Strategic Judgment &amp; Coaching Value</span><span class="control-val">${state.strategicPct}%</span></label>
                  <input type="range" min="5" max="95" step="5" value="${state.strategicPct}" data-f="strategicPct" />
                </div>
              </div>
            </div>

            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Projected Revenue Per Employee (36-Mo Target)</div>
                <div class="score-big">$${(rpeTarget / 1000000).toFixed(2)}M</div>
                <div class="score-archetype">Up from $${(rpeNow / 1000000).toFixed(2)}M today (${(rpeTarget / rpeNow).toFixed(1)}× leverage)</div>
                <div class="score-desc">Target topology: <strong>${targetLayers} layers</strong> (${decisionSpeedup}× faster decision cycle) · <strong>${projectedHC.toLocaleString()} humans</strong> orchestrating <strong>${agentFleet.toLocaleString()} specialized AI agents</strong>.</div>
              </div>

              <div class="tool-panel" style="border-top:3px solid ${quadColor};">
                <div style="font-family:var(--font-mono);font-size:0.7rem;text-transform:uppercase;color:var(--text-muted);font-weight:700;">Layer Stress Test Verdict</div>
                <h3 style="margin:6px 0 8px;color:${quadColor};">${quadrant}</h3>
                <p style="font-size:0.84rem;color:var(--text-secondary);margin:0;">${quadAction}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', () => {
        state[inp.dataset.f] = Number(inp.value);
        saveState('ch03', state);
        draw();
      });
    });

    container.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.growthMode = btn.dataset.mode;
        saveState('ch03', state);
        draw();
      });
    });

    container.querySelector('#ch03-copy').addEventListener('click', () => {
      copyText(`ORG-CHART STRESS TEST\nBaseline: $${state.revenueM}M rev / ${state.headcount} HC ($${(rpeNow/1e6).toFixed(2)}M RPE), ${state.layers} layers\nTarget (${state.growthMode.toUpperCase()}): $${projectedRevM}M rev / ${projectedHC} HC ($${(rpeTarget/1e6).toFixed(2)}M RPE), ${targetLayers} layers, 1:${state.agentRatio} ratio (${agentFleet.toLocaleString()} agents)\nLayer Verdict: ${quadrant}`, showToast, 'Org simulation copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 4: DRI ROLE CHARTER & OUTCOME-BASED COMP BUILDER
   -------------------------------------------------------------------------- */
function renderCh04DriCharter(container, chapter, { showToast }) {
  const state = loadState('ch04', {
    roleName: 'DRI — Enterprise Onboarding & Expansion',
    outcomeMetric: '$18M Net New Expansion ARR & <48hr Onboarding SLA',
    fleetSize: 12,
    basePct: 45,
    outcomePct: 30,
    equityPct: 25,
    ownership: 4,
    judgment: 4,
    orchestration: 4
  });

  function draw() {
    const readiness = Math.round(((state.ownership + state.judgment + state.orchestration) / 15) * 100);
    const tier = readiness >= 80 ? 'Ready for Full Autonomous DRI Charter' : readiness >= 60 ? 'Ready for Co-Piloted Junior DRI Scope' : 'Requires 90-Day Orchestration & P&L Calibration';
    const totalComp = state.basePct + state.outcomePct + state.equityPct;

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 04 Mini-CEO Architecture</div>
            <h2 class="tool-title">The DRI Role Charter &amp; Outcome-Comp Builder</h2>
            <p class="tool-subtitle">Replace committee RACI diffusion with a single-threaded Directly Responsible Individual whose compensation tracks outcomes—never headcount managed.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch04-copy">Copy 1-Page Charter</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              <div class="tool-panel" style="margin-bottom:16px;">
                <h3>1. Single-Threaded Charter Scope</h3>
                <div class="control-group">
                  <label class="control-label">DRI Role Title</label>
                  <input class="exec-input" id="ch04-role" value="${esc(state.roleName)}" />
                </div>
                <div class="control-group">
                  <label class="control-label">North-Star Business Outcome / P&amp;L Target</label>
                  <input class="exec-input" id="ch04-outcome" value="${esc(state.outcomeMetric)}" />
                </div>
                <div class="control-group">
                  <label class="control-label"><span>Dedicated AI Agent Fleet Size</span><span class="control-val">${state.fleetSize} agents</span></label>
                  <input type="range" min="2" max="30" value="${state.fleetSize}" data-f="fleetSize" />
                </div>
              </div>

              <div class="tool-panel">
                <h3>2. Candidate Readiness Rubric (1–5)</h3>
                ${[['ownership','Ownership Mindset (Zero Blame-Shifting)'], ['judgment','Cross-Functional Commercial Judgment'], ['orchestration','AI Fleet Orchestration & QA Mastery']].map(([k, lbl]) => `
                  <div class="rating-row">
                    <div class="rating-q">${lbl}</div>
                    <div class="rating-pills">
                      ${[1,2,3,4,5].map(v => `<button class="r-pill ${state[k] === v ? 'active' : ''}" data-k="${k}" data-v="${v}">${v}</button>`).join('')}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">DRI Candidate Readiness Score</div>
                <div class="score-big">${readiness}<span style="font-size:1.2rem;color:#94A3B8;"> / 100</span></div>
                <div class="score-archetype">${tier}</div>
                <div class="score-desc">Incentive Split: <strong>${state.basePct}% Base</strong> · <strong>${state.outcomePct}% Outcome Bonus</strong> · <strong>${state.equityPct}% Long-Term Equity</strong> (${totalComp === 100 ? 'Balanced 100%' : 'Adjust to 100%'}).</div>
              </div>

              <div class="tool-panel">
                <h3>Generated 1-Page Executive Charter Preview</h3>
                <p style="font-size:0.83rem;margin:0 0 8px;"><strong>Role:</strong> ${esc(state.roleName)}</p>
                <p style="font-size:0.83rem;margin:0 0 8px;"><strong>Accountable Outcome:</strong> ${esc(state.outcomeMetric)}</p>
                <p style="font-size:0.83rem;margin:0 0 8px;"><strong>Allocated Compute &amp; Fleet:</strong> ${state.fleetSize} production AI agents + direct API budget authority.</p>
                <p style="font-size:0.83rem;margin:0 0 8px;"><strong>Green-Zone Autonomy:</strong> Ship workflow updates, reallocate compute spend (&lt;$50K/qtr), and iterate agent prompts without committee sign-off.</p>
                <p style="font-size:0.83rem;margin:0;"><strong>Red-Zone Escalation:</strong> Pricing floor changes, customer PII policy shifts, and Zone-4 irreversible legal commitments require Executive Sponsor sign-off.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#ch04-role').addEventListener('input', e => { state.roleName = e.target.value; saveState('ch04', state); });
    container.querySelector('#ch04-outcome').addEventListener('input', e => { state.outcomeMetric = e.target.value; saveState('ch04', state); });
    container.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', () => { state[inp.dataset.f] = Number(inp.value); saveState('ch04', state); draw(); });
    });
    container.querySelectorAll('.r-pill').forEach(btn => {
      btn.addEventListener('click', () => { state[btn.dataset.k] = Number(btn.dataset.v); saveState('ch04', state); draw(); });
    });
    container.querySelector('#ch04-copy').addEventListener('click', () => {
      copyText(`# DRI ROLE CHARTER\nRole: ${state.roleName}\nAccountable Outcome: ${state.outcomeMetric}\nAI Agent Fleet: ${state.fleetSize} agents\nReadiness Score: ${readiness}/100 (${tier})\nIncentive Architecture: ${state.basePct}% Base / ${state.outcomePct}% Outcome Bonus / ${state.equityPct}% Equity (Decoupled from Headcount)`, showToast, 'DRI Charter copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 5: ENTERPRISE RISK & AUTONOMY MATRIX
   -------------------------------------------------------------------------- */
function renderCh05RiskMatrix(container, chapter, { showToast }) {
  const presetWorkflows = [
    { name: 'Tier-1 Support Triage & FAQ', risk: 2, complexity: 2, owner: 'VP Support DRI', trigger: 'Confidence < 0.88 or negative sentiment' },
    { name: 'Logistics Route Optimization', risk: 2, complexity: 4, owner: 'COO Ops DRI', trigger: 'Fuel/SLA variance > 4%' },
    { name: 'Invoice Reconciliation & AP Coding', risk: 3, complexity: 2, owner: 'Controller DRI', trigger: 'Variance > $2,500' },
    { name: 'Dynamic Ad Bidding & Personalization', risk: 2, complexity: 3, owner: 'Growth DRI', trigger: 'ROAS drop > 12% over 6 hrs' },
    { name: 'Commercial Contract Redlining', risk: 4, complexity: 4, owner: 'General Counsel', trigger: 'Non-standard indemnity or liability clause' },
    { name: 'Wealth Advisory Client Briefs', risk: 4, complexity: 3, owner: 'Head of Advisory', trigger: '100% advisor sign-off required before send' },
    { name: 'M&A Valuation & Capital Allocation', risk: 5, complexity: 5, owner: 'CEO / CFO', trigger: 'Mandatory human-led adversarial red-team' },
    { name: 'Credit Underwriting & Claims Denial', risk: 5, complexity: 4, owner: 'Chief Risk Officer', trigger: 'EU AI Act High-Risk Art. 14 human override' },
    { name: 'Workforce Termination / Hiring Reject', risk: 5, complexity: 4, owner: 'CHRO', trigger: 'Prohibited autonomous rejection; human review mandatory' },
  ];

  const state = loadState('ch05', { selected: 0, customName: 'Automated Customer Refund Approval', customRisk: 3, customComplexity: 2 });

  function classify(risk, complexity) {
    if (risk <= 2 && complexity <= 3) return { zone: 'Zone 1 — High-Autonomy Execution', cls: 'zone-auto', rule: 'AI executes end-to-end with statistical sampling & automated circuit breakers.', reg: 'NIST Low Risk / EU Minimal Risk' };
    if (risk <= 3) return { zone: 'Zone 2 — Human-on-the-Loop Monitoring', cls: 'zone-hotl', rule: 'AI executes within hard financial/policy caps; DRI reviews exception queue & daily telemetry.', reg: 'NIST Moderate / EU Limited Transparency' };
    if (risk === 4) return { zone: 'Zone 3 — Human-in-the-Loop Co-Pilot', cls: 'zone-hitl', rule: 'AI drafts, retrieves, and analyzes; named DRI retains mandatory pre-action sign-off.', reg: 'EU AI Act High-Risk Art. 14 Oversight' };
    return { zone: 'Zone 4 — Human-Owned Strategic Judgment', cls: 'zone-human', rule: 'AI acts strictly as adversarial sparring partner; humans own reasoning, liability, and execution.', reg: 'Board / Fiduciary / Strict Regulatory Liability' };
  }

  function draw() {
    const customClass = classify(state.customRisk, state.customComplexity);
    const activeWf = presetWorkflows[state.selected] || presetWorkflows[0];
    const activeClass = classify(activeWf.risk, activeWf.complexity);

    const grouped = { 'zone-auto': [], 'zone-hotl': [], 'zone-hitl': [], 'zone-human': [] };
    presetWorkflows.forEach((w, i) => {
      grouped[classify(w.risk, w.complexity).cls].push({ ...w, idx: i });
    });

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 05 Risk &amp; Governance Classifier</div>
            <h2 class="tool-title">The Enterprise Risk &amp; Autonomy Matrix</h2>
            <p class="tool-subtitle">Segment workflows by Error Irreversibility and Strategic Complexity. Click any enterprise workflow below—or classify your own.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch05-copy">Copy Governance Rule</button>
        </div>
        <div class="tool-body">
          <div class="quadrant-grid" style="margin-bottom:24px;">
            <div class="quadrant-cell zone-hitl">
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-brass);font-weight:700;">HIGH RISK · MODERATE COMPLEXITY</div>
              <h3 style="font-family:var(--font-serif);margin:4px 0 10px;font-size:1.05rem;">Zone 3: Human-in-the-Loop</h3>
              <div>${grouped['zone-hitl'].map(w => `<button class="workflow-pill ${state.selected === w.idx ? 'selected' : ''}" data-i="${w.idx}">${esc(w.name)}</button>`).join('')}</div>
            </div>
            <div class="quadrant-cell zone-human">
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-crimson);font-weight:700;">IRREVERSIBLE RISK · HIGH COMPLEXITY</div>
              <h3 style="font-family:var(--font-serif);margin:4px 0 10px;font-size:1.05rem;">Zone 4: Human-Owned Judgment</h3>
              <div>${grouped['zone-human'].map(w => `<button class="workflow-pill ${state.selected === w.idx ? 'selected' : ''}" data-i="${w.idx}">${esc(w.name)}</button>`).join('')}</div>
            </div>
            <div class="quadrant-cell zone-auto">
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-emerald);font-weight:700;">LOW RISK · HIGH VOLUME</div>
              <h3 style="font-family:var(--font-serif);margin:4px 0 10px;font-size:1.05rem;">Zone 1: High-Autonomy Execution</h3>
              <div>${grouped['zone-auto'].map(w => `<button class="workflow-pill ${state.selected === w.idx ? 'selected' : ''}" data-i="${w.idx}">${esc(w.name)}</button>`).join('')}</div>
            </div>
            <div class="quadrant-cell zone-hotl">
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-blue);font-weight:700;">MODERATE RISK · BOUNDED</div>
              <h3 style="font-family:var(--font-serif);margin:4px 0 10px;font-size:1.05rem;">Zone 2: Human-on-the-Loop</h3>
              <div>${grouped['zone-hotl'].map(w => `<button class="workflow-pill ${state.selected === w.idx ? 'selected' : ''}" data-i="${w.idx}">${esc(w.name)}</button>`).join('')}</div>
            </div>
          </div>

          <div class="tool-grid-2">
            <div class="tool-panel">
              <h3>Selected Workflow Governance Spec</h3>
              <p style="font-family:var(--font-serif);font-size:1.15rem;font-weight:600;margin:0 0 8px;color:var(--bg-ink);">${esc(activeWf.name)}</p>
              <p style="font-size:0.83rem;margin:0 0 6px;"><strong>Autonomy Zone:</strong> ${activeClass.zone}</p>
              <p style="font-size:0.83rem;margin:0 0 6px;"><strong>Accountable DRI:</strong> ${esc(activeWf.owner)}</p>
              <p style="font-size:0.83rem;margin:0 0 6px;"><strong>Circuit-Breaker Trigger:</strong> ${esc(activeWf.trigger)}</p>
              <p style="font-size:0.83rem;margin:0 0 6px;"><strong>Operating Rule:</strong> ${activeClass.rule}</p>
              <p style="font-size:0.8rem;color:var(--accent-blue);margin:0;"><strong>Regulatory Alignment:</strong> ${activeClass.reg}</p>
            </div>

            <div class="tool-panel">
              <h3>Classify Your Own Workflow</h3>
              <div class="control-group">
                <label class="control-label">Workflow Name</label>
                <input class="exec-input" id="ch05-cname" value="${esc(state.customName)}" />
              </div>
              <div class="control-group">
                <label class="control-label"><span>Error Cost &amp; Legal Irreversibility (1–5)</span><span class="control-val">${state.customRisk}/5</span></label>
                <input type="range" min="1" max="5" value="${state.customRisk}" data-f="customRisk" />
              </div>
              <div class="control-group">
                <label class="control-label"><span>Ambiguity &amp; Strategic Complexity (1–5)</span><span class="control-val">${state.customComplexity}/5</span></label>
                <input type="range" min="1" max="5" value="${state.customComplexity}" data-f="customComplexity" />
              </div>
              <div style="background:var(--bg-ink);color:#FFFFFF;padding:14px 16px;border-radius:8px;">
                <div style="font-weight:700;color:#38BDF8;font-size:0.9rem;">${customClass.zone}</div>
                <div style="font-size:0.8rem;color:#CBD5E1;margin-top:4px;">${customClass.rule}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.workflow-pill').forEach(p => {
      p.addEventListener('click', () => { state.selected = Number(p.dataset.i); saveState('ch05', state); draw(); });
    });
    container.querySelector('#ch05-cname').addEventListener('input', e => { state.customName = e.target.value; saveState('ch05', state); });
    container.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', () => { state[inp.dataset.f] = Number(inp.value); saveState('ch05', state); draw(); });
    });
    container.querySelector('#ch05-copy').addEventListener('click', () => {
      copyText(`WORKFLOW CLASSIFICATION\nWorkflow: ${state.customName}\nZone: ${customClass.zone}\nOperating Rule: ${customClass.rule}\nRegulatory Mapping: ${customClass.reg}`, showToast, 'Governance rule copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 6: WORKFORCE RESKILLING & MOBILITY PATHWAY PLANNER
   -------------------------------------------------------------------------- */
function renderCh06Reskilling(container, chapter, { showToast }) {
  const pathways = {
    finance: { fn: 'Finance & FP&A', legacy: 'Variance Reporting & Spreadsheet Analyst', target: 'AI Scenario Strategist & Margin DRI', weeks: 12, project: 'Automate monthly close narratives + build live 3-scenario working capital agent', kpi: 'Close cycle -45% · 100% analyst redeployment' },
    marketing: { fn: 'Marketing & Brand', legacy: 'Channel Campaign & Copy Specialist', target: 'Omnichannel Creative Director & Growth Orchestrator', weeks: 10, project: 'Orchestrate multilingual campaign fleet with strict brand-voice quality gates', kpi: '3.5× experiment velocity · zero brand slop' },
    ops: { fn: 'Operations & Support', legacy: 'Tier-1 Ticket Queue Supervisor', target: 'Autonomous Resolution Architect & Exception DRI', weeks: 8, project: 'Convert top 25 recurring ticket classes into audited autonomous flows + human escalation', kpi: 'CSAT +14 pts · supervisor promoted to Ops DRI' },
    engineering: { fn: 'Software Engineering', legacy: 'Single-Repo Feature Implementer', target: 'AI Systems Architect & Agent Verification Lead', weeks: 10, project: 'Lead multi-agent code generation with automated eval suites and security red-teaming', kpi: 'PR lead time -60% · defect escape rate -30%' },
    legal: { fn: 'Legal & Compliance', legacy: 'First-Pass NDA & Contract Reviewer', target: 'Commercial Risk Strategist & AI Governance Counsel', weeks: 12, project: 'Deploy playbook-grounded clause review agent with mandatory Zone-3 attorney sign-off', kpi: 'Contract turnaround 5 days → 6 hours' }
  };

  const state = loadState('ch06', { fn: 'finance', teamSize: 40, protectedHrs: 4 });

  function draw() {
    const p = pathways[state.fn];
    const totalProtected = state.teamSize * state.protectedHrs * p.weeks;
    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 06 Workforce Transition Planner</div>
            <h2 class="tool-title">Internal Reskilling &amp; Mobility Pathway Planner</h2>
            <p class="tool-subtitle">Solve the "automate yourself out of a job" paradox by mapping legacy specialists into cross-functional AI managers backed by protected learning time.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch06-copy">Copy Mobility Pledge</button>
        </div>
        <div class="tool-body">
          <div class="filter-bar">
            ${Object.entries(pathways).map(([k, v]) => `<button class="filter-chip ${state.fn === k ? 'active' : ''}" data-fn="${k}">${v.fn}</button>`).join('')}
          </div>
          <div class="tool-grid-2">
            <div class="tool-panel">
              <h3>Role Transformation Blueprint</h3>
              <p style="font-size:0.82rem;color:var(--text-muted);margin:0 0 4px;">LEGACY SPECIALIST ROLE</p>
              <p style="font-family:var(--font-serif);font-size:1.1rem;font-weight:600;margin:0 0 14px;">${p.legacy}</p>
              <p style="font-size:0.82rem;color:var(--accent-emerald);font-weight:700;margin:0 0 4px;">AI-NATIVE TARGET ROLE</p>
              <p style="font-family:var(--font-serif);font-size:1.18rem;font-weight:600;color:var(--bg-ink);margin:0 0 14px;">${p.target}</p>
              <p style="font-size:0.84rem;margin:0 0 10px;"><strong>70-20-10 Applied Capstone (${p.weeks} Weeks):</strong> ${p.project}</p>
              <p style="font-size:0.83rem;color:var(--accent-blue);margin:0;"><strong>Board Outcome Target:</strong> ${p.kpi}</p>
            </div>
            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Protected Reskilling Investment</div>
                <div class="score-big">${totalProtected.toLocaleString()} hrs</div>
                <div class="score-archetype">${state.teamSize} employees × ${state.protectedHrs} hrs/wk × ${p.weeks} weeks</div>
                <div class="score-desc">Guarantee: Any employee who automates 30%+ of their legacy workflow receives first-priority internal mobility, comp protection, and promotion eligibility—never termination.</div>
              </div>
              <div class="tool-panel">
                <div class="control-group">
                  <label class="control-label"><span>Cohort Size</span><span class="control-val">${state.teamSize} staff</span></label>
                  <input type="range" min="10" max="500" step="10" value="${state.teamSize}" data-f="teamSize" />
                </div>
                <div class="control-group" style="margin-bottom:0;">
                  <label class="control-label"><span>Protected Learning Time / Week</span><span class="control-val">${state.protectedHrs} hrs/wk</span></label>
                  <input type="range" min="2" max="8" step="1" value="${state.protectedHrs}" data-f="protectedHrs" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-fn]').forEach(btn => {
      btn.addEventListener('click', () => { state.fn = btn.dataset.fn; saveState('ch06', state); draw(); });
    });
    container.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', () => { state[inp.dataset.f] = Number(inp.value); saveState('ch06', state); draw(); });
    });
    container.querySelector('#ch06-copy').addEventListener('click', () => {
      copyText(`NO-PUNISHMENT-FOR-AUTOMATION MOBILITY PLAN (${p.fn})\nTransition: ${p.legacy} -> ${p.target}\nCapstone (${p.weeks}w): ${p.project}\nProtected Capacity: ${state.protectedHrs} hrs/wk for ${state.teamSize} employees (${totalProtected.toLocaleString()} hrs total)`, showToast, 'Mobility plan copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 7: AI-ERA HIRING & PERFORMANCE RUBRIC SCORER
   -------------------------------------------------------------------------- */
function renderCh07HiringRubric(container, chapter, { showToast }) {
  const pillars = [
    { id: 'judgment', name: 'Judgment, Taste & Error-Spotting', weight: 25, prompt: 'Give candidate a subtly flawed AI-generated strategy memo; evaluate whether they spot hidden logical & data errors.' },
    { id: 'integrity', name: 'Integrity & Organizational Trust (Hard Floor ≥ 4.0)', weight: 20, prompt: 'Probe a past moment where owning an uncomfortable mistake cost short-term status.' },
    { id: 'empathy', name: 'Persuasion, Empathy & Influence', weight: 20, prompt: 'Role-play aligning two resistant stakeholders around an ambiguous trade-off.' },
    { id: 'orchestration', name: 'Live AI Orchestration Mastery', weight: 20, prompt: '45-minute open-AI work sample: observe decomposition, adversarial prompting, and verification discipline.' },
    { id: 'ownership', name: 'End-to-End Outcome Accountability', weight: 15, prompt: 'Examine past end-to-end delivery without hiding behind committee consensus.' }
  ];

  const state = loadState('ch07', { judgment: 4, integrity: 4, empathy: 4, orchestration: 4, ownership: 4 });

  function draw() {
    const weighted = pillars.reduce((acc, p) => acc + (state[p.id] * p.weight) / 100, 0);
    const floorFailed = state.integrity < 4;
    let verdict, vColor;
    if (floorFailed) {
      verdict = 'AUTOMATIC NO-HIRE / HOLD — Integrity Floor Violated (< 4.0)';
      vColor = '#F87171';
    } else if (weighted >= 4.2) {
      verdict = 'STRONG HIRE / FAST-TRACK TO DRI TRACK';
      vColor = '#34D399';
    } else if (weighted >= 3.5) {
      verdict = 'HIRE WITH CALIBRATED ONBOARDING';
      vColor = '#38BDF8';
    } else {
      verdict = 'DO NOT HIRE — Below AI-Era Bar';
      vColor = '#FBBF24';
    }

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 07 Talent Evaluation System</div>
            <h2 class="tool-title">The AI-Era Hiring &amp; Performance Rubric</h2>
            <p class="tool-subtitle">Score candidates and promotion nominees on durable human skills and live AI orchestration—with a non-negotiable Integrity Floor (Zero Brilliant-Jerk Loophole).</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch07-copy">Copy Scorecard</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div class="tool-panel">
              <h3>5-Pillar Structured Scoring (1–5)</h3>
              ${pillars.map(p => `
                <div class="rating-row" style="flex-direction:column;align-items:stretch;gap:8px;padding:12px 0;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                    <div>
                      <strong style="font-size:0.86rem;">${p.name}</strong>
                      <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-brass);margin-left:6px;">${p.weight}%</span>
                    </div>
                    <div class="rating-pills">
                      ${[1,2,3,4,5].map(v => `<button class="r-pill ${state[p.id] === v ? 'active' : ''}" data-k="${p.id}" data-v="${v}">${v}</button>`).join('')}
                    </div>
                  </div>
                  <div style="font-size:0.77rem;color:var(--text-secondary);">${p.prompt}</div>
                </div>
              `).join('')}
            </div>

            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Weighted Evaluation Score</div>
                <div class="score-big">${weighted.toFixed(2)}<span style="font-size:1.2rem;color:#94A3B8;"> / 5.00</span></div>
                <div class="score-archetype" style="color:${vColor};">${verdict}</div>
                <div class="score-desc">${floorFailed ? 'Rule enforced: High AI orchestration speed never compensates for compromised trust, credit-stealing, or synthetic honesty.' : 'Integrity floor satisfied (≥ 4.0). Calibration rule: require written evidence before panel discussion to prevent charisma bias.'}</div>
              </div>
              <div class="tool-panel">
                <h3>Pillar Contribution Profile</h3>
                ${pillars.map(p => `
                  <div class="bar-row">
                    <div class="bar-row-head"><span>${p.name.split(' (')[0]}</span><span style="font-family:var(--font-mono);">${state[p.id]}/5</span></div>
                    <div class="bar-track"><div class="bar-fill" style="width:${(state[p.id]/5)*100}%;background:${p.id==='integrity' && state.integrity<4 ? 'var(--accent-crimson)' : 'var(--accent-blue)'}"></div></div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.r-pill').forEach(btn => {
      btn.addEventListener('click', () => { state[btn.dataset.k] = Number(btn.dataset.v); saveState('ch07', state); draw(); });
    });
    container.querySelector('#ch07-copy').addEventListener('click', () => {
      copyText(`AI-ERA HIRING RUBRIC\nWeighted Score: ${weighted.toFixed(2)}/5.00\nDecision: ${verdict}\n` + pillars.map(p => `- ${p.name}: ${state[p.id]}/5`).join('\n'), showToast, 'Hiring rubric copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 8: 12-MONTH NEXT-GEN APPRENTICESHIP DESIGNER
   -------------------------------------------------------------------------- */
function renderCh08Apprenticeship(container, chapter, { showToast }) {
  const quarters = [
    { q: 'Q1 (Months 1–3)', name: 'Guided Calibration & Error-Spotting', focus: 'Weekly unassisted "Flight Simulator" drills (build from scratch without AI), followed by auditing AI outputs for hidden defects.', gate: 'Spot ≥ 85% of seeded flaws in blind domain audit.' },
    { q: 'Q2 (Months 4–6)', name: 'Paired Case Ownership with Senior Veteran', focus: 'Co-own live client/product workflows alongside a dedicated Senior Master (hard 1:3 ratio cap) with live reasoning walkthroughs.', gate: 'Defend 3 end-to-end case decisions in oral review.' },
    { q: 'Q3 (Months 7–9)', name: 'Cross-Functional Rotational Sprints', focus: 'Two 6-week rotations across adjacent functions (e.g., Product + Risk, Engineering + Customer Ops) to build systemic judgment.', gate: 'Ship 2 cross-functional workflow improvements.' },
    { q: 'Q4 (Months 10–12)', name: 'Capstone Junior DRI Launch', focus: 'Assume accountable ownership of a bounded micro-P&L or operational pod managing 3–5 specialized AI agents.', gate: 'Board-calibrated Junior DRI Certification.' }
  ];

  const state = loadState('ch08', { cohort: 24, activeQ: 0 });

  function draw() {
    const mentorsNeeded = Math.ceil(state.cohort / 3);
    const mentorHrsMonth = mentorsNeeded * 28; // ~17.5% protected time
    const q = quarters[state.activeQ];

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 08 Talent Pipeline Architecture</div>
            <h2 class="tool-title">The 12-Month Next-Gen Apprenticeship Designer</h2>
            <p class="tool-subtitle">Rebuild the broken bottom rung of the corporate ladder with protected senior mentorship, unassisted Flight Simulators, and Day-One case ownership.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch08-copy">Copy Curriculum Spec</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              <div class="filter-bar" style="margin-bottom:14px;">
                ${quarters.map((item, i) => `<button class="filter-chip ${state.activeQ === i ? 'active' : ''}" data-q="${i}">${item.q}</button>`).join('')}
              </div>
              <div class="tool-panel">
                <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-brass);font-weight:700;">${q.q}</div>
                <h3 style="margin:6px 0 10px;">${q.name}</h3>
                <p style="font-size:0.86rem;line-height:1.55;margin:0 0 14px;">${q.focus}</p>
                <div style="background:var(--bg-surface);border-left:3px solid var(--accent-emerald);padding:12px 14px;border-radius:0 6px 6px 0;font-size:0.83rem;">
                  <strong>Mandatory Promotion Gate:</strong> ${q.gate}
                </div>
              </div>
            </div>

            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Senior Mentor Charter Capacity (Hard 1:3 Cap)</div>
                <div class="score-big">${mentorsNeeded} Mentors</div>
                <div class="score-archetype">For ${state.cohort} Apprentices · ${mentorHrsMonth} Protected Hrs/Mo</div>
                <div class="score-desc">Each Senior Veteran receives <strong>17.5% protected capacity</strong> and <strong>20% annual bonus weight</strong> tied to apprentice blind-gate pass rates—preventing "helicopter teaching."</div>
              </div>
              <div class="tool-panel">
                <div class="control-group" style="margin-bottom:0;">
                  <label class="control-label"><span>Annual Entry-Level Apprenticeship Cohort</span><span class="control-val">${state.cohort} hires</span></label>
                  <input type="range" min="6" max="120" step="3" value="${state.cohort}" id="ch08-cohort" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-q]').forEach(btn => {
      btn.addEventListener('click', () => { state.activeQ = Number(btn.dataset.q); saveState('ch08', state); draw(); });
    });
    container.querySelector('#ch08-cohort').addEventListener('input', e => { state.cohort = Number(e.target.value); saveState('ch08', state); draw(); });
    container.querySelector('#ch08-copy').addEventListener('click', () => {
      copyText(`12-MONTH NEXT-GEN APPRENTICESHIP MODEL\nCohort: ${state.cohort} hires | Required Senior Mentors (1:3 cap): ${mentorsNeeded} (${mentorHrsMonth} protected hrs/mo)\n` + quarters.map(x => `- ${x.q}: ${x.name} | Gate: ${x.gate}`).join('\n'), showToast, 'Curriculum copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 9: AI TRANSPARENCY CHARTER & REGIONAL COMPLIANCE GENERATOR
   -------------------------------------------------------------------------- */
function renderCh09TransparencyCharter(container, chapter, { showToast }) {
  const presets = {
    us: { label: 'United States', floor: '≥ 10 employees', retention: '30-day raw transcript auto-delete', rules: 'Virtual-only capture; one-click opt-out; zero keystroke/mouse/webcam bossware; explicit anti-retaliation clause.' },
    eu: { label: 'European Union (GDPR + AI Act)', floor: '≥ 10 employees (DPIA mandatory)', retention: '14-day auto-delete; EU data residency', rules: 'Strict EU AI Act Art. 5(1)(f) ban on workplace emotion/sentiment inference; explicit opt-in consent; Data Protection Officer sign-off.' },
    de: { label: 'Germany (BetrVG § 87 Works Council)', floor: '≥ 15 employees (Zero Individual Telemetry)', retention: '14-day auto-delete; Joint Audit Committee', rules: 'Binding Betriebsrat co-determination agreement required before deployment; technical prohibition on individual performance scoring.' },
    global: { label: 'Global Multi-Region (Highest Common Floor)', floor: '≥ 15 employees globally', retention: '14-day auto-delete globally', rules: 'Adopts strict EU/German privacy floor worldwide so institutional intelligence scales cleanly without regional trust fractures.' }
  };

  const state = loadState('ch09', { region: 'global', orgName: 'Acme Enterprise Corp' });

  function draw() {
    const p = presets[state.region];
    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 09 Trust &amp; Oversight Policy Builder</div>
            <h2 class="tool-title">The AI Transparency Charter Generator</h2>
            <p class="tool-subtitle">Unlock institutional intelligence from meetings and sales calls without triggering the Chilling Effect or regulatory penalties.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch09-copy">Copy Full Charter Policy</button>
        </div>
        <div class="tool-body">
          <div class="filter-bar">
            ${Object.entries(presets).map(([k, v]) => `<button class="filter-chip ${state.region === k ? 'active' : ''}" data-r="${k}">${v.label}</button>`).join('')}
          </div>
          <div class="tool-grid-2">
            <div class="tool-panel">
              <h3>Organization &amp; Capture Zones</h3>
              <div class="control-group">
                <label class="control-label">Organization Name</label>
                <input class="exec-input" id="ch09-org" value="${esc(state.orgName)}" />
              </div>
              <p style="font-size:0.83rem;margin:0 0 8px;"><strong style="color:var(--accent-emerald);">GREEN ZONE (Permitted):</strong> External sales calls (disclosed), cross-functional project syncs, technical post-mortems, and shared docs with upstream ACLs.</p>
              <p style="font-size:0.83rem;margin:0 0 8px;"><strong style="color:var(--accent-brass);">AMBER ZONE (Default Opt-Out):</strong> 1:1 coaching sessions, HR discussions, early brainstorming, and M&amp;A strategy calls—one-click mute guaranteed.</p>
              <p style="font-size:0.83rem;margin:0;"><strong style="color:var(--accent-crimson);">RED ZONE (Categorically Prohibited):</strong> Keystroke logging, mouse-activity trackers, webcam emotion/attention scoring, and secret HR disciplinary mining.</p>
            </div>
            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Active Charter Profile — ${p.label}</div>
                <div class="score-big" style="font-size:2rem;">${p.floor}</div>
                <div class="score-archetype">${p.retention}</div>
                <div class="score-desc">${p.rules}</div>
              </div>
              <div class="tool-panel">
                <h3>Reciprocal Value &amp; Kill-Switch Clause</h3>
                <p style="font-size:0.83rem;color:var(--text-secondary);margin:0;">Every team whose meetings feed institutional AI synthesis receives automated action items, blocker escalation, and public contributor credit. An employee-management Joint Audit runs every 90 days with authority to suspend any tool violating these rules.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-r]').forEach(btn => {
      btn.addEventListener('click', () => { state.region = btn.dataset.r; saveState('ch09', state); draw(); });
    });
    container.querySelector('#ch09-org').addEventListener('input', e => { state.orgName = e.target.value; saveState('ch09', state); });
    container.querySelector('#ch09-copy').addEventListener('click', () => {
      copyText(`AI TRANSPARENCY CHARTER — ${state.orgName}\nJurisdiction Profile: ${p.label}\nAggregation Floor: ${p.floor}\nRetention Policy: ${p.retention}\nCompliance Safeguards: ${p.rules}\nNo-Bossware Pledge: Keystroke, webcam, and emotion tracking are strictly prohibited.`, showToast, 'Transparency Charter copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 10: AI SPARRING PARTNER & 5-GATE CRITICAL THINKING PROTOCOL
   -------------------------------------------------------------------------- */
function renderCh10CriticalThinking(container, chapter, { showToast }) {
  const gates = [
    'Gate 1 — Primary Source Verification: Every statistic, legal citation, and customer quote checked against primary records (zero unverified AI citations).',
    'Gate 2 — Adversarial Red-Team Run: Deliverable has been stress-tested by an opposing AI sparring prompt with 3 steelmanned counterarguments addressed.',
    'Gate 3 — Assumption Inversion: Core financial and strategic assumptions explicitly named and sensitivity-tested for downside failure.',
    'Gate 4 — Anti-Homogenization Audit: Generic AI filler stripped; contains proprietary company telemetry and an original, falsifiable point of view.',
    'Gate 5 — Live DRI Oral Defense: Accountable DRI can defend the entire logical chain in a live 10-minute board Q&A without reading notes.'
  ];

  const state = loadState('ch10', { team: 100, rate: 85, gates: {}, mode: 'premortem' });
  const sparring = {
    premortem: 'Assume it is 18 months from today and this initiative failed catastrophically, costing us 2x budget and a major customer loss. Write the blunt internal post-mortem identifying the 3 hidden blind spots we ignored today.',
    steelman: 'Do NOT validate my thesis. Construct the strongest, most intellectually rigorous case against this proposal that our sharpest competitor or most skeptical Board Director would make.',
    assumptions: 'Extract every implicit assumption buried in this memo. Rank the top 5 by fragility (high impact if wrong, low current evidence) and propose a 7-day empirical test for each.'
  };

  function draw() {
    // Workslop benchmark: ~40% of workers hit, ~2 hrs/incident/wk
    const annualHoursLost = Math.round(state.team * 0.40 * 1.8 * 48);
    const annualCost = annualHoursLost * state.rate;
    const passed = gates.filter((_, i) => state.gates[i]).length;

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 10 Cognitive Rigor Protocol</div>
            <h2 class="tool-title">Workslop Tax Calculator &amp; 5-Gate Verification Protocol</h2>
            <p class="tool-subtitle">Quantify the hidden rework cost of rubber-stamped AI outputs and enforce the 5 Human-Verified Quality Gates on high-stakes work.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch10-copy">Copy Provenance Stamp</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              <div class="tool-panel" style="margin-bottom:16px;">
                <h3>5-Gate Human-Verified Sign-Off (${passed}/5)</h3>
                ${gates.map((g, i) => `
                  <label class="checklist-item ${state.gates[i] ? 'checked' : ''}">
                    <input type="checkbox" data-i="${i}" ${state.gates[i] ? 'checked' : ''} />
                    <span style="font-size:0.82rem;line-height:1.45;">${g}</span>
                  </label>
                `).join('')}
              </div>

              <div class="tool-panel">
                <h3>Anti-Sycophancy Sparring Partner Prompt</h3>
                <div class="filter-bar" style="margin-bottom:10px;">
                  <button class="filter-chip ${state.mode==='premortem'?'active':''}" data-m="premortem">Pre-Mortem</button>
                  <button class="filter-chip ${state.mode==='steelman'?'active':''}" data-m="steelman">Steelman Counter</button>
                  <button class="filter-chip ${state.mode==='assumptions'?'active':''}" data-m="assumptions">Assumption Audit</button>
                </div>
                <div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:7px;padding:12px;font-family:var(--font-serif);font-size:0.88rem;margin-bottom:10px;">${sparring[state.mode]}</div>
                <button class="btn-primary-dark" id="ch10-copy-sparring">Copy Adversarial Prompt</button>
              </div>
            </div>

            <div>
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">Estimated Annual "Workslop" Rework Tax</div>
                <div class="score-big">$${(annualCost / 1000).toFixed(0)}K</div>
                <div class="score-archetype">${annualHoursLost.toLocaleString()} wasted hrs/yr across ${state.team} knowledge workers</div>
                <div class="score-desc">Based on BetterUp/Stanford HBR workslop benchmarks (40% exposed, ~1.8 hrs rework/week). Status of current deliverable: <strong>${passed === 5 ? 'APPROVED — Human-Verified' : `BLOCKED — ${5 - passed} Gates Remaining`}</strong>.</div>
              </div>
              <div class="tool-panel">
                <div class="control-group">
                  <label class="control-label"><span>Knowledge Workers in Organization</span><span class="control-val">${state.team}</span></label>
                  <input type="range" min="20" max="2000" step="20" value="${state.team}" data-f="team" />
                </div>
                <div class="control-group" style="margin-bottom:0;">
                  <label class="control-label"><span>Fully Loaded Hourly Rate ($/hr)</span><span class="control-val">$${state.rate}/hr</span></label>
                  <input type="range" min="45" max="200" step="5" value="${state.rate}" data-f="rate" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => { state.gates[cb.dataset.i] = cb.checked; saveState('ch10', state); draw(); });
    });
    container.querySelectorAll('[data-m]').forEach(btn => {
      btn.addEventListener('click', () => { state.mode = btn.dataset.m; saveState('ch10', state); draw(); });
    });
    container.querySelectorAll('input[type="range"]').forEach(inp => {
      inp.addEventListener('input', () => { state[inp.dataset.f] = Number(inp.value); saveState('ch10', state); draw(); });
    });
    container.querySelector('#ch10-copy-sparring').addEventListener('click', () => copyText(sparring[state.mode], showToast, 'Sparring prompt copied'));
    container.querySelector('#ch10-copy').addEventListener('click', () => {
      copyText(`[AI PROVENANCE HEADER]\nVerification Status: ${passed}/5 Gates Passed (${passed===5?'HUMAN-VERIFIED':'PENDING'})\nSources Audited: ${state.gates[0]?'Yes':'No'} | Adversarial Red-Team: ${state.gates[1]?'Yes':'No'} | Oral Defense Ready: ${state.gates[4]?'Yes':'No'}`, showToast, 'Provenance header copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 11: SKEPTIC ARCHETYPE DIAGNOSTIC & CONSTRUCTIVE DISSENT SIMULATOR
   -------------------------------------------------------------------------- */
function renderCh11ConstructiveDissent(container, chapter, { showToast }) {
  const archetypes = {
    craft: { name: 'The Craft Purist', signal: 'Refuses AI drafts because outputs feel generic, sloppy, or beneath customer quality standards.', diagnosis: 'High-value quality signal—NOT defiance. They are protecting your brand moat from workslop.', play: 'Appoint them Quality Bar Architect & Editorial Eval Lead. Give them veto power on customer-facing AI quality thresholds.', sla: 'Stage 2 Red-Team Seat within 10 business days.' },
    ethics: { name: 'The Ethics Guardian', signal: 'Raises concerns about data consent, algorithmic bias, IP provenance, or environmental cost.', diagnosis: 'Early regulatory & reputational radar. Ignoring them risks public backlash and legal exposure.', play: 'Invite them onto the Employee AI Advisory Council (≥40% skeptic seats) to co-design red-lines and bias test suites.', sla: 'Stage 3 Co-Designed Safeguard Sprint within 30 days.' },
    mobility: { name: 'The Mobility Realist', signal: 'Quietly withholds workflow tips or slows adoption out of rational fear of automating their own role.', diagnosis: 'Incentive misalignment—rational self-preservation under ambiguous leadership messaging.', play: 'Publish the Board-ratified No-Punishment-for-Automation Mobility Pledge (Ch. 6) and tie adoption directly to upward career paths.', sla: 'Immediate C-Suite Town Hall & written Mobility Charter.' },
    blocker: { name: 'The Bad-Faith Blocker', signal: 'Rejects audited safeguards, refuses all skill building, and actively sabotages peers even after concerns are resolved.', diagnosis: 'Rare (<5%) once legitimate concerns are addressed—distinguished by refusal to engage in good-faith co-design.', play: 'Document clear role expectations after fair reskilling and dissent channels have been offered; exit cleanly and respectfully.', sla: 'Standard performance governance after 60-day calibration.' }
  };

  const state = loadState('ch11', { active: 'craft' });

  function draw() {
    const a = archetypes[state.active];
    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 11 Cultural Governance Diagnostic</div>
            <h2 class="tool-title">Skeptic Archetype &amp; Constructive Dissent Simulator</h2>
            <p class="tool-subtitle">Decode internal resistance as diagnostic intelligence and channel vocal critics into Chief Red-Teamers and safeguard co-designers.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch11-copy">Copy Leadership Play</button>
        </div>
        <div class="tool-body">
          <div class="filter-bar">
            ${Object.entries(archetypes).map(([k, v]) => `<button class="filter-chip ${state.active === k ? 'active' : ''}" data-a="${k}">${v.name}</button>`).join('')}
          </div>
          <div class="tool-grid-2">
            <div class="tool-panel">
              <h3>Observed Organizational Signal</h3>
              <p style="font-family:var(--font-serif);font-size:1.08rem;font-style:italic;color:var(--bg-ink);margin:0 0 14px;">"${a.signal}"</p>
              <p style="font-size:0.84rem;margin:0 0 10px;"><strong>Root Diagnosis:</strong> ${a.diagnosis}</p>
              <p style="font-size:0.84rem;color:var(--accent-blue);margin:0;"><strong>Governance SLA:</strong> ${a.sla}</p>
            </div>
            <div class="score-hero-box" style="margin-bottom:0;">
              <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#F59E0B;">Recommended Executive Play</div>
              <div class="score-archetype" style="font-size:1.25rem;color:#FFFFFF;margin-top:8px;">${a.name} → Builder Conversion</div>
              <div class="score-desc" style="font-size:0.88rem;margin-top:10px;">${a.play}</div>
              <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.14);font-size:0.78rem;color:#94A3B8;">
                Closed-Loop Metric: Publish a monthly <em>"You Flagged, We Built"</em> changelog crediting employees whose dissent strengthened safeguards.
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-a]').forEach(btn => {
      btn.addEventListener('click', () => { state.active = btn.dataset.a; saveState('ch11', state); draw(); });
    });
    container.querySelector('#ch11-copy').addEventListener('click', () => {
      copyText(`CONSTRUCTIVE DISSENT PLAY — ${a.name}\nSignal: ${a.signal}\nDiagnosis: ${a.diagnosis}\nExecutive Play: ${a.play}\nSLA: ${a.sla}`, showToast, 'Leadership play copied');
    });
  }
  draw();
}

/* --------------------------------------------------------------------------
   CHAPTER 12: 12-MONTH BOARD TRANSFORMATION ROADMAP & 10-20-70 SIMULATOR
   -------------------------------------------------------------------------- */
function renderCh12RoadmapSimulator(container, chapter, { showToast }) {
  const milestones = [
    { q: 'Q1', id: 'm1', text: 'Complete 6-Dimension AI Maturity Audit & freeze non-redesigned bolt-on pilots (Ch. 1)' },
    { q: 'Q1', id: 'm2', text: 'Execute 30-Day CEO & C-Suite AI Immersion Plan with weekly live modeling (Ch. 2)' },
    { q: 'Q1', id: 'm3', text: 'Publish initial AI Transparency Charter & No-Bossware Pledge (Ch. 9)' },
    { q: 'Q2', id: 'm4', text: 'Complete Org-Chart Stress Test & choose Shrink-for-Margin vs. Scale-for-Capture model (Ch. 3)' },
    { q: 'Q2', id: 'm5', text: 'Charter first 5–10 Single-Threaded DRIs with outcome-based incentives (Ch. 4)' },
    { q: 'Q2', id: 'm6', text: 'Classify 100% core workflows into Autonomy Zones 1–4 with circuit breakers (Ch. 5)' },
    { q: 'Q3', id: 'm7', text: 'Ratify No-Punishment Mobility Pledge & launch 4-Track Internal Academy (Ch. 6)' },
    { q: 'Q3', id: 'm8', text: 'Roll out AI-Era Hiring Rubric with live-AI work samples & Integrity Floor (Ch. 7)' },
    { q: 'Q3', id: 'm9', text: 'Launch 12-Month Next-Gen Apprenticeship Guild with 1:3 protected mentor cap (Ch. 8)' },
    { q: 'Q4', id: 'm10', text: 'Enforce 5-Gate Critical Thinking Protocol & live DRI oral defense on Tier 1–2 work (Ch. 10)' },
    { q: 'Q4', id: 'm11', text: 'Operate Skeptic-Led Red-Team Council with monthly "You Flagged, We Built" reports (Ch. 11)' },
    { q: 'Q4', id: 'm12', text: 'Activate proprietary workflow telemetry loops & lock Year-2 Annual Leadership Cadence (Ch. 12)' }
  ];

  const state = loadState('ch12', { done: {}, budgetM: 20 });

  function draw() {
    const doneCount = milestones.filter(m => state.done[m.id]).length;
    const pct = Math.round((doneCount / milestones.length) * 100);
    const modelsM = (state.budgetM * 0.10).toFixed(1);
    const dataM = (state.budgetM * 0.20).toFixed(1);
    const peopleM = (state.budgetM * 0.70).toFixed(1);

    container.innerHTML = `
      <div class="tool-shell">
        <div class="tool-header">
          <div>
            <div class="tool-kicker">Chapter 12 Master Board Execution Tracker</div>
            <h2 class="tool-title">12-Month Transformation Roadmap &amp; 10-20-70 Budget Planner</h2>
            <p class="tool-subtitle">Track quarterly board phase gates across all 12 playbook deliverables and enforce BCG's verified 10-20-70 capital allocation discipline.</p>
          </div>
          <button class="btn-secondary-on-dark" id="ch12-copy">Copy Board Readiness Report</button>
        </div>
        <div class="tool-body">
          <div class="tool-grid-2">
            <div>
              ${['Q1','Q2','Q3','Q4'].map(q => `
                <div class="tool-panel" style="margin-bottom:14px;">
                  <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-brass);font-weight:700;margin-bottom:8px;">${q} BOARD PHASE GATE MILESTONES</div>
                  ${milestones.filter(m => m.q === q).map(m => `
                    <label class="checklist-item ${state.done[m.id] ? 'checked' : ''}">
                      <input type="checkbox" data-id="${m.id}" ${state.done[m.id] ? 'checked' : ''} />
                      <span style="font-size:0.82rem;line-height:1.42;">${m.text}</span>
                    </label>
                  `).join('')}
                </div>
              `).join('')}
            </div>

            <div style="position:sticky;top:128px;">
              <div class="score-hero-box">
                <div style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">12-Month Transformation Completion</div>
                <div class="score-big">${pct}%</div>
                <div class="score-archetype">${doneCount} of 12 Playbook Deliverables Operational</div>
                <div class="score-desc">Compounding Moat Status: ${pct >= 75 ? 'Operating System Active — Value compounds automatically as frontier model costs fall.' : 'In Transition — Complete Q1–Q3 structural gates before scaling autonomous fleets.'}</div>
              </div>

              <div class="tool-panel">
                <h3>10-20-70 Capital Allocation Planner</h3>
                <div class="control-group">
                  <label class="control-label"><span>Total 12-Month AI Transformation Budget</span><span class="control-val">$${state.budgetM}M</span></label>
                  <input type="range" min="2" max="200" step="2" value="${state.budgetM}" id="ch12-budget" />
                </div>
                <div class="bar-row">
                  <div class="bar-row-head"><span>10% Algorithms &amp; Model APIs</span><span style="font-family:var(--font-mono);">$${modelsM}M</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:10%;"></div></div>
                </div>
                <div class="bar-row">
                  <div class="bar-row-head"><span>20% Data Architecture, ACLs &amp; Evals</span><span style="font-family:var(--font-mono);">$${dataM}M</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:20%;background:var(--accent-brass);"></div></div>
                </div>
                <div class="bar-row" style="margin-bottom:0;">
                  <div class="bar-row-head"><span>70% Workflow Redesign, DRIs &amp; Reskilling</span><span style="font-family:var(--font-mono);">$${peopleM}M</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:70%;background:var(--accent-emerald);"></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => { state.done[cb.dataset.id] = cb.checked; saveState('ch12', state); draw(); });
    });
    container.querySelector('#ch12-budget').addEventListener('input', e => { state.budgetM = Number(e.target.value); saveState('ch12', state); draw(); });
    container.querySelector('#ch12-copy').addEventListener('click', () => {
      copyText(`12-MONTH AI-NATIVE TRANSFORMATION STATUS\nCompletion: ${pct}% (${doneCount}/12 Board Deliverables)\n10-20-70 Budget ($${state.budgetM}M): $${modelsM}M Models | $${dataM}M Data/Evals | $${peopleM}M Workflow/Org/Talent`, showToast, 'Board status report copied');
    });
  }
  draw();
}

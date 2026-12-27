(() => {
  const UNIFIED_KEY = 'memory_palace_unified_v2';
  const REVIEW_KEY = 'memory-palace-review-v1';
  const LEGACY_KEYS = [
    { key: 'memory_palace_feedback_v1', scope: '3D / Story' },
    { key: 'semblance-script-v1', scope: 'Script' },
    { key: 'semblance-storyboard-v1', scope: 'Storyboard' },
    { key: 'semblance-video-v1', scope: 'Video' }
  ];

  let cachedPalace = null;

  function resolvePalaceJsonUrl() {
    const p = location.pathname;
    if (p.includes('/palaces/seven-objects/methodology/')) return '../palace.json';
    if (p.includes('/palaces/seven-objects/')) return 'palace.json';
    return 'palaces/seven-objects/palace.json';
  }

  async function loadPalace() {
    if (cachedPalace) return cachedPalace;
    try {
      const res = await fetch(resolvePalaceJsonUrl());
      if (!res.ok) throw new Error('HTTP ' + res.status);
      cachedPalace = await res.json();
      return cachedPalace;
    } catch {
      return null;
    }
  }

  function defaultState(palace) {
    const baseline = palace?.baseline ? [{
      ...palace.baseline,
      timestamp: '2026-12-26T08:00:00Z',
      delayLabel: 'baseline (shower)',
      delayMinutes: 1440,
      durationSec: null,
      confidence: 4,
      hintsUsed: 0,
      substitutions: [],
      transpositions: []
    }] : [];

    return {
      version: '2.0.0',
      recallAttempts: baseline,
      selfLearningLoops: [
        {
          id: 'loop-beat-5-teapot',
          beat: 5,
          word: 'Teapot',
          anchor: 'Kitchen · White Carrara Marble Island',
          circumstances: 'Unaided offline recall in the shower (2026-12-26). Recalled 6/7; relied on story and partly on spatial locations.',
          hypothesis: 'Story-only chaining jumped from Dining Table (4) to Reading Alcove (6), bypassing the Kitchen Island because Beat 5 lacked a distinct threshold cue, auditory whistle, and high-contrast visual motion.',
          recommendedFix: 'Strengthen Beat 5 in 3D & 480p cut: extend hold to 8s, add rising white steam plume curling from copper teapot toward bookshelf, add kettle whistle cue, and practice Location-Only + Object-Hidden modes.',
          estimatedCostUsd: 0.53,
          approvalStatus: 'pending_approval',
          approvedAt: null,
          beforeVersion: '1.0.0',
          afterVersion: '2.0.0',
          retestScheduledFor: '10 minutes after v2.0 practice',
          lessonLearned: 'Pure narrative chaining is fragile when a room transition lacks sensory contrast; every beat needs a fixed furniture anchor + directional outgoing cue.'
        }
      ],
      approvals: [],
      costLedger: {
        actualSpendUsd: 0,
        timeInvestedMinutes: 15,
        entries: []
      },
      stageOverrides: {},
      migratedLegacy: false
    };
  }

  function getState(palace = cachedPalace) {
    try {
      const raw = localStorage.getItem(UNIFIED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    const init = defaultState(palace);
    saveState(init);
    return init;
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(UNIFIED_KEY, JSON.stringify(nextState));
      window.dispatchEvent(new CustomEvent('palace-state-changed', { detail: nextState }));
    } catch {}
    return nextState;
  }

  function getReviews() {
    try {
      const raw = JSON.parse(localStorage.getItem(REVIEW_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveReviews(list) {
    try {
      localStorage.setItem(REVIEW_KEY, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('palace-reviews-changed', { detail: list }));
    } catch {}
    return list;
  }

  function migrateLegacyFeedback() {
    const state = getState();
    if (state.migratedLegacy) return 0;
    const reviews = getReviews();
    const existingIds = new Set(reviews.map(r => r.id));
    let added = 0;

    for (const legacy of LEGACY_KEYS) {
      try {
        const raw = localStorage.getItem(legacy.key);
        if (!raw) continue;
        const obj = JSON.parse(raw);
        if (!obj || typeof obj !== 'object') continue;
        for (const [k, val] of Object.entries(obj)) {
          const text = typeof val === 'string' ? val.trim() : (val?.note || '').trim();
          const rating = typeof val === 'object' && val?.rating ? `[${val.rating}] ` : '';
          if (!text && !rating) continue;
          const id = `legacy-${legacy.key}-${k}`;
          if (existingIds.has(id)) continue;
          reviews.push({
            id,
            page: `/palaces/seven-objects/`,
            source: legacy.key,
            title: `Migrated ${legacy.scope} (${k})`,
            stage: /^\d+$/.test(k) ? k : (k.startsWith('n') && /^\d+$/.test(k.slice(1)) ? k.slice(1) : null),
            category: legacy.scope.toLowerCase(),
            priority: 'medium',
            status: 'open',
            version: '1.0.0',
            note: `${rating}${text}`.trim(),
            quote: '',
            offset: -1,
            createdAt: new Date().toISOString()
          });
          existingIds.add(id);
          added++;
        }
      } catch {}
    }

    if (added > 0) saveReviews(reviews);
    state.migratedLegacy = true;
    saveState(state);
    return added;
  }

  function computeMetrics(palace, state) {
    const attempts = state?.recallAttempts || [];
    const beats = palace?.beats || [];
    const totalWords = beats.length || 7;
    const latest = attempts[attempts.length - 1] || null;
    const bestScore = attempts.reduce((max, a) => Math.max(max, a.orderCorrect ?? a.score ?? 0), 0);

    const missCounts = {};
    for (const b of beats) missCounts[b.beat] = 0;
    for (const a of attempts) {
      if (Array.isArray(a.weakAnchors)) {
        for (const bNum of a.weakAnchors) {
          missCounts[bNum] = (missCounts[bNum] || 0) + 1;
        }
      }
      if (Array.isArray(a.missedWords)) {
        for (const w of a.missedWords) {
          const match = beats.find(b => b.word.toLowerCase() === String(w).toLowerCase());
          if (match) missCounts[match.beat] = (missCounts[match.beat] || 0) + 1;
        }
      }
    }

    const weakestAnchors = beats
      .map(b => ({ beat: b.beat, word: b.word, location: b.location, misses: missCounts[b.beat] || 0 }))
      .filter(x => x.misses > 0)
      .sort((a, b) => b.misses - a.misses);

    const delayedSeven = attempts.filter(a => (a.delayMinutes || 0) >= 10 && (a.orderCorrect ?? a.score ?? 0) === totalWords && (a.hintsUsed || 0) === 0);
    const sevenDayPass = attempts.some(a => (a.delayMinutes || 0) >= 7 * 24 * 60 && (a.orderCorrect ?? a.score ?? 0) === totalWords && (a.hintsUsed || 0) === 0);
    const kr6Unlocked = delayedSeven.length >= 2 && sevenDayPass;

    const avgSpatial = attempts.length
      ? Math.round((attempts.reduce((sum, a) => sum + ((a.spatialAccuracy ?? 0) / totalWords) * 100, 0) / attempts.length))
      : 0;

    const pendingApprovals = (palace?.productionStages || []).filter(s => s.status === 'pending_approval').length
      + (state?.selfLearningLoops || []).filter(l => l.approvalStatus === 'pending_approval').length;

    let nextAction = 'Practice the 3D spatial route (Focus: Oak Dining Table → White Marble Kitchen Island → Bookshelf) and run a blinded 10-minute recall test.';
    if (delayedSeven.length === 0) {
      nextAction = 'Practice Beat 5 (Teapot @ Kitchen Island) in Location-Only mode, then log a blinded delayed recall test.';
    } else if (delayedSeven.length === 1) {
      nextAction = 'Complete your second delayed 7/7 unaided recall test to satisfy KR4.';
    } else if (!sevenDayPass) {
      nextAction = 'Complete your 7-day unaided retention check to satisfy KR5 and unlock KR6.';
    } else {
      nextAction = 'KR4 & KR5 mastered! Unlock KR6 and supply 7 unfamiliar technical terms.';
    }

    return {
      totalAttempts: attempts.length,
      latestScore: latest ? `${latest.orderCorrect ?? latest.score}/${totalWords}` : 'No attempts',
      bestScore: `${bestScore}/${totalWords}`,
      spatialAccuracyPct: avgSpatial,
      weakestAnchors,
      delayedSevenCount: delayedSeven.length,
      sevenDayPass,
      kr6Unlocked,
      pendingApprovals,
      nextAction,
      nextTestDue: delayedSeven.length < 2 ? '10 min / 24h after v2.0 practice' : (!sevenDayPass ? '7 days post-mastery' : 'Ready for KR6')
    };
  }

  function buildCodexPrompt(palace, state, selectedReviews) {
    const metrics = computeMetrics(palace, state);
    const items = selectedReviews?.length ? selectedReviews : getReviews().filter(r => r.status !== 'resolved');
    const lines = [
      '# Memory Palace Improvement Prompt (Codex-Ready)',
      '',
      '## 1. Objective',
      palace?.objective || 'Improve unaided sequential recall using the 3D Memory Palace.',
      '',
      '## 2. Current Evidence & Weak Anchors',
      `- Latest Recall Score: ${metrics.latestScore} (Best: ${metrics.bestScore})`,
      `- Spatial Accuracy: ${metrics.spatialAccuracyPct}%`,
      `- Delayed 7/7 Attempts: ${metrics.delayedSevenCount}/2 | 7-Day Retention: ${metrics.sevenDayPass ? 'Passed' : 'Pending'}`,
      `- Weakest Anchors: ${metrics.weakestAnchors.map(w => `Beat ${w.beat} (${w.word} @ ${w.location}, ${w.misses} misses)`).join('; ') || 'None recorded'}`,
      '',
      '## 3. Selected Feedback & Requested Changes'
    ];

    if (!items.length) {
      lines.push('- No open feedback items selected.');
    } else {
      items.forEach((r, idx) => {
        lines.push(`### Item ${idx + 1}: ${r.title || r.page} [${(r.priority || 'medium').toUpperCase()} · ${r.status || 'open'}]`);
        if (r.stage) lines.push(`- Beat / Anchor: ${r.stage}`);
        if (r.category) lines.push(`- Category: ${r.category}`);
        if (r.timestamp) lines.push(`- Video Timestamp: ${r.timestamp}`);
        if (r.quote) lines.push(`- Highlighted Content: "${r.quote}"`);
        lines.push(`- Requested Change: ${r.note || '(no note)'}`);
        if (r.screenshotName) lines.push(`- Attached Screenshot: ${r.screenshotName}`);
        lines.push('');
      });
    }

    lines.push(
      '## 4. Affected Files',
      '- `palaces/seven-objects/palace.json`',
      '- `palaces/seven-objects/palace.html`',
      '- `palaces/seven-objects/recall-test.html`',
      '- `palaces/seven-objects/self-learning.html`',
      '',
      '## 5. Acceptance Criteria',
      '- Preserve existing feedback and single-source consistency in `palace.json`.',
      '- Verify targeted change improves recall on affected anchor without breaking 7/7 route.',
      '- Require explicit user approval before any paid image, narration, or video generation.'
    );

    return lines.join('\n');
  }

  function exportBackup() {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      unified: getState(),
      reviews: getReviews()
    }, null, 2);
  }

  function importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (parsed.unified) saveState(parsed.unified);
    if (Array.isArray(parsed.reviews)) saveReviews(parsed.reviews);
    return true;
  }

  window.PalaceStore = {
    UNIFIED_KEY,
    REVIEW_KEY,
    loadPalace,
    getState,
    saveState,
    getReviews,
    saveReviews,
    migrateLegacyFeedback,
    computeMetrics,
    buildCodexPrompt,
    exportBackup,
    importBackup
  };

  // Run non-destructive migration on load
  loadPalace().then(() => migrateLegacyFeedback());
})();

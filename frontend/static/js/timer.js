// ═══════════════════════════════════════════════════════════════
// timer.js — study session timer + hourly motivational quotes
// ═══════════════════════════════════════════════════════════════

const QUOTES = [
  // Consistency & showing up
  "Consistency beats intensity. Show up every single day.",
  "The secret of your future is hidden in your daily routine.",
  "Success is the sum of small efforts repeated day in and day out.",
  "You don't rise to the level of your goals, you fall to the level of your systems.",
  "Motivation gets you started. Habit keeps you going.",
  "Every day you practice is a day you get better.",
  "Small daily improvements lead to stunning long-term results.",
  "It's not about being the best. It's about being better than yesterday.",
  "Discipline is doing what needs to be done even when you don't feel like doing it.",
  "The difference between who you are and who you want to be is what you do.",
  "What you do every day matters more than what you do once in a while.",
  "One good session beats ten perfect plans that never start.",
  "Show up when it's hard. That's when character is built.",
  "Repetition is the mother of all learning.",
  "Every log entry is a vote for the person you're becoming.",
  "Your habits shape your identity. Choose them wisely.",
  "The person who shows up daily wins in the long run.",
  "Forget motivation. Build the habit. Results follow.",
  "Missing one day happens. Missing two days builds a new habit.",
  "Study a little every day. The compound interest is extraordinary.",

  // Learning & growth
  "Every expert was once a complete beginner. You're on your way.",
  "Learning is not a destination. It's a lifelong journey.",
  "The more you learn, the more you realize how much you don't know.",
  "Growth begins at the end of your comfort zone.",
  "Struggling with a concept means your brain is rewiring itself.",
  "Confused? Good. Confusion is the feeling of learning.",
  "Understanding takes time. That's not failure — that's the process.",
  "The brain is a muscle. Every hard problem makes it stronger.",
  "You don't truly learn something until you can teach it.",
  "Reading is downloading someone else's lifetime of experience.",
  "Knowledge compounds. What you learn today pays dividends forever.",
  "There is no wasted learning. Every concept connects to another.",
  "Mastery is not a sprint. It's a lifetime of deliberate practice.",
  "The gap between beginner and expert is filled entirely by hours.",
  "Learn to be comfortable not knowing. Curiosity lives there.",
  "Every bug you fix teaches you something no tutorial can.",
  "Understanding the why is worth ten times memorizing the what.",
  "Hard concepts don't break smart people. They make them.",
  "You are smarter today than you were yesterday. Keep going.",
  "The only way to learn is to do, struggle, fail, and try again.",
  "Depth over breadth. Know fewer things better.",
  "What seems impossible today will feel obvious in six months.",
  "You can learn anything. It just takes time and the right approach.",
  "Intelligence grows. It is not fixed. Believe that.",
  "The fastest way to learn is to be slightly over your head.",

  // Persistence & hard days
  "Hard days are teaching days. Embrace the struggle.",
  "The struggle you feel today is the strength you feel tomorrow.",
  "It always seems impossible until it is done.",
  "Progress is rarely linear. Trust the overall direction.",
  "A slow walk in the right direction beats a sprint in the wrong one.",
  "You were not built for easy. You were built for this.",
  "Fall seven times. Stand up eight.",
  "Persistence is proof that you believe in what you're building.",
  "The people who succeed are the ones who kept going when it was hard.",
  "Setbacks are setups for comebacks.",
  "Difficult roads often lead to the most beautiful destinations.",
  "If it were easy, everyone would do it. You're not everyone.",
  "Endurance is the highest proof of skill.",
  "Tired is temporary. Giving up is permanent.",
  "The darkest hour is just before dawn.",
  "Pressure makes diamonds. You're in the press right now.",
  "Every hard session you finish proves you can handle hard things.",
  "Resilience is built in the moments you choose to continue.",
  "Bad days end. Good habits remain.",
  "Your current struggle is setting up your next breakthrough.",

  // Focus & deep work
  "Deep work is a superpower in the age of distraction.",
  "One hour of focused study beats three hours of half-attention.",
  "Close the tabs. Silence the phone. Do the work.",
  "The quality of your attention determines the quality of your learning.",
  "Focused effort compounds faster than scattered effort.",
  "Single-tasking is the most underrated skill in tech.",
  "Protect your deep work hours like you protect your health.",
  "A distracted mind learns nothing. A focused mind learns everything.",
  "Flow state is where learning actually happens.",
  "Turn off notifications. Your future self will thank you.",

  // Tech & coding specific
  "Every 10x engineer was once a 1x engineer who didn't quit.",
  "Good code is written twice: first to work, then to be understood.",
  "Debug like a scientist: form a hypothesis, test it, learn.",
  "Reading other people's code is half the skill.",
  "The best algorithm is the one you understand well enough to implement.",
  "System design is just thinking through trade-offs under constraints.",
  "Every LeetCode problem you finish makes the next one easier.",
  "Patterns repeat. Master the pattern, not just the problem.",
  "You don't need to memorize everything. You need to know how to think.",
  "The best engineers are relentless learners, not geniuses.",
  "Writing clean code is a form of respect for your future self.",
  "Data structures are the vocabulary of a programmer. Learn them.",
  "Algorithms are just recipes. Break them down step by step.",
  "Build projects. Theory without practice is incomplete.",
  "Every great system started with a bad first draft.",
  "The code you write today will be read many more times than it is written.",
  "Terminal fluency is a multiplier on everything else you do.",
  "Learn the fundamentals deeply. Frameworks come and go.",
  "A good commit message is a gift to your future self.",
  "Break the problem into smaller problems. Then solve those.",
  "Rubber duck debugging works because explaining forces clarity.",
  "The best way to learn a framework is to build something real with it.",
  "Understanding time complexity transforms how you think about solutions.",
  "Every senior engineer was a junior who just kept asking questions.",
  "Code review is free education. Embrace the feedback.",

  // Mindset & belief
  "You are capable of far more than you currently believe.",
  "Your future self is watching you right now — make them proud.",
  "Believe in your ability to figure it out. You always have before.",
  "Mindset is the foundation that everything else is built on.",
  "Doubt your doubts before you doubt your abilities.",
  "You don't need talent. You need time and the right approach.",
  "The only opinion of you that matters is the one you form through action.",
  "Stop comparing your chapter 1 to someone else's chapter 20.",
  "Your potential is not a fixed number. It expands with every effort.",
  "Imposter syndrome means you're surrounded by people you can learn from.",
  "Confidence is not certainty. It's the willingness to act despite uncertainty.",
  "You are not behind. You are on your own timeline.",
  "Fear of failure is just fear of growth. Walk through it.",
  "What you think about yourself becomes your reality. Think carefully.",
  "The version of you six months from now will be grateful you started.",
  "Success is not owned. It's leased. And rent is due every day.",
  "Choose hard now so future you has it easier.",
  "Done is better than perfect. Ship it, learn, iterate.",
  "Progress requires accepting that you'll be bad at things before you're good.",
  "The right time to start was yesterday. The next best time is now.",

  // Goals & purpose
  "A goal without a plan is just a wish.",
  "Know your why. When the how gets hard, the why keeps you moving.",
  "Clarity on your goal is the first step toward achieving it.",
  "Every hour you invest today compounds into your dream role tomorrow.",
  "The best time to plant a tree was twenty years ago. The second best is now.",
  "Visualize where you're going. Then take the next small step to get there.",
  "Short-term pain. Long-term gain. Keep the long view in mind.",
  "You're not just learning to pass interviews. You're building a career.",
  "Define success on your own terms. Then chase it relentlessly.",
  "Break your big goal into a series of problems you can solve today.",
  "A milestone completed is proof you're capable of the next one.",
  "Your career is a marathon, not a sprint. Pace yourself and keep going.",
  "Every week you finish is a week closer to where you want to be.",
  "The person who lands the dream role is the one who outprepared everyone.",

  // Time & urgency
  "Time is the one resource you cannot get back. Use it deliberately.",
  "You have the same hours in a day as every person you admire.",
  "Start before you feel ready. Readiness comes from starting.",
  "Every hour not spent learning is an hour your competition is.",
  "Urgency without panic. Work steadily, work purposefully.",
  "The journey of a thousand miles begins with a single line of code.",
  "Don't count the days. Make the days count.",
  "Act as if the person you want to become is already watching.",
  "Wasted time never comes back. Invested time pays forever.",
  "You will look back on these days as the foundation of everything.",

  // Energy & wellbeing
  "Rest is not quitting. Rest is refueling.",
  "Sleep is a learning tool. Your brain consolidates while you rest.",
  "A short walk clears the mind more than an hour of forcing it.",
  "Energy management matters as much as time management.",
  "Take care of your body. It's carrying your brain to your goals.",
  "Breaks are not wasted time. They're part of the process.",
  "Sustainable pace beats heroic bursts that lead to burnout.",
  "Celebrate small wins. They power the next push.",
  "Progress deserves to be noticed, even when it feels small.",
  "Be patient with yourself. Transformation takes longer than a week.",

  // Wisdom & perspective
  "The expert in anything was once the beginner who refused to quit.",
  "Success leaves clues. Study those who went before you.",
  "Embrace the beginner's mind. Curiosity is more powerful than knowledge.",
  "Humility accelerates learning. Ego slows it down.",
  "The best investment you'll ever make is in your own skills.",
  "Knowledge you earn through struggle stays longer than knowledge given.",
  "Teach what you learn. It cements understanding like nothing else.",
  "Every great career is built on thousands of tiny decisions to keep going.",
  "Yesterday's limit is today's warm-up.",
  "The further you go, the more you'll appreciate how far you've come.",
  "Comparison is the thief of progress. Run your own race.",
  "Be the student who asks questions. That student grows the fastest.",
  "Feedback is a gift. Seek it. Use it. Be grateful for it.",
  "The people most worth learning from are the ones who keep learning.",
  "Your circumstances don't determine your destination. Your decisions do.",

  // Interview & career
  "Every mock interview is practice. Every real interview is a lesson.",
  "Preparation is the confidence you carry into the room.",
  "System design is storytelling about trade-offs. Practice telling the story.",
  "Behavioral questions test how you think, not just what you did.",
  "The offer letter goes to the candidate who prepared when others relaxed.",
  "Communication is half the interview. Clear thinking, clear speaking.",
  "Think out loud. Interviewers want to see your process.",
  "One rejection is data. Multiple rejections are a map to improvement.",
  "Rejection is redirection. The right opportunity is still ahead.",
  "Every interview, good or bad, is a practice run for the next one.",
  "Preparation is silent. Results are loud.",
  "The best candidates are the ones who kept preparing after a bad day.",

  // Short punchy reminders
  "Show up. Do the work. Trust the process.",
  "One more problem. One more concept. One more day forward.",
  "Not finished yet. And that's the point.",
  "Today's effort is tomorrow's edge.",
  "Slow is smooth. Smooth is fast.",
  "Progress, not perfection.",
  "Earn your rest.",
  "You've got this. Do the work.",
  "One step. Right now. That's all.",
  "Keep building.",
  "Every day a little stronger.",
  "Stay curious. Stay consistent.",
  "Trust the work.",
  "Be the engineer you want to hire.",
  "Log it. Learn it. Level up.",
];

// ── Quote rotation (changes every hour) ───────────────────────
let _quoteCheckInterval = null;
let _currentQuoteIdx = -1;

function getHourlyQuoteIndex() {
  const hoursSinceEpoch = Math.floor(Date.now() / (1000 * 60 * 60));
  return hoursSinceEpoch % QUOTES.length;
}

function showQuote(idx, animate) {
  const el = document.getElementById('dashboard-quote-text');
  if (!el) return;
  if (animate) {
    el.classList.remove('quote-visible');
    setTimeout(() => {
      el.textContent = QUOTES[idx];
      el.classList.add('quote-visible');
    }, 300);
  } else {
    el.textContent = QUOTES[idx];
    el.classList.add('quote-visible');
  }
  _currentQuoteIdx = idx;
}

function initSidebarQuote() {
  const idx = getHourlyQuoteIndex();
  showQuote(idx, false);

  // Check every minute — advance quote if the hour ticked over
  _quoteCheckInterval = setInterval(() => {
    const newIdx = getHourlyQuoteIndex();
    if (newIdx !== _currentQuoteIdx) showQuote(newIdx, true);
  }, 60 * 1000);
}

// ── Study session timer ────────────────────────────────────────
let _timerStart    = null;
let _timerElapsed  = 0;
let _timerRunning  = false;
let _timerInterval = null;
let _timerState    = 'idle'; // 'idle' | 'running' | 'paused'

function _timerUpdateBtns() {
  const toggleBtn = document.getElementById('timer-toggle-btn');
  const stopBtn   = document.getElementById('timer-stop-btn');
  
  if (toggleBtn) {
    if (_timerState === 'running') {
      toggleBtn.textContent = 'Pause';
      toggleBtn.className = 'timer-pause-btn';
    } else if (_timerState === 'paused') {
      toggleBtn.textContent = 'Resume';
      toggleBtn.className = 'timer-start-btn';
    } else {
      toggleBtn.textContent = 'Start';
      toggleBtn.className = 'timer-start-btn';
    }
  }
  
  if (stopBtn) stopBtn.disabled = _timerState === 'idle';
}

function timerTick() {
  if (!_timerRunning) return;
  const el = document.getElementById('timer-display');
  if (el) el.textContent = formatTimer(_timerElapsed + (Date.now() - _timerStart));
}

function formatTimer(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function timerToggle() {
  if (_timerState === 'running') {
    timerPause();
  } else {
    timerStart();
  }
}

function timerStart() {
  if (_timerState === 'running') return;
  _timerStart   = Date.now();
  _timerRunning = true;
  _timerState   = 'running';
  _timerInterval = setInterval(timerTick, 1000);
  _timerUpdateBtns();
}

function timerPause() {
  if (_timerState !== 'running') return;
  _timerElapsed += Date.now() - _timerStart;
  _timerRunning  = false;
  _timerState    = 'paused';
  clearInterval(_timerInterval);
  _timerUpdateBtns();
}

function timerStop() {
  _timerRunning  = false;
  _timerElapsed  = 0;
  _timerStart    = null;
  _timerState    = 'idle';
  clearInterval(_timerInterval);
  const display = document.getElementById('timer-display');
  if (display) display.textContent = '00:00:00';
  _timerUpdateBtns();
}

// ── Pomodoro timer ────────────────────────────────────────────
const POMO_CIRC = 2 * Math.PI * 32; // r=32 → ≈ 201.06

let _pomoFocusMins   = 25;
let _pomoRunning     = false;
let _pomoInterval    = null;
let _pomoMode        = 'focus';
let _pomoSession     = 0;
let _pomoTotal       = 25 * 60;
let _pomoRemaining   = 25 * 60;
let _pomoInitialized = false;

function _pomoBreakSecs()     { return Math.round(_pomoFocusMins / 5) * 60; }
function _pomoLongBreakSecs() { return Math.round(_pomoFocusMins / 5) * 3 * 60; }
function _pomoFocusSecs()     { return _pomoFocusMins * 60; }

function _pomoUpdateUI() {
  const arc  = document.getElementById('pomo-arc');
  const disp = document.getElementById('pomo-display');
  const mode = document.getElementById('pomo-mode');
  const sess = document.getElementById('pomo-sessions');
  if (!disp) return;

  if (arc) {
    const pct = _pomoRemaining / _pomoTotal;
    arc.style.strokeDashoffset = POMO_CIRC * (1 - pct);
    const colors = { focus: 'var(--gold)', break: 'var(--ai)', longbreak: 'var(--sd)' };
    arc.style.stroke = colors[_pomoMode];
  }

  const m = Math.floor(_pomoRemaining / 60);
  const s = _pomoRemaining % 60;
  disp.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

  if (mode) {
    const labels = { focus: 'FOCUS', break: 'BREAK', longbreak: 'LONG BREAK' };
    mode.textContent  = labels[_pomoMode];
    mode.dataset.mode = _pomoMode;
  }

  if (sess) {
    sess.innerHTML = Array.from({length: 4}, (_, i) => {
      const done   = i < _pomoSession;
      const active = !done && _pomoMode === 'focus' && i === _pomoSession && _pomoRunning;
      const cls = done ? 'pomo-dot pomo-dot-done' : active ? 'pomo-dot pomo-dot-active' : 'pomo-dot';
      return `<span class="${cls}"></span>`;
    }).join('');
  }

  // Highlight active preset button
  document.querySelectorAll('.pomo-preset-btn').forEach(btn => {
    btn.classList.toggle('pomo-preset-active', parseInt(btn.dataset.mins) === _pomoFocusMins);
  });
}

function _pomoTick() {
  _pomoRemaining = Math.max(0, _pomoRemaining - 1);
  _pomoUpdateUI();
  if (_pomoRemaining === 0) {
    _pomoRunning = false;
    clearInterval(_pomoInterval);
    _pomoNotify();
    setTimeout(_pomoAdvance, 600);
  }
}

function _pomoNotify() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const msgs = {
    focus:     'Focus done! Take a break.',
    break:     'Break over. Back to focus.',
    longbreak: 'Long break done. New cycle starting!',
  };
  new Notification('LearnTrack · Pomodoro', { body: msgs[_pomoMode] });
}

function _pomoAdvance() {
  if (_pomoMode === 'focus') {
    _pomoSession++;
    if (_pomoSession >= 4) {
      _pomoSession  = 0;
      _pomoMode     = 'longbreak';
      _pomoTotal    = _pomoLongBreakSecs();
    } else {
      _pomoMode     = 'break';
      _pomoTotal    = _pomoBreakSecs();
    }
  } else {
    _pomoMode  = 'focus';
    _pomoTotal = _pomoFocusSecs();
  }
  _pomoRemaining = _pomoTotal;
  const btn = document.getElementById('pomo-toggle-btn');
  if (btn) btn.textContent = 'Start';
  _pomoUpdateUI();
}

function pomoSetFocus(mins) {
  if (_pomoRunning) return; // don't switch mid-session
  _pomoFocusMins = mins;
  if (_pomoMode === 'focus') {
    _pomoTotal     = _pomoFocusSecs();
    _pomoRemaining = _pomoTotal;
  }
  _pomoUpdateUI();
}

function pomoToggle() {
  const btn = document.getElementById('pomo-toggle-btn');
  if (_pomoRunning) {
    _pomoRunning = false;
    clearInterval(_pomoInterval);
    if (btn) btn.textContent = 'Start';
  } else {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    _pomoRunning = true;
    _pomoInterval = setInterval(_pomoTick, 1000);
    if (btn) btn.textContent = 'Pause';
  }
  _pomoUpdateUI();
}

function pomoReset() {
  _pomoRunning   = false;
  clearInterval(_pomoInterval);
  _pomoMode      = 'focus';
  _pomoSession   = 0;
  _pomoTotal     = _pomoFocusSecs();
  _pomoRemaining = _pomoTotal;
  const btn = document.getElementById('pomo-toggle-btn');
  if (btn) btn.textContent = 'Start';
  _pomoUpdateUI();
}

function initPomodoro() {
  if (_pomoInitialized) return;
  _pomoInitialized = true;
  _pomoUpdateUI();
}

function timerLog() {
  const totalMs = _timerElapsed + (_timerRunning ? Date.now() - _timerStart : 0);
  const totalHours = Math.round((totalMs / 3600000) * 4) / 4;
  if (totalHours < 0.1) { showSnack('Timer too short to log (min ~6 min).', 'error'); return; }
  switchPage('addlog');
  const dateEl = document.getElementById('f-date');
  const hoursEl = document.getElementById('f-hours');
  if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
  if (hoursEl) hoursEl.value = totalHours;
  if (typeof updateLogWeekFromDate === 'function') updateLogWeekFromDate();
  showSnack(`${totalHours}h pre-filled from timer.`, 'success');
}

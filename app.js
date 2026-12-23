(() => {
  'use strict';

  const STORAGE_KEY = 'quizcraft_best_score_v1';
  const ALL_TOPICS = 'All Topics';

  // DOM References
  const screens = {
    start: document.getElementById('start-screen'),
    quiz: document.getElementById('quiz-screen'),
    result: document.getElementById('result-screen'),
  };

  const bestScoreValue = document.getElementById('best-score-value');
  const categoryChipsEl = document.getElementById('category-chips');
  const countButtons = Array.from(document.querySelectorAll('#count-segmented .seg-btn'));
  const timerButtons = Array.from(document.querySelectorAll('#timer-segmented .seg-btn'));
  const startBtn = document.getElementById('start-btn');

  const questionCounterEl = document.getElementById('question-counter');
  const questionCategoryEl = document.getElementById('question-category');
  const liveScoreEl = document.getElementById('live-score');
  const timerPillEl = document.getElementById('timer-pill');
  const timerTextEl = document.getElementById('timer-text');
  const progressTrackEl = document.getElementById('progress-track');
  const progressFillEl = document.getElementById('progress-fill');
  const questionTextEl = document.getElementById('question-text');
  const optionsListEl = document.getElementById('options-list');
  const feedbackBannerEl = document.getElementById('feedback-banner');
  const feedbackStatusEl = document.getElementById('feedback-status');
  const feedbackExplanationEl = document.getElementById('feedback-explanation');
  const quitBtn = document.getElementById('quit-btn');
  const nextBtn = document.getElementById('next-btn');

  const scoreRingEl = document.getElementById('score-ring');
  const resultPercentEl = document.getElementById('result-percent');
  const resultFractionEl = document.getElementById('result-fraction');
  const gradeBadgeEl = document.getElementById('grade-badge');
  const resultTitleEl = document.getElementById('result-title');
  const resultMessageEl = document.getElementById('result-message');
  const statCorrectEl = document.getElementById('stat-correct');
  const statWrongEl = document.getElementById('stat-wrong');
  const statTimeEl = document.getElementById('stat-time');
  const statAccuracyEl = document.getElementById('stat-accuracy');
  const retryBtn = document.getElementById('retry-btn');
  const changeTopicBtn = document.getElementById('change-topic-btn');
  const toggleReviewBtn = document.getElementById('toggle-review-btn');
  const reviewPanelEl = document.getElementById('review-panel');
  const reviewListEl = document.getElementById('review-list');

  // Application State
  const state = {
    selectedCategory: ALL_TOPICS,
    requestedCount: 5,
    secondsPerQuestion: 20,
    questions: [],
    currentIndex: 0,
    score: 0,
    answeredCurrent: false,
    answers: [],
    timerId: null,
    remainingSeconds: 0,
    quizStartTime: 0,
    totalElapsedSeconds: 0,
  };

  function init() {
    renderBestScore();
    renderCategoryChips();
    bindEvents();
  }

  function getQuestionsBank() {
    return Array.isArray(window.QUIZ_QUESTIONS) ? window.QUIZ_QUESTIONS : [];
  }

  function renderBestScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        bestScoreValue.textContent = `${saved}%`;
      } else {
        bestScoreValue.textContent = '—';
      }
    } catch {
      bestScoreValue.textContent = '—';
    }
  }

  function saveBestScore(percent) {
    try {
      const currentBest = Number(localStorage.getItem(STORAGE_KEY) || 0);
      if (percent > currentBest) {
        localStorage.setItem(STORAGE_KEY, String(percent));
        renderBestScore();
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function renderCategoryChips() {
    const bank = getQuestionsBank();
    const categories = [ALL_TOPICS, ...new Set(bank.map((q) => q.category))];
    categoryChipsEl.innerHTML = '';

    categories.forEach((category) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip${category === state.selectedCategory ? ' active' : ''}`;
      btn.textContent = category;
      btn.setAttribute('aria-checked', String(category === state.selectedCategory));
      btn.addEventListener('click', () => {
        state.selectedCategory = category;
        Array.from(categoryChipsEl.children).forEach((el) => {
          const isActive = el.textContent === category;
          el.classList.toggle('active', isActive);
          el.setAttribute('aria-checked', String(isActive));
        });
      });
      categoryChipsEl.appendChild(btn);
    });
  }

  function bindEvents() {
    countButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.requestedCount = Number(btn.dataset.count);
        updateSegmented(countButtons, btn);
      });
    });

    timerButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.secondsPerQuestion = Number(btn.dataset.seconds);
        updateSegmented(timerButtons, btn);
      });
    });

    startBtn.addEventListener('click', startQuiz);
    nextBtn.addEventListener('click', handleNext);
    quitBtn.addEventListener('click', () => {
      stopTimer();
      showScreen('start');
    });

    retryBtn.addEventListener('click', startQuiz);
    changeTopicBtn.addEventListener('click', () => showScreen('start'));
    toggleReviewBtn.addEventListener('click', toggleReviewPanel);

    document.addEventListener('keydown', handleKeydown);
  }

  function updateSegmented(buttons, activeBtn) {
    buttons.forEach((b) => {
      const isActive = b === activeBtn;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-checked', String(isActive));
    });
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      const active = key === name;
      el.hidden = !active;
      el.classList.toggle('active', active);
    });
  }

  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startQuiz() {
    const bank = getQuestionsBank();
    const pool =
      state.selectedCategory === ALL_TOPICS
        ? bank
        : bank.filter((q) => q.category === state.selectedCategory);

    if (pool.length === 0) {
      return;
    }

    const shuffled = shuffleArray(pool);
    const limit = Math.min(state.requestedCount, shuffled.length);

    state.questions = shuffled.slice(0, limit);
    state.currentIndex = 0;
    state.score = 0;
    state.answers = [];
    state.answeredCurrent = false;
    state.quizStartTime = Date.now();

    reviewPanelEl.hidden = true;
    toggleReviewBtn.setAttribute('aria-expanded', 'false');
    toggleReviewBtn.textContent = 'Review Answers';

    showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    stopTimer();
    state.answeredCurrent = false;

    const q = state.questions[state.currentIndex];
    const total = state.questions.length;
    const displayNum = state.currentIndex + 1;

    questionCounterEl.textContent = `Question ${displayNum} of ${total}`;
    questionCategoryEl.textContent = q.category;
    liveScoreEl.textContent = `Score: ${state.score}`;
    questionTextEl.textContent = q.question;

    const progressPct = Math.round((state.currentIndex / total) * 100);
    progressFillEl.style.width = `${progressPct}%`;
    progressTrackEl.setAttribute('aria-valuenow', String(progressPct));

    feedbackBannerEl.hidden = true;
    feedbackBannerEl.className = 'feedback-banner';
    nextBtn.disabled = true;
    nextBtn.textContent = displayNum === total ? 'View Results' : 'Next Question';

    optionsListEl.innerHTML = '';
    q.options.forEach((optionText, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.index = String(index);

      const keySpan = document.createElement('span');
      keySpan.className = 'option-key';
      keySpan.textContent = String(index + 1);

      const textSpan = document.createElement('span');
      textSpan.className = 'option-text';
      textSpan.textContent = optionText;

      btn.appendChild(keySpan);
      btn.appendChild(textSpan);
      btn.addEventListener('click', () => selectAnswer(index));
      optionsListEl.appendChild(btn);
    });

    startTimer();
  }

  function startTimer() {
    if (state.secondsPerQuestion <= 0) {
      timerPillEl.hidden = true;
      return;
    }

    timerPillEl.hidden = false;
    state.remainingSeconds = state.secondsPerQuestion;
    updateTimerDisplay();

    state.timerId = window.setInterval(() => {
      state.remainingSeconds -= 1;
      updateTimerDisplay();

      if (state.remainingSeconds <= 0) {
        stopTimer();
        handleTimeout();
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay() {
    timerTextEl.textContent = `${state.remainingSeconds}s`;
    timerPillEl.classList.remove('warning', 'danger');
    if (state.remainingSeconds <= 5) {
      timerPillEl.classList.add('danger');
    } else if (state.remainingSeconds <= 10) {
      timerPillEl.classList.add('warning');
    }
  }

  function selectAnswer(selectedIndex) {
    if (state.answeredCurrent) return;
    state.answeredCurrent = true;
    stopTimer();

    const q = state.questions[state.currentIndex];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) {
      state.score += 1;
    }

    state.answers.push({
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      timedOut: false,
      explanation: q.explanation,
    });

    revealFeedback(selectedIndex, q.correctIndex, isCorrect, false, q.explanation);
  }

  function handleTimeout() {
    if (state.answeredCurrent) return;
    state.answeredCurrent = true;

    const q = state.questions[state.currentIndex];
    state.answers.push({
      question: q.question,
      options: q.options,
      selectedIndex: null,
      correctIndex: q.correctIndex,
      isCorrect: false,
      timedOut: true,
      explanation: q.explanation,
    });

    revealFeedback(null, q.correctIndex, false, true, q.explanation);
  }

  function revealFeedback(selectedIndex, correctIndex, isCorrect, timedOut, explanation) {
    const optionButtons = Array.from(optionsListEl.querySelectorAll('.option-btn'));
    optionButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === correctIndex) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex && !isCorrect) {
        btn.classList.add('wrong');
      }
    });

    liveScoreEl.textContent = `Score: ${state.score}`;
    const total = state.questions.length;
    const completedPct = Math.round(((state.currentIndex + 1) / total) * 100);
    progressFillEl.style.width = `${completedPct}%`;
    progressTrackEl.setAttribute('aria-valuenow', String(completedPct));

    feedbackBannerEl.hidden = false;
    feedbackBannerEl.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    if (timedOut) {
      feedbackStatusEl.textContent = "Time's up! Marked as incorrect.";
    } else {
      feedbackStatusEl.textContent = isCorrect ? 'Correct!' : 'Incorrect';
    }
    feedbackExplanationEl.textContent = explanation;

    nextBtn.disabled = false;
  }

  function handleNext() {
    if (!state.answeredCurrent) return;
    if (state.currentIndex + 1 < state.questions.length) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    stopTimer();
    state.totalElapsedSeconds = Math.max(1, Math.round((Date.now() - state.quizStartTime) / 1000));

    const total = state.questions.length;
    const correct = state.score;
    const wrong = total - correct;
    const percent = Math.round((correct / total) * 100);

    saveBestScore(percent);

    scoreRingEl.style.setProperty('--pct', String(percent));
    resultPercentEl.textContent = `${percent}%`;
    resultFractionEl.textContent = `${correct} / ${total}`;

    const summary = getGradeSummary(percent);
    gradeBadgeEl.textContent = summary.badge;
    resultTitleEl.textContent = summary.title;
    resultMessageEl.textContent = summary.message;

    statCorrectEl.textContent = String(correct);
    statWrongEl.textContent = String(wrong);
    statTimeEl.textContent = formatDuration(state.totalElapsedSeconds);
    statAccuracyEl.textContent = `${percent}%`;

    renderReviewList();
    showScreen('result');
  }

  function getGradeSummary(percent) {
    if (percent >= 90) {
      return {
        badge: 'Outstanding',
        title: 'Quiz Master!',
        message: 'Exceptional accuracy across the board. You really know this material.',
      };
    }
    if (percent >= 70) {
      return {
        badge: 'Well Done',
        title: 'Great Job!',
        message: 'Solid performance! Review any missed questions below to lock in 100%.',
      };
    }
    if (percent >= 50) {
      return {
        badge: 'Keep Practicing',
        title: 'Good Effort!',
        message: 'You are on the right track. A quick review of the explanations will boost your score.',
      };
    }
    return {
      badge: 'Needs Review',
      title: 'Keep Learning!',
      message: 'Every mistake is a shortcut to learning. Check the answer review and try again.',
    };
  }

  function formatDuration(seconds) {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  }

  function renderReviewList() {
    reviewListEl.innerHTML = '';
    state.answers.forEach((entry, idx) => {
      const item = document.createElement('div');
      item.className = `review-item ${entry.isCorrect ? 'correct' : 'wrong'}`;

      const qTitle = document.createElement('p');
      qTitle.className = 'review-q';
      qTitle.textContent = `${idx + 1}. ${entry.question}`;

      const meta = document.createElement('div');
      meta.className = 'review-meta';

      const yourAns = document.createElement('span');
      const yourLabel = entry.timedOut
        ? 'No answer (Time expired)'
        : entry.options[entry.selectedIndex];
      yourAns.textContent = `Your answer: ${yourLabel}`;

      const correctAns = document.createElement('span');
      correctAns.textContent = `Correct answer: ${entry.options[entry.correctIndex]}`;

      const exp = document.createElement('span');
      exp.textContent = entry.explanation;

      meta.appendChild(yourAns);
      if (!entry.isCorrect) {
        meta.appendChild(correctAns);
      }
      meta.appendChild(exp);

      item.appendChild(qTitle);
      item.appendChild(meta);
      reviewListEl.appendChild(item);
    });
  }

  function toggleReviewPanel() {
    const isHidden = reviewPanelEl.hidden;
    reviewPanelEl.hidden = !isHidden;
    toggleReviewBtn.setAttribute('aria-expanded', String(isHidden));
    toggleReviewBtn.textContent = isHidden ? 'Hide Review' : 'Review Answers';
  }

  function handleKeydown(event) {
    if (screens.quiz.hidden) return;

    if (!state.answeredCurrent && ['1', '2', '3', '4'].includes(event.key)) {
      const idx = Number(event.key) - 1;
      const buttons = optionsListEl.querySelectorAll('.option-btn');
      if (buttons[idx]) {
        selectAnswer(idx);
      }
    } else if (state.answeredCurrent && event.key === 'Enter') {
      event.preventDefault();
      handleNext();
    }
  }

  init();
})();

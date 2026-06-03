// Application State
let appState = {
    questions: [],             // Loaded from questions.json
    currentQIdx: 0,            // Practice Mode current index
    solvedHistory: {},         // { pageNum: selectedOption }
    vault: [],                 // [ pageNum, ... ] - Incorrect Notes list
    theoryCurrentPage: 1,      // 1 to 235
    theoryHistory: {},         // { pageNum: true } - Track read theory slides
    activeTab: 'dashboard',
    theme: 'dark'
};

// Mock Exam State
let mockState = {
    questions: [],             // Selected questions for exam
    answers: {},               // { pageNum: markedOption }
    timer: null,
    timeLimitSeconds: 1200,
    secondsRemaining: 1200,
    currentIdx: 0,             // 0-indexed index in mock questions
    isRunning: false
};

// Vault Quiz State
let vaultQuizActive = false;
let vaultQuizIdx = 0;

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
    loadStateFromStorage();
    fetchQuestions();
    setupKeybindings();
});

// Load questions from global QUESTIONS_DATA (questions.js)
function fetchQuestions() {
    try {
        if (typeof QUESTIONS_DATA === 'undefined') {
            throw new Error("QUESTIONS_DATA is not defined. Please ensure questions.js is loaded correctly.");
        }
        appState.questions = QUESTIONS_DATA;
        console.log(`Loaded ${QUESTIONS_DATA.length} questions from questions.js`);
        
        // Initial render
        updateDashboard();
        renderChapterList();
        initPracticeTab();
        initTheoryTab();
        updateIncorrectBadge();
    } catch (err) {
        console.error("Error loading questions:", err);
        alert("기출문제 데이터(questions.js)를 불러오는 데 실패했습니다.");
    }
}

// Load persisted state from LocalStorage and SessionStorage
function loadStateFromStorage() {
    // Clear legacy local storage data if any to avoid collision
    localStorage.removeItem('compsec_solved');

    const solved = sessionStorage.getItem('compsec_solved');
    if (solved) appState.solvedHistory = JSON.parse(solved);

    const vaultList = localStorage.getItem('compsec_vault');
    if (vaultList) appState.vault = JSON.parse(vaultList);

    const theoryPage = localStorage.getItem('compsec_theory_page');
    if (theoryPage) appState.theoryCurrentPage = parseInt(theoryPage);

    const theoryHist = localStorage.getItem('compsec_theory_history');
    if (theoryHist) appState.theoryHistory = JSON.parse(theoryHist);
    else appState.theoryHistory = { "1": true }; // Page 1 visited by default

    const savedTheme = localStorage.getItem('compsec_theme');
    if (savedTheme) {
        appState.theme = savedTheme;
        applyTheme();
    }
}

// Save state to LocalStorage and SessionStorage
function saveStateToStorage() {
    sessionStorage.setItem('compsec_solved', JSON.stringify(appState.solvedHistory));
    localStorage.setItem('compsec_vault', JSON.stringify(appState.vault));
    localStorage.setItem('compsec_theory_page', appState.theoryCurrentPage.toString());
    localStorage.setItem('compsec_theory_history', JSON.stringify(appState.theoryHistory));
    localStorage.setItem('compsec_theme', appState.theme);
}

// Setup Keyboard Arrow Keys Keybindings
function setupKeybindings() {
    document.addEventListener('keydown', (e) => {
        if (appState.activeTab === 'theory') {
            if (e.key === 'ArrowLeft') {
                prevTheoryPage();
            } else if (e.key === 'ArrowRight') {
                nextTheoryPage();
            }
        } else if (appState.activeTab === 'practice') {
            if (e.key === 'ArrowLeft') {
                prevQuestion();
            } else if (e.key === 'ArrowRight') {
                nextQuestion();
            }
        } else if (appState.activeTab === 'mock' && mockState.isRunning) {
            if (e.key === 'ArrowLeft') {
                prevMockQuestion();
            } else if (e.key === 'ArrowRight') {
                nextMockQuestion();
            }
        }
    });
}

// Theme Management
function toggleTheme() {
    appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveStateToStorage();
}

function applyTheme() {
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');
    const themeText = document.getElementById('theme-text');
    
    if (appState.theme === 'light') {
        body.classList.remove('dark-theme');
        body.classList.add('light-theme');
        themeIcon.textContent = '🌙';
        themeText.textContent = '다크 모드';
    } else {
        body.classList.remove('light-theme');
        body.classList.add('dark-theme');
        themeIcon.textContent = '☀️';
        themeText.textContent = '라이트 모드';
    }
}

// Switch between navigation tabs
function switchTab(tabId) {
    // Prevent switching tabs while running mock exam without confirmation
    if (tabId !== 'mock' && mockState.isRunning) {
        if (!confirm("모의고사가 진행 중입니다. 정말 중단하고 나가시겠습니까? (현재 마킹 정보가 초기화됩니다)")) {
            return;
        }
        resetMockExam();
    }

    appState.activeTab = tabId;
    
    // Manage Sidebar Buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const activeNav = document.getElementById(`nav-${tabId}`);
    if (activeNav) activeNav.classList.add('active');
    
    // Manage Content Sections
    document.querySelectorAll('.tab-content').forEach(section => section.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active');
    
    // Trigger specific tab reloads
    if (tabId === 'dashboard') {
        updateDashboard();
    } else if (tabId === 'practice') {
        initPracticeTab();
    } else if (tabId === 'incorrect') {
        initIncorrectTab();
    } else if (tabId === 'theory') {
        initTheoryTab();
    }
}

// Update Dashboard Numbers and Progress Bars
function updateDashboard() {
    const qCount = appState.questions.length;
    if (qCount === 0) return;
    
    // Calculates total solved and accuracy
    const solvedPages = Object.keys(appState.solvedHistory);
    const solvedCount = solvedPages.length;
    const progressPercent = Math.round((solvedCount / qCount) * 100);
    
    let correctCount = 0;
    solvedPages.forEach(pNum => {
        const q = appState.questions.find(item => item.page == pNum);
        if (q && appState.solvedHistory[pNum] == q.answer) {
            correctCount++;
        }
    });
    
    const accuracy = solvedCount > 0 ? Math.round((correctCount / solvedCount) * 100) : 0;
    const vaultCount = appState.vault.length;
    
    // Calculates theory slides read progress
    const theoryPagesRead = Object.keys(appState.theoryHistory).length;
    const theoryPercent = Math.round((theoryPagesRead / 235) * 100);
    
    // Set text contents safely
    document.getElementById('stat-progress').textContent = progressPercent;
    document.getElementById('stat-solved-count').textContent = solvedCount;
    document.getElementById('stat-progress-bar').style.width = `${progressPercent}%`;
    
    document.getElementById('stat-accuracy').textContent = accuracy;
    document.getElementById('stat-incorrect-count').textContent = vaultCount;
    
    document.getElementById('stat-theory-progress').textContent = theoryPercent;
    document.getElementById('stat-theory-count').textContent = theoryPagesRead;
    
    updateIncorrectBadge();
}

function updateIncorrectBadge() {
    const badge = document.getElementById('incorrect-badge');
    if (badge) {
        const count = appState.vault.length;
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
}

// Render Chapter List on Dashboard
function renderChapterList() {
    const container = document.getElementById('dashboard-chapters');
    if (!container || appState.questions.length === 0) return;
    
    // Group questions by chapter
    const chaptersMap = {};
    appState.questions.forEach(q => {
        if (!chaptersMap[q.chapter]) {
            chaptersMap[q.chapter] = { total: 0, solved: 0, firstPageNum: q.page };
        }
        chaptersMap[q.chapter].total++;
        if (appState.solvedHistory[q.page] !== undefined) {
            chaptersMap[q.chapter].solved++;
        }
    });
    
    container.innerHTML = '';
    Object.keys(chaptersMap).forEach(chapName => {
        const item = chaptersMap[chapName];
        
        const chapDiv = document.createElement('div');
        chapDiv.className = 'chapter-item';
        chapDiv.onclick = () => {
            // Find index of first question in this chapter
            const firstQIdx = appState.questions.findIndex(q => q.chapter === chapName);
            if (firstQIdx !== -1) {
                appState.currentQIdx = firstQIdx;
                switchTab('practice');
            }
        };
        
        chapDiv.innerHTML = `
            <div class="chap-info">
                <span class="chap-name">${chapName}</span>
                <span class="chap-meta">완료 문항: ${item.solved} / 총 ${item.total}문항</span>
            </div>
            <div class="chap-badge">${Math.round((item.solved / item.total) * 100)}%</div>
        `;
        container.appendChild(chapDiv);
    });
}

// ----------------------------------------------------
// PRACTICE TAB LOGIC
// ----------------------------------------------------
function initPracticeTab() {
    if (appState.questions.length === 0) return;
    renderPracticeQuestion();
}

function renderPracticeQuestion() {
    const q = appState.questions[appState.currentQIdx];
    const pageNum = q.page;
    
    // Set Header
    document.getElementById('quiz-chapter').textContent = q.chapter;
    document.getElementById('quiz-page-indicator').textContent = `Question ${appState.currentQIdx + 1} / ${appState.questions.length} (PDF ${pageNum}쪽)`;
    
    // Set Incorrect Vault Button State
    const vaultBtn = document.getElementById('btn-quiz-vault');
    if (appState.vault.includes(pageNum)) {
        vaultBtn.classList.add('active');
        vaultBtn.innerHTML = '⭐ 오답노트 보관됨';
    } else {
        vaultBtn.classList.remove('active');
        vaultBtn.innerHTML = '⭐ 오답노트 추가';
    }
    
    const quizImg = document.getElementById('quiz-image');
    const overlay = document.getElementById('quiz-result-overlay');
    overlay.classList.add('hidden');
    
    // Setup option buttons
    resetOptionButtonStyles();
    
    // Check if already solved
    const solvedAns = appState.solvedHistory[pageNum];
    const resetBtn = document.getElementById('btn-quiz-reset');
    if (solvedAns !== undefined) {
        // SOLVED STATE
        quizImg.src = `images/q_${pageNum}_solved.png`;
        disableOptionButtons(true);
        highlightAnswers(solvedAns, q.answer);
        if (resetBtn) resetBtn.classList.remove('hidden');
    } else {
        // CLEAN STATE (UNSOLVED)
        quizImg.src = `images/q_${pageNum}_clean.png`;
        disableOptionButtons(false);
        if (resetBtn) resetBtn.classList.add('hidden');
    }
    
    // Manage prev/next button states
    document.getElementById('btn-quiz-prev').disabled = appState.currentQIdx === 0;
    document.getElementById('btn-quiz-next').disabled = appState.currentQIdx === appState.questions.length - 1;
}

function resetOptionButtonStyles() {
    for (let i = 1; i <= 4; i++) {
        const btn = document.getElementById(`opt-${i}`);
        btn.className = 'option-btn';
    }
}

function disableOptionButtons(disable) {
    for (let i = 1; i <= 4; i++) {
        document.getElementById(`opt-${i}`).disabled = disable;
    }
}

function highlightAnswers(userSelect, correctAns) {
    for (let i = 1; i <= 4; i++) {
        const btn = document.getElementById(`opt-${i}`);
        if (i == correctAns) {
            btn.classList.add('correct-select');
        } else if (i == userSelect) {
            btn.classList.add('wrong-select');
        }
    }
}

// User selects an option in Practice Mode
function selectOption(optVal) {
    const q = appState.questions[appState.currentQIdx];
    const pageNum = q.page;
    
    if (appState.solvedHistory[pageNum] !== undefined) return; // Already solved
    
    // Save to history
    appState.solvedHistory[pageNum] = optVal;
    
    const isCorrect = optVal == q.answer;
    
    // Play Animation Overlay
    const overlay = document.getElementById('quiz-result-overlay');
    const overlayEmoji = document.getElementById('overlay-emoji');
    const overlayText = document.getElementById('overlay-text');
    
    overlay.classList.remove('hidden', 'correct', 'wrong');
    if (isCorrect) {
        overlay.classList.add('correct');
        overlayEmoji.textContent = '🎉';
        overlayText.textContent = '정답입니다!';
        
        // Remove from vault if correct in practice mode
        const vIdx = appState.vault.indexOf(pageNum);
        if (vIdx !== -1) {
            appState.vault.splice(vIdx, 1);
        }
    } else {
        overlay.classList.add('wrong');
        overlayEmoji.textContent = '😢';
        overlayText.textContent = '틀렸습니다! 정답을 분석해 보세요.';
        
        // Add to vault automatically if wrong
        if (!appState.vault.includes(pageNum)) {
            appState.vault.push(pageNum);
        }
    }
    
    // Show answer slide image & highlight
    document.getElementById('quiz-image').src = `images/q_${pageNum}_solved.png`;
    disableOptionButtons(true);
    highlightAnswers(optVal, q.answer);
    
    // Show reset button
    const resetBtn = document.getElementById('btn-quiz-reset');
    if (resetBtn) resetBtn.classList.remove('hidden');
    
    // Save state
    saveStateToStorage();
    updateIncorrectBadge();
    
    // Fade out overlay after 1.5 seconds
    setTimeout(() => {
        overlay.classList.add('hidden');
    }, 1500);
}

function prevQuestion() {
    if (appState.currentQIdx > 0) {
        appState.currentQIdx--;
        renderPracticeQuestion();
    }
}

function nextQuestion() {
    if (appState.currentQIdx < appState.questions.length - 1) {
        appState.currentQIdx++;
        renderPracticeQuestion();
    }
}

function toggleIncorrectVaultCurrent() {
    const q = appState.questions[appState.currentQIdx];
    const pageNum = q.page;
    const vaultBtn = document.getElementById('btn-quiz-vault');
    
    const vIdx = appState.vault.indexOf(pageNum);
    if (vIdx !== -1) {
        // Remove
        appState.vault.splice(vIdx, 1);
        vaultBtn.classList.remove('active');
        vaultBtn.innerHTML = '⭐ 오답노트 추가';
    } else {
        // Add
        appState.vault.push(pageNum);
        vaultBtn.classList.add('active');
        vaultBtn.innerHTML = '⭐ 오답노트 보관됨';
    }
    
    saveStateToStorage();
    updateIncorrectBadge();
}

// Reset the solved status of the current question
function resetCurrentQuestion() {
    const q = appState.questions[appState.currentQIdx];
    const pageNum = q.page;
    
    if (appState.solvedHistory[pageNum] !== undefined) {
        delete appState.solvedHistory[pageNum];
        saveStateToStorage();
        renderPracticeQuestion();
        updateDashboard();
        renderChapterList();
    }
}

// Reset all practice progress from the dashboard
function resetAllPracticeProgress() {
    if (confirm("지금까지의 모든 기출문제 풀이 기록을 초기화하시겠습니까? (오답노트는 유지됩니다)")) {
        appState.solvedHistory = {};
        saveStateToStorage();
        updateDashboard();
        renderChapterList();
        if (appState.activeTab === 'practice') {
            renderPracticeQuestion();
        }
        alert("기출문제 풀이 기록이 초기화되었습니다.");
    }
}

// ----------------------------------------------------
// MOCK EXAM TAB LOGIC
// ----------------------------------------------------
function startMockExam() {
    if (appState.questions.length === 0) return;
    
    const qCount = parseInt(document.getElementById('mock-question-count').value);
    const timeLimitMin = parseInt(document.getElementById('mock-timer-select').value);
    
    // 1. Shuffles questions and selects qCount items
    const shuffled = [...appState.questions].sort(() => 0.5 - Math.random());
    mockState.questions = shuffled.slice(0, qCount);
    mockState.answers = {};
    mockState.currentIdx = 0;
    mockState.timeLimitSeconds = timeLimitMin * 60;
    mockState.secondsRemaining = mockState.timeLimitSeconds;
    mockState.isRunning = true;
    
    // 2. Hide Setup Card, Show Exam Runner
    document.getElementById('mock-setup').classList.add('hidden');
    document.getElementById('mock-report').classList.add('hidden');
    document.getElementById('mock-exam-running').classList.remove('hidden');
    
    // 3. Render OMR shortcuts navigator
    renderOMRShortcuts();
    
    // 4. Load first question
    renderMockQuestion();
    
    // 5. Start timer
    if (mockState.timer) clearInterval(mockState.timer);
    mockState.timer = setInterval(tickMockTimer, 1000);
}

function renderOMRShortcuts() {
    const container = document.getElementById('omr-shortcuts-container');
    container.innerHTML = '';
    
    mockState.questions.forEach((q, idx) => {
        const omrBtn = document.createElement('button');
        omrBtn.className = 'omr-btn';
        omrBtn.id = `omr-btn-${idx}`;
        omrBtn.textContent = idx + 1;
        omrBtn.onclick = () => jumpToMockQuestion(idx);
        container.appendChild(omrBtn);
    });
}

function tickMockTimer() {
    if (mockState.secondsRemaining <= 0) {
        clearInterval(mockState.timer);
        alert("시간이 초과되었습니다! 모의고사가 자동으로 제출됩니다.");
        submitMockExam();
        return;
    }
    
    mockState.secondsRemaining--;
    
    const min = Math.floor(mockState.secondsRemaining / 60);
    const sec = mockState.secondsRemaining % 60;
    document.getElementById('mock-time').textContent = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

function renderMockQuestion() {
    const q = mockState.questions[mockState.currentIdx];
    const pageNum = q.page;
    
    document.getElementById('mock-quiz-chapter').textContent = q.chapter;
    document.getElementById('mock-quiz-page').textContent = `Question ${mockState.currentIdx + 1} / ${mockState.questions.length}`;
    document.getElementById('mock-current-idx').textContent = mockState.currentIdx + 1;
    document.getElementById('mock-total-idx').textContent = mockState.questions.length;
    
    // Load clean image (answers masked)
    document.getElementById('mock-quiz-image').src = `images/q_${pageNum}_clean.png`;
    
    // Highlight marked option if any
    resetMockOptionButtonStyles();
    const markedVal = mockState.answers[pageNum];
    if (markedVal !== undefined) {
        document.getElementById(`m-opt-${markedVal}`).classList.add('selected');
    }
    
    // Update OMR focus class
    document.querySelectorAll('.omr-btn').forEach((btn, idx) => {
        btn.classList.remove('current');
        if (idx === mockState.currentIdx) btn.classList.add('current');
    });
    
    // Navigation Buttons Disable
    document.getElementById('btn-mock-prev').disabled = mockState.currentIdx === 0;
    document.getElementById('btn-mock-next').disabled = mockState.currentIdx === mockState.questions.length - 1;
}

function resetMockOptionButtonStyles() {
    for (let i = 1; i <= 4; i++) {
        document.getElementById(`m-opt-${i}`).classList.remove('selected');
    }
}

function selectMockOption(optVal) {
    const q = mockState.questions[mockState.currentIdx];
    const pageNum = q.page;
    
    mockState.answers[pageNum] = optVal;
    
    // Style highlights
    resetMockOptionButtonStyles();
    document.getElementById(`m-opt-${optVal}`).classList.add('selected');
    
    // Mark OMR button as completed
    const omrBtn = document.getElementById(`omr-btn-${mockState.currentIdx}`);
    if (omrBtn) omrBtn.classList.add('marked');
}

function jumpToMockQuestion(idx) {
    if (idx >= 0 && idx < mockState.questions.length) {
        mockState.currentIdx = idx;
        renderMockQuestion();
    }
}

function prevMockQuestion() {
    if (mockState.currentIdx > 0) {
        mockState.currentIdx--;
        renderMockQuestion();
    }
}

function nextMockQuestion() {
    if (mockState.currentIdx < mockState.questions.length - 1) {
        mockState.currentIdx++;
        renderMockQuestion();
    }
}

function submitMockExam() {
    if (!mockState.isRunning) return;
    
    // Confirms if unanswered questions exist
    const answeredCount = Object.keys(mockState.answers).length;
    const totalCount = mockState.questions.length;
    
    if (answeredCount < totalCount && mockState.secondsRemaining > 0) {
        if (!confirm(`아직 마킹하지 않은 문제가 ${totalCount - answeredCount}개 있습니다. 이대로 시험지를 제출하고 제출하시겠습니까?`)) {
            return;
        }
    }
    
    // Stop Timer
    clearInterval(mockState.timer);
    mockState.isRunning = false;
    
    // CALCULATE SCORE
    let correctCount = 0;
    const rowsHtml = [];
    
    mockState.questions.forEach((q, idx) => {
        const pageNum = q.page;
        const userAns = mockState.answers[pageNum];
        const correctAns = q.answer;
        const isCorrect = userAns == correctAns;
        
        if (isCorrect) correctCount++;
        
        rowsHtml.push(`
            <tr>
                <td>${idx + 1}</td>
                <td>${pageNum}쪽</td>
                <td>${q.chapter}</td>
                <td>${userAns !== undefined ? `①②③④`[userAns - 1] + ` (${userAns}번)` : '<span class="badge-wrong">미마킹</span>'}</td>
                <td>${`①②③④`[correctAns - 1]} (${correctAns}번)</td>
                <td>${isCorrect ? '<span class="badge-correct">맞춤</span>' : '<span class="badge-wrong">틀림</span>'}</td>
                <td>
                    <button class="btn-sec" style="padding: 4px 8px; font-size: 11px;" onclick="goToPracticePage(${pageNum})">
                        이동
                    </button>
                </td>
            </tr>
        `);
    });
    
    const rawScore = (correctCount / totalCount) * 100;
    const finalScore = Math.round(rawScore);
    const accuracy = Math.round((correctCount / totalCount) * 100);
    const timeUsedSeconds = mockState.timeLimitSeconds - mockState.secondsRemaining;
    const timeMin = Math.floor(timeUsedSeconds / 60);
    const timeSec = timeUsedSeconds % 60;
    
    // Populate report details
    document.getElementById('report-score').textContent = finalScore;
    document.getElementById('report-accuracy').textContent = `${accuracy}%`;
    document.getElementById('report-time').textContent = `${timeMin}분 ${timeSec}초`;
    document.getElementById('report-correct').textContent = `${correctCount} / ${totalCount}`;
    
    document.getElementById('report-table-body').innerHTML = rowsHtml.join('');
    
    // Switch Screen
    document.getElementById('mock-exam-running').classList.add('hidden');
    document.getElementById('mock-report').classList.remove('hidden');
}

function goToPracticePage(pageNum) {
    const qIdx = appState.questions.findIndex(q => q.page == pageNum);
    if (qIdx !== -1) {
        appState.currentQIdx = qIdx;
        switchTab('practice');
    }
}

function addAllIncorrectToVault() {
    let addedCount = 0;
    mockState.questions.forEach(q => {
        const pageNum = q.page;
        const userAns = mockState.answers[pageNum];
        if (userAns != q.answer) {
            if (!appState.vault.includes(pageNum)) {
                appState.vault.push(pageNum);
                addedCount++;
            }
        }
    });
    
    saveStateToStorage();
    updateIncorrectBadge();
    alert(`오답노트에 새로운 오답 ${addedCount}문항이 저장되었습니다!`);
}

function exitMockReport() {
    document.getElementById('mock-report').classList.add('hidden');
    document.getElementById('mock-setup').classList.remove('hidden');
    switchTab('dashboard');
}

function retryMockExam() {
    document.getElementById('mock-report').classList.add('hidden');
    document.getElementById('mock-setup').classList.remove('hidden');
    startMockExam();
}

function resetMockExam() {
    if (mockState.timer) clearInterval(mockState.timer);
    mockState.isRunning = false;
    mockState.questions = [];
    mockState.answers = {};
}

// ----------------------------------------------------
// INCORRECT ANSWERS VAULT TAB LOGIC
// ----------------------------------------------------
function initIncorrectTab() {
    const vaultContainer = document.getElementById('vault-active-state');
    const emptyContainer = document.getElementById('vault-empty-state');
    
    if (appState.vault.length === 0) {
        vaultContainer.classList.add('hidden');
        emptyContainer.classList.remove('hidden');
        return;
    }
    
    emptyContainer.classList.add('hidden');
    vaultContainer.classList.remove('hidden');
    
    renderVaultList();
    loadVaultQuestion(appState.vault[0]);
}

function renderVaultList() {
    const container = document.getElementById('vault-list-container');
    container.innerHTML = '';
    
    appState.vault.forEach((pageNum, index) => {
        const q = appState.questions.find(item => item.page == pageNum);
        if (!q) return;
        
        const btn = document.createElement('button');
        btn.className = `vault-item-btn ${vaultQuizActive && vaultQuizIdx === index ? 'active' : ''}`;
        btn.id = `vault-btn-${pageNum}`;
        btn.onclick = () => {
            vaultQuizActive = false; // Disable sequential quiz if clicked manually
            loadVaultQuestion(pageNum);
        };
        
        btn.innerHTML = `
            <span>오답 #${index + 1} (PDF ${pageNum}쪽)</span>
            <span style="font-size: 10px; opacity: 0.6;">${q.chapter.split(' ')[0]}</span>
        `;
        
        container.appendChild(btn);
    });
}

let activeVaultPageNum = null;

function loadVaultQuestion(pageNum) {
    activeVaultPageNum = pageNum;
    const q = appState.questions.find(item => item.page == pageNum);
    if (!q) return;
    
    // Highlight list active item
    document.querySelectorAll('.vault-item-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`vault-btn-${pageNum}`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // Render Question
    document.getElementById('vault-chapter').textContent = q.chapter;
    document.getElementById('vault-page-indicator').textContent = `오답 복습 (PDF ${pageNum}쪽)`;
    
    const vaultImg = document.getElementById('vault-image');
    vaultImg.src = `images/q_${pageNum}_clean.png`; // Always load clean first in resolution workspace
    
    // Reset buttons
    for (let i = 1; i <= 4; i++) {
        const opt = document.getElementById(`v-opt-${i}`);
        opt.className = 'option-btn';
        opt.disabled = false;
    }
    
    document.getElementById('vault-result-overlay').classList.add('hidden');
}

function selectVaultOption(optVal) {
    if (!activeVaultPageNum) return;
    const q = appState.questions.find(item => item.page == activeVaultPageNum);
    if (!q) return;
    
    const isCorrect = optVal == q.answer;
    
    // Highlight buttons
    for (let i = 1; i <= 4; i++) {
        const opt = document.getElementById(`v-opt-${i}`);
        opt.disabled = true;
        if (i == q.answer) {
            opt.classList.add('correct-select');
        } else if (i == optVal) {
            opt.classList.add('wrong-select');
        }
    }
    
    // Show Solved original page
    document.getElementById('vault-image').src = `images/q_${activeVaultPageNum}_solved.png`;
    
    const overlay = document.getElementById('vault-result-overlay');
    const overlayEmoji = document.getElementById('vault-overlay-emoji');
    const overlayText = document.getElementById('vault-overlay-text');
    
    overlay.classList.remove('hidden', 'correct', 'wrong');
    
    if (isCorrect) {
        overlay.classList.add('correct');
        overlayEmoji.textContent = '🎉';
        overlayText.textContent = '정답입니다! 오답노트에서 자동으로 제외합니다.';
        
        // Remove from vault lists automatically after short delay
        setTimeout(() => {
            overlay.classList.add('hidden');
            
            // Remove
            const vIdx = appState.vault.indexOf(activeVaultPageNum);
            if (vIdx !== -1) {
                appState.vault.splice(vIdx, 1);
            }
            saveStateToStorage();
            updateIncorrectBadge();
            
            // If sequential quiz is running
            if (vaultQuizActive) {
                if (appState.vault.length > 0) {
                    if (vaultQuizIdx >= appState.vault.length) vaultQuizIdx = 0;
                    renderVaultList();
                    loadVaultQuestion(appState.vault[vaultQuizIdx]);
                } else {
                    vaultQuizActive = false;
                    initIncorrectTab(); // Refresh to empty state
                }
            } else {
                initIncorrectTab(); // Refresh
            }
        }, 2000);
    } else {
        overlay.classList.add('wrong');
        overlayEmoji.textContent = '😢';
        overlayText.textContent = '다시 틀렸습니다. 보기를 분석하세요.';
        
        setTimeout(() => {
            overlay.classList.add('hidden');
            // If sequential quiz, move to next item
            if (vaultQuizActive) {
                vaultQuizIdx = (vaultQuizIdx + 1) % appState.vault.length;
                renderVaultList();
                loadVaultQuestion(appState.vault[vaultQuizIdx]);
            }
        }, 2000);
    }
}

function removeCurrentFromVault() {
    if (!activeVaultPageNum) return;
    const vIdx = appState.vault.indexOf(activeVaultPageNum);
    if (vIdx !== -1) {
        appState.vault.splice(vIdx, 1);
        saveStateToStorage();
        updateIncorrectBadge();
        initIncorrectTab();
    }
}

function startVaultQuiz() {
    if (appState.vault.length === 0) return;
    vaultQuizActive = true;
    vaultQuizIdx = 0;
    renderVaultList();
    loadVaultQuestion(appState.vault[0]);
    alert("오답 모아 풀기 모드가 활성화되었습니다! 문제를 연속적으로 출제합니다.");
}

// ----------------------------------------------------
// THEORY SLIDES TAB LOGIC
// ----------------------------------------------------
function initTheoryTab() {
    renderTheorySlide();
}

function renderTheorySlide() {
    const pageNum = appState.theoryCurrentPage;
    
    // Set slide image
    document.getElementById('theory-image').src = `images/slide_${pageNum}.png`;
    document.getElementById('theory-current-page').textContent = pageNum;
    document.getElementById('theory-page-input').value = pageNum;
    
    // Record page to visited history to track theory study completion
    appState.theoryHistory[pageNum.toString()] = true;
    saveStateToStorage();
    
    // Update Chapter highlight based on page limits
    document.querySelectorAll('.theory-chap-btn').forEach(btn => btn.classList.remove('active'));
    
    let activeChapId = 't-chap-1';
    if (pageNum >= 1 && pageNum <= 30) activeChapId = 't-chap-1';
    else if (pageNum >= 31 && pageNum <= 75) activeChapId = 't-chap-2';
    else if (pageNum >= 76 && pageNum <= 110) activeChapId = 't-chap-3';
    else if (pageNum >= 111 && pageNum <= 140) activeChapId = 't-chap-4';
    else if (pageNum >= 141 && pageNum <= 180) activeChapId = 't-chap-5';
    else if (pageNum >= 181 && pageNum <= 210) activeChapId = 't-chap-6';
    else activeChapId = 't-chap-7';
    
    const chapBtn = document.getElementById(activeChapId);
    if (chapBtn) chapBtn.classList.add('active');
}

function prevTheoryPage() {
    if (appState.theoryCurrentPage > 1) {
        appState.theoryCurrentPage--;
        renderTheorySlide();
    }
}

function nextTheoryPage() {
    if (appState.theoryCurrentPage < 235) {
        appState.theoryCurrentPage++;
        renderTheorySlide();
    }
}

function jumpToTheoryPage(pageNum) {
    if (pageNum >= 1 && pageNum <= 235) {
        appState.theoryCurrentPage = pageNum;
        renderTheorySlide();
    }
}

function jumpToTheoryPageInput() {
    const val = parseInt(document.getElementById('theory-page-input').value);
    if (val >= 1 && val <= 235) {
        appState.theoryCurrentPage = val;
        renderTheorySlide();
    } else {
        alert("이동할 페이지 번호는 1에서 235 사이여야 합니다.");
    }
}

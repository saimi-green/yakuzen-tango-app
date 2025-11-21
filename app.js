// @ts-check

// --- 1. 全ての単語データ ---
const words = [
    { id: 1, term: "薬膳", reading: "ヤクゼン", definition: "食事を薬食同源としてとらえてきた中国伝統医学理論に基づく健康維持、病気の予防、回復などに役立つ美味しい食事のこと。" },
    { id: 2, term: "薬食同源", reading: "ヤクショクドウゲン", definition: "飲食したものはすべて心身に影響するという考え。" },
    { id: 3, term: "身土不二", reading: "シンドフジ", definition: "人間と土地は切り離せない関係にあり、その土地でその季節にとれたものを食べ、自然の摂理に逆らうことなく生活することが健康に良いという考え。" },
    { id: 4, term: "天人合一", reading: "テンジンゴウイツ", definition: "人は自然界の一部であり、自然界の法則に順応することで健康が保たれるという考え。" },
    { id: 5, term: "先防未病", reading: "センボウミビョウ", definition: "病気になって治療するのではなく、病気の前の未病の段階で体質を改善し病気にかかりにくい体質をつくるという考え。" },
    { id: 6, term: "四性", reading: "シセイ", definition: "食品や生薬が持つ「温熱寒涼」の４つの性質。" },
    { id: 7, term: "辛温解表", reading: "シンオンゲヒョウ", definition: "寒気を伴う初期の感冒の対処法。体を温めながら発汗をうながし、邪気を追い出す。" },
    { id: 8, term: "辛涼解表", reading: "シンリョウゲヒョウ", definition: "熱を伴う初期の感冒の対処法。体を冷ましながら発汗をうながし、邪気を追い出すこと。" },
    { id: 9, term: "曲直", reading: "キョクチョク", definition: "五行の木の性質：生長・発展・曲げ伸ばし" },
    { id: 10, term: "炎上", reading: "エンジョウ", definition: "五行の火の性質：温熱・上昇・明るい" },
    { id: 11, term: "稼穡", reading: "カショク", definition: "五行の土の性質：生成・受納" },
    { id: 12, term: "従革", reading: "ジュウカク", definition: "五行の金の性質：変革・清潔・粛降・収斂" },
    { id: 13, term: "潤下", reading: "ジュンカ", definition: "五行の水の性質：向下・寒涼・滋潤" },
    { id: 14, term: "虚証", reading: "キョショウ", definition: "人体の正気が不足し抵抗力が低下して生理機能が減退している状態。" },
    { id: 15, term: "実証", reading: "ジッショウ", definition: "病因となる邪気が盛んで人体の正気との抗争の反応が激しい状態。" },
    { id: 16, term: "扶正祛邪", reading: "フセイキョジャ", definition: "「正気」を強くすることで、「邪気」を追い払うという意味。" },
    { id: 17, term: "元気", reading: "ゲンキ", definition: "原気、真気とも言う。\n人体の最も基本で最重要の気。 生命活動の原動力。" },
    { id: 18, term: "宗気", reading: "ソウキ", definition: "肺が自然界から取り込む清気と脾胃で食物から作られた水穀の精微が主な組成で、膻中に集められている。" },
    { id: 19, term: "営気", reading: "エイキ", definition: "水穀精微から生まれ、脈中を流れて全身に栄養を運んでいる気。" },
    { id: 20, term: "衛気", reading: "エキ", definition: "水穀精微から生まれ、脈の外を運行している気。\n体表を保護して外邪の侵入を防ぐ。\n臓腑、筋肉、皮毛等を温めて養う。\n腠理の開閉を調整し汗などの排泄、体温維持などを行う。" },
    { id: 21, term: "九竅", reading: "キュウキョウ", definition: "口・両眼・両耳・両鼻孔・尿道口・肛門の総称。" },
    { id: 22, term: "三焦", reading: "サンショウ", definition: "六腑の一つで、水穀精微、気、津液の通り道。" }
];

// --- DOM要素の変数宣言 ---
let cardEl, termEl, readingEl, definitionEl, cardBack, showAnswerBtn, evaluationButtons, knownBtn, unknownBtn, resetBtn, restartBtn, dailyCountEl, knownUnknownCountEl;

// --- 状態管理変数 ---
let currentWord = null;
let sessionWords = []; // 現在の学習セッションで未学習の単語IDリスト
let stats = {
    lastStudiedDate: new Date().toLocaleDateString(),
    dailyCount: 0,
    knownCount: 0,
    unknownCount: 0,
    wordHistory: {} // { wordId: 'known' | 'unknown', ... }
};

// --- 主要な関数 ---

/**
 * localStorageから学習履歴を読み込む
 */
function loadStats() {
    try {
        const savedStats = localStorage.getItem('yakuzenStats');
        if (savedStats) {
            const parsedStats = JSON.parse(savedStats);
            if (parsedStats.lastStudiedDate && parsedStats.wordHistory) {
                stats = parsedStats;
            }
        }
        checkAndResetDailyStats();
    } catch (error) {
        console.error("学習履歴の読み込みに失敗しました:", error);
        localStorage.removeItem('yakuzenStats');
    }
    updateProgressDisplay();
}

/**
 * 学習履歴をlocalStorageに保存する
 */
function saveStats() {
    try {
        localStorage.setItem('yakuzenStats', JSON.stringify(stats));
    } catch (error) {
        console.error("学習履歴の保存に失敗しました:", error);
    }
}

/**
 * 日付をチェックし、日次カウンターをリセットする
 */
function checkAndResetDailyStats() {
    const today = new Date().toLocaleDateString();
    if (stats.lastStudiedDate !== today) {
        stats.lastStudiedDate = today;
        stats.dailyCount = 0;
        stats.knownCount = 0;
        stats.unknownCount = 0;
    }
}

/**
 * 画面上の進捗表示を更新する
 */
function updateProgressDisplay() {
    dailyCountEl.textContent = `今日の学習回数：${stats.dailyCount}回`;
    knownUnknownCountEl.textContent = `わかる：${stats.knownCount}回 / わからない：${stats.unknownCount}回`;
}

/**
 * 指定された単語オブジェクトのカードを表示する
 * @param {object} wordObject - 表示する単語オブジェクト
 */
function displayCard(wordObject) {
    currentWord = wordObject;
    termEl.textContent = currentWord.term;
    readingEl.textContent = currentWord.reading;
    definitionEl.textContent = currentWord.definition;

    cardEl.classList.remove('hidden');
    termEl.classList.remove('hidden');
    showAnswerBtn.classList.remove('hidden');
    cardBack.classList.add('hidden');
    evaluationButtons.classList.add('hidden');
}

/**
 * 答えを表示する
 */
function showAnswer() {
    cardBack.classList.remove('hidden');
    showAnswerBtn.classList.add('hidden');
    evaluationButtons.classList.remove('hidden');
}

/**
 * 「わかる」「わからない」の回答を処理する
 */
function handleEvaluation(isKnown) {
    stats.dailyCount++;
    if (isKnown) {
        stats.knownCount++;
        stats.wordHistory[currentWord.id] = 'known';
    } else {
        stats.unknownCount++;
        stats.wordHistory[currentWord.id] = 'unknown';
    }

    saveStats();
    updateProgressDisplay();
    selectNextWord();
}

/**
 * 次に表示する単語を選択して表示する（セッションベース）
 */
function selectNextWord() {
    if (sessionWords.length === 0) {
        // セッション完了
        termEl.textContent = "単語はすべて終了しました。最初からやるボタンを押してください。";
        termEl.classList.remove('hidden');
        cardEl.classList.add('hidden');
        showAnswerBtn.classList.add('hidden');
        evaluationButtons.classList.add('hidden');
        return;
    }

    const nextWordId = sessionWords.pop();
    const nextWord = words.find(w => w.id === nextWordId);
    displayCard(nextWord);
}

/**
 * 学習履歴を完全にリセットする
 */
function resetStats() {
    if (confirm('本当にすべての学習履歴をリセットしますか？')) {
        localStorage.removeItem('yakuzenStats');
        location.reload();
    }
}

/**
 * 新しい学習セッションを開始する
 * @param {number[]} wordIdList - このセッションで学習する単語IDのリスト
 */
function startNewSession(wordIdList) {
    if (wordIdList.length === 0) {
        alert("対象の単語がありません。");
        return;
    }
    // Fisher-Yatesアルゴリズムでリストをシャッフル
    for (let i = wordIdList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wordIdList[i], wordIdList[j]] = [wordIdList[j], wordIdList[i]];
    }
    
    sessionWords = wordIdList;
    selectNextWord();
}

/**
 * 「最初からやる」ボタンの処理（復習セッションを開始）
 */
function restartStudy() {
    // 「わからない」と記録された単語のIDリストを作成
    const unknownWordIds = Object.keys(stats.wordHistory)
        .filter(id => stats.wordHistory[id] === 'unknown')
        .map(id => parseInt(id, 10));

    if (unknownWordIds.length > 0) {
        alert("「わからない」と答えた単語の復習を始めます。");
        startNewSession(unknownWordIds);
    } else {
        alert("「わからない」単語はありませんでしたので、全ての単語で新しい学習を始めます。");
        startNewSession(words.map(w => w.id));
    }
}

/**
 * 初期化処理
 */
function init() {
    // --- DOM要素の取得 ---
    cardEl = document.getElementById('card');
    termEl = document.getElementById('term');
    readingEl = document.getElementById('reading');
    definitionEl = document.getElementById('definition');
    cardBack = document.querySelector('.card-back');
    showAnswerBtn = document.getElementById('show-answer-btn');
    evaluationButtons = document.getElementById('evaluation-buttons');
    knownBtn = document.getElementById('known-btn');
    unknownBtn = document.getElementById('unknown-btn');
    resetBtn = document.getElementById('reset-btn');
    restartBtn = document.getElementById('restart-btn');
    dailyCountEl = document.getElementById('daily-count');
    knownUnknownCountEl = document.getElementById('known-unknown-count');

    // --- イベントリスナーの設定 ---
    showAnswerBtn.addEventListener('click', showAnswer);
    knownBtn.addEventListener('click', () => handleEvaluation(true));
    unknownBtn.addEventListener('click', () => handleEvaluation(false));
    resetBtn.addEventListener('click', resetStats);
    restartBtn.addEventListener('click', restartStudy);

    // --- 最初の処理 ---
    loadStats();
    // 初回は全単語でセッションを開始
    startNewSession(words.map(w => w.id));
}

// DOMが読み込まれたら初期化処理を実行
document.addEventListener('DOMContentLoaded', init);
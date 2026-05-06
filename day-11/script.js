const UI = {
    question: document.getElementById("question"),
    options: document.getElementById("options"),
    nextBtn: document.getElementById("nextBtn"),
    qNo: document.getElementById("qNo"),
    timer: document.getElementById("timer"),
    score: document.getElementById("score"),
    loader: document.getElementById("loader"),
    quizBox: document.getElementById("quizBox"),
    progress: document.getElementById("progressBar")
};

let quiz = [];
let index = 0;
let score = 0;
let selected = null;
let time = 300;

// FETCH DATA
async function loadQuiz() {
    try {
        const res = await fetch("https://opentdb.com/api.php?amount=10&type=multiple");
        const data = await res.json();

        quiz = data.results.map(q => {
            let options = [...q.incorrect_answers];
            let correctIndex = Math.floor(Math.random() * 4);
            options.splice(correctIndex, 0, q.correct_answer);

            return {
                question: decode(q.question),
                options: options.map(decode),
                correct: correctIndex
            };
        });

        UI.loader.style.display = "none";
        UI.quizBox.classList.remove("hidden");

        renderQuestion();

    } catch {
        UI.loader.innerText = "Error loading quiz!";
    }
}

// DECODE HTML
function decode(str) {
    let txt = document.createElement("textarea");
    txt.innerHTML = str;
    return txt.value;
}

// RENDER QUESTION
function renderQuestion() {
    let data = quiz[index];

    UI.qNo.innerText = `${index + 1}/${quiz.length}`;
    UI.question.innerText = data.question;

    UI.options.innerHTML = "";
    selected = null;

    data.options.forEach((opt, i) => {
        let div = document.createElement("div");
        div.className = "option";
        div.innerText = opt;

        div.onclick = () => selectOption(i, div);

        UI.options.appendChild(div);
    });

    updateProgress();
}

// SELECT OPTION
function selectOption(i, el) {
    selected = i;

    document.querySelectorAll(".option").forEach(o => o.classList.remove("active"));
    el.classList.add("active");
}

// NEXT BUTTON
UI.nextBtn.onclick = () => {
    if (selected === null) return alert("Select option");

    if (selected === quiz[index].correct) score++;
    UI.score.innerText = score;

    index++;

    if (index < quiz.length) {
        renderQuestion();
    } else {
        endQuiz();
    }
};

// PROGRESS BAR
function updateProgress() {
    let percent = ((index + 1) / quiz.length) * 100;
    UI.progress.style.width = percent + "%";
}

// END QUIZ
function endQuiz() {
    UI.quizBox.innerHTML = `
        <h2>🎉 Completed</h2>
        <p>Your Score: ${score}/${quiz.length}</p>
        <button onclick="location.reload()">Play Again</button>
    `;
}

// TIMER
setInterval(() => {
    time--;
    let m = Math.floor(time / 60);
    let s = time % 60;

    UI.timer.innerText = `${m}:${s < 10 ? "0" + s : s}`;

    if (time <= 0) endQuiz();
}, 1000);

// START
loadQuiz();
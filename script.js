const quizCategories = {
    html: [
        { question: "What does HTML stand for?", options: ["Hyper Text Preprocessor", "Hyper Text Markup Language", "Hyper Text Multiple Language", "Hyper Tool Multi Language"], correct: 1 },
        { question: "Which HTML tag is used to define an internal style sheet?", options: ["&lt;css&gt;", "&lt;script&gt;", "&lt;style&gt;", "&lt;link&gt;"], correct: 2 },
        { question: "Choose the correct HTML element for the largest heading:", options: ["&lt;h1&gt;", "&lt;heading&gt;", "&lt;h6&gt;", "&lt;head&gt;"], correct: 0 },
        { question: "What is the correct HTML element for inserting a line break?", options: ["&lt;br&gt;", "&lt;lb&gt;", "&lt;break&gt;", "&lt;newline&gt;"], correct: 0 },
        { question: "Which character is used to indicate an end tag?", options: ["*", "^", "&lt;", "/"], correct: 3 }
    ],
    css: [
        { question: "What does CSS stand for?", options: ["Computer Style Sheets", "Creative Style Sheets", "Cascading Style Sheets", "Colorful Style Sheets"], correct: 2 },
        { question: "Which HTML attribute is used to define inline styles?", options: ["font", "styles", "class", "style"], correct: 3 },
        { question: "Which property is used to change the background color?", options: ["bgcolor", "color", "background-color", "bg-color"], correct: 2 },
        { question: "How do you select an element with id 'demo'?", options: ["#demo", ".demo", "demo", "*demo"], correct: 0 },
        { question: "How do you select elements with class name 'test'?", options: ["test", "#test", ".test", "*test"], correct: 2 }
    ],
    js: [
        { question: "Inside which HTML element do we put the JavaScript?", options: ["&lt;javascript&gt;", "&lt;scripting&gt;", "&lt;script&gt;", "&lt;js&gt;"], correct: 2 },
        { question: "How do you write 'Hello World' in an alert box?", options: ["msgBox('Hello World');", "alertBox('Hello World');", "msg('Hello World');", "alert('Hello World');"], correct: 3 },
        { question: "How can you add a comment in JavaScript?", options: ["&lt;!-- This is a comment --&gt;", "// This is a comment", "' This is a comment", "/* This is a comment /*"], correct: 1 },
        { question: "What is the correct way to write a JavaScript array?", options: ["var colors = (1:'red', 2:'green', 3:'blue')", "var colors = 'red', 'green', 'blue'", "var colors = ['red', 'green', 'blue']", "var colors = 1 = ('red')"], correct: 2 },
        { question: "Which event occurs when the user clicks on an HTML element?", options: ["onchange", "onclick", "onmouseclick", "onmouseover"], correct: 1 }
    ],
    react: [
        { question: "What is React?", options: ["A JavaScript framework", "A JavaScript library for building user interfaces", "A database management system", "A CSS framework"], correct: 1 },
        { question: "Who developed React?", options: ["Google", "Facebook", "Microsoft", "Twitter"], correct: 1 },
        { question: "What is used to pass data to a component from outside?", options: ["setState", "render with arguments", "props", "PropTypes"], correct: 2 },
        { question: "What is a state in React?", options: ["A permanent storage.", "Internal data store (object) of a component.", "External data store of a component.", "None of the above."], correct: 1 },
        { question: "What is the use of useState in React?", options: ["To manage global state", "To declare a state variable in a functional component", "To fetch data from API", "To create a new component"], correct: 1 }
    ]
};

// Determine current category
const urlParams = new URLSearchParams(window.location.search);
const category = urlParams.get('category') || 'html';
const quizData = quizCategories[category] || quizCategories['html'];

// DOM Elements
const views = {
    home: document.getElementById('home-view'),
    quiz: document.getElementById('quiz-view'),
    result: document.getElementById('result-view'),
    review: document.getElementById('review-view')
};

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const submitBtn = document.getElementById('submit-btn');
const restartBtn = document.getElementById('restart-btn');
const reviewBtn = document.getElementById('review-btn');
const backToResultBtn = document.getElementById('back-to-result-btn');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const currentQNumEl = document.getElementById('current-question-num');
const totalQNumEl = document.getElementById('total-questions-num');
const progressBar = document.getElementById('progress-bar');
const timeLeftEl = document.getElementById('time-left');
const timerContainer = document.querySelector('.timer-container');

// State variables
let currentQuestionIndex = 0;
let userAnswers = new Array(quizData.length).fill(null);
let score = 0;
let timer;
const TOTAL_TIME = 60; // 60 seconds
let timeLeft = TOTAL_TIME;

// Initialize App
function init() {
    if(totalQNumEl) totalQNumEl.textContent = quizData.length;
    
    if(startBtn) startBtn.addEventListener('click', startQuiz);
    if(nextBtn) nextBtn.addEventListener('click', handleNext);
    if(prevBtn) prevBtn.addEventListener('click', handlePrev);
    if(submitBtn) submitBtn.addEventListener('click', endQuiz);
    if(restartBtn) restartBtn.addEventListener('click', resetQuiz);
    if(reviewBtn) reviewBtn.addEventListener('click', showReview);
    if(backToResultBtn) backToResultBtn.addEventListener('click', () => switchView('result'));
    
    // Auto-start quiz if we are on quiz.html
    if(document.getElementById('quiz-view') && !document.getElementById('home-view')) {
        startQuiz();
    }
    
    // Check if previous score exists in localStorage (optional feature)
    const lastScore = localStorage.getItem('lastQuizScore');
    if (lastScore) {
        console.log(`Last score: ${lastScore}`);
    }
}

// View Switching
function switchView(viewName) {
    Object.values(views).forEach(view => {
        if(view) {
            view.classList.remove('active-view');
            // Tailwind hidden class management
            if(view.id === 'quiz-view' || view.id === 'result-view' || view.id === 'review-view'){
                view.classList.add('hidden');
            }
        }
    });
    
    if(views[viewName]) {
        views[viewName].classList.add('active-view');
        views[viewName].classList.remove('hidden');
    }
}

// Start Quiz
function startQuiz() {
    currentQuestionIndex = 0;
    userAnswers = new Array(quizData.length).fill(null);
    score = 0;
    timeLeft = TOTAL_TIME;
    
    timerContainer.classList.remove('timer-warning', 'text-red-600', 'bg-red-100');
    timerContainer.classList.add('bg-blue-800', 'text-white');
    
    loadQuestion();
    switchView('quiz');
    startTimer();
}

// Timer Logic
function startTimer() {
    timeLeftEl.textContent = timeLeft;
    clearInterval(timer);
    
    timer = setInterval(() => {
        timeLeft--;
        timeLeftEl.textContent = timeLeft;
        
        if (timeLeft <= 10) {
            timerContainer.classList.remove('bg-blue-800', 'text-white');
            timerContainer.classList.add('timer-warning', 'text-red-600');
        }
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            endQuiz(); // Auto submit when time is up
        }
    }, 1000);
}

// Load Question
function loadQuestion() {
    const q = quizData[currentQuestionIndex];
    questionText.textContent = `${currentQuestionIndex + 1}. ${q.question}`;
    currentQNumEl.textContent = currentQuestionIndex + 1;
    
    // Update progress bar
    const progress = ((currentQuestionIndex) / quizData.length) * 100;
    progressBar.style.width = `${progress}%`;
    
    optionsContainer.innerHTML = '';
    
    q.options.forEach((opt, index) => {
        const optionDiv = document.createElement('label');
        optionDiv.className = 'quiz-option';
        
        const isSelected = userAnswers[currentQuestionIndex] === index;
        if (isSelected) {
            optionDiv.classList.add('selected');
        }
        
        optionDiv.innerHTML = `
            <input type="radio" name="question${currentQuestionIndex}" value="${index}" ${isSelected ? 'checked' : ''}>
            <div class="custom-radio"></div>
            <span class="text-gray-700 font-medium">${opt}</span>
        `;
        
        // Add event listener to capture answer immediately and apply styles
        optionDiv.querySelector('input').addEventListener('change', (e) => {
            // Remove selected class from all options
            document.querySelectorAll('.quiz-option').forEach(el => el.classList.remove('selected'));
            // Add selected class to chosen option
            optionDiv.classList.add('selected');
            // Save answer
            userAnswers[currentQuestionIndex] = parseInt(e.target.value);
            
            // Optional: Auto advance if it's not the last question, or just enable Next button
            nextBtn.disabled = false;
        });
        
        optionsContainer.appendChild(optionDiv);
    });
    
    updateNavigationButtons();
}

// Update Nav Buttons State
function updateNavigationButtons() {
    prevBtn.disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === quizData.length - 1) {
        nextBtn.classList.add('hidden');
        submitBtn.classList.remove('hidden');
    } else {
        nextBtn.classList.remove('hidden');
        submitBtn.classList.add('hidden');
    }
}

// Handle Navigation
function handleNext() {
    // Prevent skipping without answering (Feature request requirement)
    if (userAnswers[currentQuestionIndex] === null) {
        alert("Please select an answer before proceeding.");
        return;
    }
    
    if (currentQuestionIndex < quizData.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    }
}

function handlePrev() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        loadQuestion();
    }
}

// End Quiz and Calculate Score
function endQuiz() {
    clearInterval(timer);
    
    score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    
    userAnswers.forEach((ans, index) => {
        if (ans === quizData[index].correct) {
            score++;
            correctCount++;
        } else {
            if(ans !== null) wrongCount++;
        }
    });
    
    // Save to localStorage
    localStorage.setItem('lastQuizScore', score);
    
    showResult(correctCount, wrongCount);
}

// Show Result View
function showResult(correct, wrong) {
    document.getElementById('correct-count').textContent = correct;
    document.getElementById('wrong-count').textContent = wrong;
    
    const percentage = Math.round((score / quizData.length) * 100);
    document.getElementById('score-text').textContent = score;
    
    // Animate circle
    const circle = document.getElementById('score-circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;
    
    setTimeout(() => {
        circle.style.strokeDashoffset = offset;
    }, 100);
    
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    const iconContainer = document.getElementById('result-icon-container');
    const icon = document.getElementById('result-icon');
    
    if (percentage >= 70) {
        resultTitle.textContent = "Congratulations!";
        resultTitle.className = "text-3xl font-bold mb-2 text-green-600";
        resultMessage.textContent = "You passed the quiz with flying colors.";
        iconContainer.className = "inline-block p-4 rounded-full mb-4 bg-green-100 text-green-500";
        icon.className = "fa-solid fa-trophy text-6xl";
        circle.classList.replace('text-blue-500', 'text-green-500');
    } else {
        resultTitle.textContent = "Keep Practicing!";
        resultTitle.className = "text-3xl font-bold mb-2 text-red-600";
        resultMessage.textContent = "You failed. Review your answers and try again.";
        iconContainer.className = "inline-block p-4 rounded-full mb-4 bg-red-100 text-red-500";
        icon.className = "fa-solid fa-face-frown text-6xl";
        circle.classList.replace('text-blue-500', 'text-red-500');
    }
    
    switchView('result');
}

// Show Review View
function showReview() {
    const container = document.getElementById('review-container');
    container.innerHTML = '';
    
    quizData.forEach((q, index) => {
        const userAns = userAnswers[index];
        const isCorrect = userAns === q.correct;
        const isUnanswered = userAns === null;
        
        let statusClass = isCorrect ? 'correct' : (isUnanswered ? 'unanswered' : 'wrong');
        let iconHtml = isCorrect ? '<i class="fa-solid fa-check-circle text-green-500 mr-2"></i>' : 
                      (isUnanswered ? '<i class="fa-solid fa-circle-question text-gray-400 mr-2"></i>' : '<i class="fa-solid fa-times-circle text-red-500 mr-2"></i>');
        
        const itemDiv = document.createElement('div');
        itemDiv.className = `review-item ${statusClass}`;
        
        let optionsHtml = '';
        q.options.forEach((opt, optIndex) => {
            let optClass = 'review-option';
            let extraIcon = '';
            
            if (optIndex === q.correct) {
                optClass += ' correct-answer';
                extraIcon = '<i class="fa-solid fa-check ml-2"></i>';
            } else if (optIndex === userAns && !isCorrect) {
                optClass += ' wrong-answer';
                extraIcon = '<i class="fa-solid fa-times ml-2"></i>';
            }
            
            optionsHtml += `
                <div class="${optClass}">
                    ${String.fromCharCode(65 + optIndex)}. ${opt} ${extraIcon}
                </div>
            `;
        });
        
        itemDiv.innerHTML = `
            <h3 class="font-bold text-gray-800 mb-3 flex items-start">
                ${iconHtml}
                <span>${index + 1}. ${q.question}</span>
            </h3>
            <div class="space-y-1 ml-6">
                ${optionsHtml}
            </div>
            ${isUnanswered ? '<p class="text-xs text-gray-500 mt-2 ml-6 italic">Not answered</p>' : ''}
        `;
        
        container.appendChild(itemDiv);
    });
    
    switchView('review');
}

// Reset Quiz
function resetQuiz() {
    // Reset score circle color just in case
    const circle = document.getElementById('score-circle');
    if(circle) {
        circle.classList.remove('text-green-500', 'text-red-500');
        circle.classList.add('text-blue-500');
        circle.style.strokeDashoffset = 440; // Reset animation
    }
    
    // If we are on quiz.html, reset by reloading the page or redirecting
    if(!document.getElementById('home-view')) {
        window.location.reload();
    } else {
        switchView('home');
    }
}

// Run init on load
document.addEventListener('DOMContentLoaded', init);

// Login & Register Modal Logic
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('login-modal');
const closeLoginBtn = document.getElementById('close-login-btn');

const registerBtn = document.getElementById('register-btn');
const registerModal = document.getElementById('register-modal');
const closeRegisterBtn = document.getElementById('close-register-btn');

const switchToRegisterBtn = document.getElementById('switch-to-register');
const switchToLoginBtn = document.getElementById('switch-to-login');

function openModal(modal) {
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.classList.add('opacity-100');
        modal.querySelector('div').classList.remove('scale-95');
        modal.querySelector('div').classList.add('scale-100');
    }, 10);
}

function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('opacity-100');
    modal.classList.add('opacity-0');
    modal.querySelector('div').classList.remove('scale-100');
    modal.querySelector('div').classList.add('scale-95');
    
    setTimeout(() => {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
    }, 300);
}

if (loginBtn && loginModal && closeLoginBtn) {
    loginBtn.addEventListener('click', () => openModal(loginModal));
    closeLoginBtn.addEventListener('click', () => closeModal(loginModal));
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) closeModal(loginModal);
    });
}

if (registerBtn && registerModal && closeRegisterBtn) {
    registerBtn.addEventListener('click', () => openModal(registerModal));
    closeRegisterBtn.addEventListener('click', () => closeModal(registerModal));
    registerModal.addEventListener('click', (e) => {
        if (e.target === registerModal) closeModal(registerModal);
    });
}

if (switchToRegisterBtn && loginModal && registerModal) {
    switchToRegisterBtn.addEventListener('click', () => {
        closeModal(loginModal);
        setTimeout(() => openModal(registerModal), 300);
    });
}

if (switchToLoginBtn && loginModal && registerModal) {
    switchToLoginBtn.addEventListener('click', () => {
        closeModal(registerModal);
        setTimeout(() => openModal(loginModal), 300);
    });
}

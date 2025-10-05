let user = {};
let quiz = [];
let current = 0;
let score = 0;
let timer;
let timeLeft = 20;

// Helper to set topics based on category
const topicsByCategory = {
  school: ["Social", "Current Affairs", "Biology", "Physics", "History"],
  college: ["Aptitude", "Numerical Ability", "Reasoning", "Placement"],
  employee: ["Stock Market", "New Skills", "Languages", "Emerging Tech", "AI"]
};

// On load setup UI and session
window.onload = function () {
  // check logged in user
  const currentUser = localStorage.getItem("currentUser");
  if (currentUser) {
    user = JSON.parse(localStorage.getItem("quizcastle_" + currentUser));
    prepareLoggedInView();
  } else {
    showLogin();
  }
};

// Show login form, hide signup and quizzes
function showLogin() {
  hideAllSections();
  document.getElementById("login-section").style.display = "block";
  clearFeedback();
}

// Show signup form, hide login and quizzes
function showSignup() {
  hideAllSections();
  document.getElementById("signup-section").style.display = "block";
  clearFeedback();
}

// Clear all input feedbacks
function clearFeedback() {
  ["signup-feedback", "login-feedback"].forEach((id) => {
    document.getElementById(id).innerText = "";
  });
}

function hideAllSections() {
  const sections = [
    "login-section",
    "signup-section",
    "quiz-setup",
    "quiz-section",
    "result-section",
    "profile-section",
  ];
  sections.forEach((id) => document.getElementById(id).style.display = "none");
  hideUserMenu();
  clearDropdown();
}

// Signup function with category
function signup() {
  const cat = document.getElementById("signup-category").value;
  const email = document.getElementById("signup-email").value.trim();
  const pw = document.getElementById("signup-password").value.trim();

  if (!cat) {
    document.getElementById("signup-feedback").innerText = "Please select a category.";
    return;
  }
  if (!email || !pw) {
    document.getElementById("signup-feedback").innerText = "Enter email and password.";
    return;
  }
  if (localStorage.getItem("quizcastle_" + email)) {
    document.getElementById("signup-feedback").innerText = "Account exists. Please login.";
    return;
  }
  user = {
    email,
    password: pw,
    category: cat,
    scores: [],
    name: "",
    age: "",
    bio: "",
  };
  localStorage.setItem("quizcastle_" + email, JSON.stringify(user));
  localStorage.setItem("currentUser", email);
  prepareLoggedInView();
}

// Login function with category check and validation
function login() {
  const cat = document.getElementById("user-category").value;
  const email = document.getElementById("login-email").value.trim();
  const pw = document.getElementById("login-password").value.trim();

  if (!cat) {
    document.getElementById("login-feedback").innerText = "Please select a category.";
    return;
  }
  if (!email || !pw) {
    document.getElementById("login-feedback").innerText = "Enter email and password.";
    return;
  }

  let accRaw = localStorage.getItem("quizcastle_" + email);
  if (!accRaw) {
    document.getElementById("login-feedback").innerText = "No such account.";
    return;
  }
  const acc = JSON.parse(accRaw);

  if (acc.password !== pw) {
    document.getElementById("login-feedback").innerText = "Wrong password.";
    return;
  }
  // Check category
  if (acc.category !== cat) {
    document.getElementById("login-feedback").innerText = `Category mismatch. Your saved category: ${acc.category}`;
    return;
  }
  user = acc;
  localStorage.setItem("currentUser", user.email);
  prepareLoggedInView();
}

// Setup UI for logged in user
function prepareLoggedInView() {
  hideAllSections();
  showUserMenu();
  document.getElementById("profile-category-display").innerText =
    "You are: " + capitalizeFirstLetter(user.category || "unknown");
  populateCategoryTopics(user.category);
  document.getElementById("quiz-setup").style.display = "block";
}

// Capitalize utility
function capitalizeFirstLetter(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Show user top-left menu & set email
function showUserMenu() {
  const menu = document.getElementById("user-menu");
  const emailSpan = document.getElementById("user-email-display");
  emailSpan.innerText = user.email;
  menu.style.display = "block";
}
// Hide user menu if not logged in
function hideUserMenu() {
  let menu = document.getElementById("user-menu");
  menu.style.display = "none";
}
// Hide dropdown
function clearDropdown() {
  document.getElementById("user-dropdown").style.display = "none";
}
// Toggle dropdown on usermenu click
document.getElementById("user-menu").onclick = function (e) {
  e.stopPropagation(); // avoid document click hide
  let dropdown = document.getElementById("user-dropdown");
  dropdown.style.display = dropdown.style.display === "block" ? "none" : "block";
};
// Click outside closes dropdown
document.addEventListener("click", () => {
  clearDropdown();
});

// Show profile form with user data
function showProfile() {
  clearDropdown();
  if (!user) return;
  document.getElementById("profile-section").style.display = "block";
  document.getElementById("result-section").style.display = "none";
  document.getElementById("quiz-section").style.display = "none";
  document.getElementById("quiz-setup").style.display = "none";

  document.getElementById("profile-email").innerText = user.email;
  document.getElementById("profile-category").innerText = capitalizeFirstLetter(user.category || "");
  document.getElementById("profile-name").value = user.name || "";
  document.getElementById("profile-age").value = user.age || "";
  document.getElementById("profile-bio").value = user.bio || "";
}

// Save profile changes to localStorage
function saveProfile() {
  user.name = document.getElementById("profile-name").value;
  user.age = document.getElementById("profile-age").value;
  user.bio = document.getElementById("profile-bio").value;
  localStorage.setItem("quizcastle_" + user.email, JSON.stringify(user));
  alert("Profile saved.");
  closeProfile();
}

// Close profile view and show quiz setup
function closeProfile() {
  document.getElementById("profile-section").style.display = "none";
  document.getElementById("quiz-setup").style.display = "block";
}

// Logout clears user session and resets UI
function logout() {
  user = {};
  localStorage.removeItem("currentUser");
  hideUserMenu();
  hideAllSections();
  showLogin();
}

// Populate topics dropdown based on category
function populateCategoryTopics(category) {
  if (!category) return;
  const topics = topicsByCategory[category];
  let options = '<option value="" selected disabled>Select Topic</option>';
  topics.forEach((t) => (options += `<option value="${t.toLowerCase()}">${t}</option>`));
  document.getElementById("category").innerHTML = options;
}

// Show topics based on select dropdown (also used after login)
function showTopics() {}

// Start quiz request with selected difficulty and topic
function startQuiz() {
  const difficulty = document.getElementById("difficulty").value;
  const topicDropdown = document.getElementById("category");
  const topic = topicDropdown.value;
  if (!topic) {
    alert("Select a quiz topic!");
    return;
  }
  fetch(
    `https://opentdb.com/api.php?amount=5&difficulty=${difficulty}&type=multiple&category=9` // API: Topic not filtered by name, so default category 9 is General Knowledge
  )
    .then((res) => res.json())
    .then((resp) => {
      quiz = resp.results;
      current = 0;
      score = 0;
      document.getElementById("quiz-setup").style.display = "none";
      document.getElementById("quiz-section").style.display = "block";
      showQuestion();
    })
    .catch(() => {
      alert("Failed to load quiz questions. Please try again.");
    });
}

function showQuestion() {
  clearInterval(timer);
  timeLeft = 20;
  document.getElementById("timer").innerText = `Time left: ${timeLeft} seconds`;
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").innerText = `Time left: ${timeLeft} seconds`;
    if (timeLeft <= 0) {
      nextQuestion();
    }
  }, 1000);

  if (current >= quiz.length) {
    showResults();
    return;
  }
  const q = quiz[current];
  document.getElementById("question").innerHTML = decodeHtml(q.question);
  let answers = [...q.incorrect_answers, q.correct_answer];
  answers.sort(() => 0.5 - Math.random());
  document.getElementById(
    "answers"
  ).innerHTML = answers
    .map(
      (a) =>
        `<button onclick="selectAnswer('${escapeQuotes(a)}')">${decodeHtml(a)}</button>`
    )
    .join("<br />");
}

function decodeHtml(html) {
  var txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}
function escapeQuotes(txt) {
  return txt.replace(/'/g, "\\'").replace(/"/g, '\\"');
}

function selectAnswer(selected) {
  if (selected === quiz[current].correct_answer) {
    score++;
  }
  nextQuestion();
}

function nextQuestion() {
  current++;
  showQuestion();
}

function showResults() {
  clearInterval(timer);
  document.getElementById("quiz-section").style.display = "none";
  document.getElementById("result-section").style.display = "block";

  const total = quiz.length;
  const accuracy = ((score / total) * 100).toFixed(2);

  // Store score in user profile and localStorage
  user.scores.push({ score, total, time: new Date().toLocaleString() });
  localStorage.setItem("quizcastle_" + user.email, JSON.stringify(user));

  document.getElementById("result-score").innerText = score + " / " + total;
  document.getElementById("result-accuracy").innerText = accuracy + "%";
  document.getElementById("result-feedback").innerText =
    accuracy >= 80
      ? "Excellent! Keep it up."
      : accuracy >= 50
      ? "Good job! Practice more to improve."
      : "Keep practicing! You can do better.";

  // Show quiz setup section to allow restart or new quiz
  document.getElementById("quiz-setup").style.display = "block";
}

function restart() {
  document.getElementById("result-section").style.display = "none";
  document.getElementById("quiz-setup").style.display = "block";
}
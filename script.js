"use strict";

const state = {
  data: null,
  currentLectureId: null,
  quizPool: []
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

document.addEventListener("DOMContentLoaded", init);

async function init() {
  applySavedTheme();
  bindStaticEvents();

  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error("Could not load data.json");
    state.data = await response.json();
    renderApp();
  } catch (error) {
    $("#mainContent").innerHTML = `
      <section class="alert mistake">
        <h2>Could not load the study guide data</h2>
        <p>Make sure data.json is in the same folder as index.html, then open index.html again.</p>
        <pre>${escapeHtml(error.message)}</pre>
      </section>
    `;
  }
}

function bindStaticEvents() {
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#showAllBtn").addEventListener("click", showHome);
  $("#openQuizBtn").addEventListener("click", () => openQuiz());
  $("#closeQuizBtn").addEventListener("click", closeQuiz);
  $("#submitQuizBtn").addEventListener("click", submitQuiz);
  $("#nextQuizBtn").addEventListener("click", () => openQuiz(true));
  $("#clearProgressBtn").addEventListener("click", resetProgress);
  $("#searchInput").addEventListener("input", handleSearch);
  $("#backToTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  window.addEventListener("scroll", () => {
    $("#backToTop").classList.toggle("show", window.scrollY > 500);
  });
}

function renderApp() {
  $("#courseTitle").textContent = state.data?.courseTitle || "";
  $("#courseSubtitle").textContent = state.data?.courseSubtitle || "";
  $("#courseOverview").textContent = state.data?.courseOverview || "";

  const lectures = (state.data && Array.isArray(state.data.lectures)) ? state.data.lectures : [];
  state.quizPool = lectures.flatMap((lecture) =>
    (lecture.quizQuestions || []).map((q) => ({ ...q, lectureTitle: lecture.title }))
  );

  renderLectureNav();
  renderLectureCards();
  renderCheatSheet();
  renderFlashcards();
  updateProgress();
}

function renderLectureNav() {
  const list = $("#lectureList");
  list.innerHTML = "";

  const lectures = (state.data && Array.isArray(state.data.lectures)) ? state.data.lectures : [];

  lectures.forEach((lecture) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lecture-btn";
    button.dataset.lectureId = lecture.lectureId;
    button.innerHTML = `<strong>${lecture.title}</strong>`;
    if (isComplete(lecture.lectureId)) button.classList.add("done");
    button.addEventListener("click", () => renderLecture(lecture.lectureId));
    list.appendChild(button);
  });
}

function renderLectureCards() {
  const container = $("#lectureCards");
  container.innerHTML = "";

  const lectures = (state.data && Array.isArray(state.data.lectures)) ? state.data.lectures : [];

  lectures.forEach((lecture) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <span class="badge">${lecture.lectureId.toUpperCase()}</span>
      <h3>${escapeHtml(lecture.title)}</h3>
      <p>${escapeHtml(lecture.introduction)}</p>
      <div class="card-actions">
        <button class="primary-btn" type="button">Open Lecture</button>
        <button class="secondary-btn" type="button">${isComplete(lecture.lectureId) ? "Completed ✓" : "Mark Done"}</button>
      </div>
    `;
    card.querySelector(".primary-btn").addEventListener("click", () => renderLecture(lecture.lectureId));
    card.querySelector(".secondary-btn").addEventListener("click", () => toggleComplete(lecture.lectureId));
    container.appendChild(card);
  });
}

function renderCheatSheet() {
  const container = $("#cheatSheetContainer");
  const lectures = (state.data && Array.isArray(state.data.lectures)) ? state.data.lectures : [];
  const items = lectures.flatMap((lecture) =>
    (lecture.cheatSheet || []).map((item) => ({ item, title: lecture.title }))
  );
  container.innerHTML = items.map(({ item, title }) => `
    <article class="alert exam">
      <span class="badge hot">${escapeHtml(title.split("—")[0].trim())}</span>
      <p><strong>${escapeHtml(item)}</strong></p>
    </article>
  `).join("");
}

function renderFlashcards() {
  const container = $("#flashcardsContainer");
  const lectures = (state.data && Array.isArray(state.data.lectures)) ? state.data.lectures : [];
  const cards = lectures.flatMap((lecture) =>
    (lecture.flashcards || []).slice(0, 2).map((card) => ({ ...card, title: lecture.title }))
  );

  container.innerHTML = cards.map((card, index) => `
    <article class="flashcard" tabindex="0" role="button" data-front="${escapeAttr(card.front)}" data-back="${escapeAttr(card.back)}">
      <div>
        <span class="badge">${index + 1}</span>
        <p><strong>${escapeHtml(card.front)}</strong></p>
        <small>Click to reveal</small>
      </div>
    </article>
  `).join("");

  $$(".flashcard").forEach((card) => {
    card.addEventListener("click", () => flipCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") flipCard(card);
    });
  });
}

function flipCard(card) {
  const showingBack = card.dataset.showingBack === "true";
  card.dataset.showingBack = String(!showingBack);
  card.innerHTML = showingBack
    ? `<div><p><strong>${escapeHtml(card.dataset.front)}</strong></p><small>Click to reveal</small></div>`
    : `<div><span class="badge hot">Answer</span><p>${escapeHtml(card.dataset.back)}</p></div>`;
}

function renderLecture(lectureId) {
  const lecture = state.data.lectures.find((item) => item.lectureId === lectureId);
  if (!lecture) return;

  state.currentLectureId = lectureId;
  $("#homeView").classList.add("hidden");
  $("#searchResults").classList.add("hidden");
  $("#lectureView").classList.remove("hidden");

  $$(".lecture-btn").forEach((btn) => btn.classList.toggle("active", btn.dataset.lectureId === lectureId));

  $("#lectureView").innerHTML = `
    <article class="lecture-hero">
      <span class="badge hot">EXAM-FOCUSED LECTURE</span>
      <h2>${escapeHtml(lecture.title)}</h2>
      <p>${escapeHtml(lecture.introduction)}</p>
      <div class="card-actions">
        <button id="lectureQuizBtn" class="primary-btn" type="button">Quiz this lecture</button>
        <button id="markLectureBtn" class="complete-btn" type="button">${isComplete(lectureId) ? "Completed ✓" : "Mark lecture complete"}</button>
      </div>
    </article>

    ${renderObjectives(lecture.objectives)}
    ${renderAlerts("Important Exam Tips", lecture.examTips, "exam")}
    ${renderTopics(lecture.topics)}
    ${renderDefinitions(lecture.definitions)}
    ${renderDiagrams(lecture.diagrams)}
    ${renderTables(lecture.tables)}
    ${renderExamples(lecture.examples)}
    ${renderCommands(lecture.commands)}
    ${renderAlerts("Common Mistakes", lecture.commonMistakes, "mistake")}
    ${renderAlerts("Remember", lecture.rememberPoints, "remember")}
    ${renderKeyLists(lecture)}
    ${renderMiniQuizPreview(lecture)}
    ${renderLectureFlashcards(lecture)}
    <section class="alert important">
      <h3>Lecture Summary</h3>
      <p>${escapeHtml(lecture.summary)}</p>
    </section>
  `;

  $("#lectureQuizBtn").addEventListener("click", () => openQuiz(false, lectureId));
  $("#markLectureBtn").addEventListener("click", () => toggleComplete(lectureId));
  bindCopyButtons();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderObjectives(objectives) {
  objectives = objectives || [];
  return `
    <section class="topic-block">
      <h3>Learning Objectives</h3>
      <ul>${objectives.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </section>
  `;
}

function renderTopics(topics) {
  topics = topics || [];
  return `
    <section>
      <div class="section-heading"><h3>Beginner-Friendly Explanation</h3></div>
      ${topics.map((topic) => `
        <details class="topic-block" open>
          <summary><h4>${escapeHtml(topic.name)}</h4></summary>
          <p>${escapeHtml(topic.explanation)}</p>
          ${topic.points ? `<ul>${topic.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>` : ""}
        </details>
      `).join("")}
    </section>
  `;
}

function renderDefinitions(definitions) {
  definitions = definitions || [];
  return `
    <section>
      <div class="section-heading"><h3>Key Terms</h3></div>
      <div class="def-grid">
        ${definitions.map((item) => `
          <article class="definition-card">
            <h4>${escapeHtml(item.term)}</h4>
            <p>${escapeHtml(item.definition)}</p>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderDiagrams(diagrams) {
  diagrams = diagrams || [];
  return `
    <section>
      <div class="section-heading"><h3>Visual Diagrams</h3></div>
      ${diagrams.map(renderDiagram).join("")}
    </section>
  `;
}

function renderDiagram(diagram) {
  if (diagram.type === "stack") {
    return `
      <article class="diagram">
        <h4 class="diagram-title">${escapeHtml(diagram.title)}</h4>
        <div class="layer-stack">
          ${diagram.layers.map((layer) => `
            <div class="layer"><strong>${escapeHtml(layer.name)}</strong><span>${escapeHtml(layer.note)}</span></div>
          `).join("")}
        </div>
      </article>
    `;
  }

  if (diagram.type === "flow") {
    return `
      <article class="diagram">
        <h4 class="diagram-title">${escapeHtml(diagram.title)}</h4>
        <div class="flow-diagram">
          ${diagram.items.map((item, index) => `
            <div class="device">${escapeHtml(item)}</div>${index < diagram.items.length - 1 ? `<span class="arrow">→</span>` : ""}
          `).join("")}
        </div>
      </article>
    `;
  }

  if (diagram.type === "qos") {
    return `
      <article class="diagram">
        <h4 class="diagram-title">${escapeHtml(diagram.title)}</h4>
        <div class="qos-diagram">
          ${diagram.queues.map((q) => `
            <div class="queue">
              <strong>${escapeHtml(q.name)}</strong>
              ${Array.from({ length: q.packets }, () => `<span class="packet"></span>`).join("")}
            </div>
          `).join("")}
          <span class="arrow">→</span><div class="device">Output Link</div>
        </div>
      </article>
    `;
  }

  if (diagram.type === "sdn") {
    return `
      <article class="diagram">
        <h4 class="diagram-title">${escapeHtml(diagram.title)}</h4>
        <div class="sdn-diagram">
          ${diagram.planes.map((plane, index) => `
            <div class="plane">${escapeHtml(plane)}</div>${index < diagram.planes.length - 1 ? `<span class="arrow">↓</span>` : ""}
          `).join("")}
        </div>
      </article>
    `;
  }

  return `
    <article class="diagram">
      <h4 class="diagram-title">${escapeHtml(diagram.title)}</h4>
      <div class="cloud-diagram">
        ${diagram.items.map((item, index) => `
          <div class="cloud-box">${escapeHtml(item)}</div>${index < diagram.items.length - 1 ? `<span class="arrow">↔</span>` : ""}
        `).join("")}
      </div>
    </article>
  `;
}

function renderTables(tables) {
  tables = tables || [];
  return tables.map((table) => `
    <section class="table-wrap">
      <h3>${escapeHtml(table.title)}</h3>
      <table>
        <thead><tr>${table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
        <tbody>
          ${table.rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}
        </tbody>
      </table>
    </section>
  `).join("");
}

function renderExamples(examples) {
  examples = examples || [];
  return `
    <section>
      <div class="section-heading"><h3>Real Examples</h3></div>
      <div class="alert-grid">
        ${examples.map((example) => `<article class="alert important"><p>${escapeHtml(example)}</p></article>`).join("")}
      </div>
    </section>
  `;
}

function renderCommands(commands) {
  commands = commands || [];
  if (!commands.length) return "";
  return `
    <section>
      <div class="section-heading"><h3>Cisco Commands</h3></div>
      <div class="command-grid">
        ${commands.map((cmd) => `
          <article class="command-card">
            <button class="copy-btn" type="button" data-copy="${escapeAttr(cmd.command)}">Copy</button>
            <pre><code>${escapeHtml(cmd.command)}</code></pre>
            <p>${escapeHtml(cmd.description)}</p>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderAlerts(title, items, type) {
  items = items || [];
  return `
    <section>
      <div class="section-heading"><h3>${escapeHtml(title)}</h3></div>
      <div class="alert-grid">
        ${items.map((item) => `<article class="alert ${type}"><p>${escapeHtml(item)}</p></article>`).join("")}
      </div>
    </section>
  `;
}

function renderKeyLists(lecture) {
  return `
    <section class="topic-block">
      <h3>Key Ports and Protocols</h3>
      <p><strong>Ports:</strong> ${(lecture.keyPorts || []).map(escapeHtml).join(" • ") || "No key port for this lecture."}</p>
      <p><strong>Protocols:</strong> ${(lecture.keyProtocols || []).map(escapeHtml).join(" • ") || "No key protocol for this lecture."}</p>
    </section>
  `;
}

function renderMiniQuizPreview(lecture) {
  return `
    <section class="topic-block">
      <h3>Mini Quiz Preview</h3>
      <ol>${(lecture.quizQuestions || []).slice(0, 3).map((q) => `<li>${escapeHtml(q.question)}</li>`).join("")}</ol>
    </section>
  `;
}

function renderLectureFlashcards(lecture) {
  return `
    <section>
      <div class="section-heading"><h3>Lecture Flashcards</h3></div>
      <div class="flash-grid">
        ${(lecture.flashcards || []).map((card) => `
          <article class="flashcard" tabindex="0" role="button" data-front="${escapeAttr(card.front)}" data-back="${escapeAttr(card.back)}">
            <div><p><strong>${escapeHtml(card.front)}</strong></p><small>Click to reveal</small></div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function bindCopyButtons() {
  $$(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copied ✓";
        setTimeout(() => (button.textContent = "Copy"), 1200);
      } catch {
        button.textContent = "Copy failed";
      }
    });
  });

  $$("#lectureView .flashcard").forEach((card) => {
    card.addEventListener("click", () => flipCard(card));
  });
}

function openQuiz(randomize = false, lectureId = null) {
  const source = lectureId
    ? (state.data.lectures.find((lecture) => lecture.lectureId === lectureId)?.quizQuestions || [])
    : (state.quizPool || []);

  const questions = shuffle([...source]).slice(0, Math.min(8, source.length));
  const quizBody = $("#quizBody");
  quizBody.innerHTML = questions.map((q, qIndex) => `
    <article class="quiz-question" data-answer="${escapeAttr(q.answer)}">
      <h3>${qIndex + 1}. ${escapeHtml(q.question)}</h3>
      ${q.options.map((option) => `
        <label>
          <input type="radio" name="q${qIndex}" value="${escapeAttr(option)}" />
          ${escapeHtml(option)}
        </label>
      `).join("")}
      <p class="explanation hidden">${escapeHtml(q.explanation)}</p>
    </article>
  `).join("");

  $("#quizScore").textContent = "";
  $("#quizModal").classList.remove("hidden");
}

function submitQuiz() {
  const questions = $$(".quiz-question");
  let score = 0;

  questions.forEach((question, index) => {
    const selected = question.querySelector(`input[name="q${index}"]:checked`);
    const explanation = question.querySelector(".explanation");
    const answer = question.dataset.answer;

    question.style.borderColor = selected && selected.value === answer ? "rgba(54,211,153,.75)" : "rgba(255,107,107,.75)";
    if (selected && selected.value === answer) score += 1;

    explanation.classList.remove("hidden");
    explanation.innerHTML = `<strong>Answer:</strong> ${escapeHtml(answer)}<br>${explanation.textContent}`;
  });

  $("#quizScore").textContent = `Score: ${score} / ${questions.length}`;
}

function closeQuiz() {
  $("#quizModal").classList.add("hidden");
}

function handleSearch(event) {
  const query = event.target.value.trim().toLowerCase();

  if (!query) {
    $("#searchResults").classList.add("hidden");
    if (!state.currentLectureId) $("#homeView").classList.remove("hidden");
    return;
  }

  const matches = state.data.lectures.filter((lecture) => {
    const text = JSON.stringify(lecture).toLowerCase();
    return text.includes(query);
  });

  $("#homeView").classList.add("hidden");
  $("#lectureView").classList.add("hidden");
  $("#searchResults").classList.remove("hidden");

  $("#searchResults").innerHTML = `
    <section class="section-heading">
      <h2>Search results for “${escapeHtml(query)}”</h2>
      <p>${matches.length} lecture(s) found.</p>
    </section>
    <div class="cards-grid">
      ${matches.map((lecture) => `
        <article class="card">
          <span class="badge">${escapeHtml(lecture.lectureId)}</span>
          <h3>${escapeHtml(lecture.title)}</h3>
          <p>${escapeHtml(findSnippet(lecture, query))}</p>
          <button class="primary-btn search-open" data-id="${escapeAttr(lecture.lectureId)}" type="button">Open</button>
        </article>
      `).join("")}
    </div>
  `;

  $$(".search-open").forEach((button) => button.addEventListener("click", () => renderLecture(button.dataset.id)));
}

function findSnippet(lecture, query) {
  const topics = lecture.topics || [];
  const examTips = lecture.examTips || [];
  const cheatSheet = lecture.cheatSheet || [];

  const parts = [
    lecture.introduction || "",
    ...topics.map((topic) => `${topic.name}: ${topic.explanation}`),
    ...examTips,
    ...cheatSheet
  ];

  const found = parts.find((part) => typeof part === "string" && part.toLowerCase().includes(query));
  return found || lecture.summary || "";
}

function showHome() {
  state.currentLectureId = null;
  $("#searchInput").value = "";
  $("#lectureView").classList.add("hidden");
  $("#searchResults").classList.add("hidden");
  $("#homeView").classList.remove("hidden");
  $$(".lecture-btn").forEach((btn) => btn.classList.remove("active"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleComplete(lectureId) {
  const completed = getCompleted();
  if (completed.includes(lectureId)) {
    completed.splice(completed.indexOf(lectureId), 1);
  } else {
    completed.push(lectureId);
  }
  localStorage.setItem("cet262Completed", JSON.stringify(completed));
  renderLectureNav();
  renderLectureCards();
  updateProgress();

  if (state.currentLectureId === lectureId) renderLecture(lectureId);
}

function isComplete(lectureId) {
  return getCompleted().includes(lectureId);
}

function getCompleted() {
  try {
    return JSON.parse(localStorage.getItem("cet262Completed")) || [];
  } catch {
    return [];
  }
}

function updateProgress() {
  const total = state.data.lectures.length;
  const completed = getCompleted().length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  $("#progressText").textContent = `${percent}% complete`;
  $("#completedCount").textContent = `${completed} / ${total} lectures`;
  $("#progressBar").style.width = `${percent}%`;
}

function resetProgress() {
  localStorage.removeItem("cet262Completed");
  renderLectureNav();
  renderLectureCards();
  updateProgress();
  if (state.currentLectureId) renderLecture(state.currentLectureId);
}

function toggleTheme() {
  const html = document.documentElement;
  const next = html.dataset.theme === "dark" ? "light" : "dark";
  html.dataset.theme = next;
  localStorage.setItem("cet262Theme", next);
  $("#themeToggle").textContent = next === "dark" ? "🌙" : "☀️";
}

function applySavedTheme() {
  const saved = localStorage.getItem("cet262Theme") || "dark";
  document.documentElement.dataset.theme = saved;
  $("#themeToggle").textContent = saved === "dark" ? "🌙" : "☀️";
}

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("\n", "&#10;");
}
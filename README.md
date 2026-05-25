# Network Operation and Management – CET262  
## Interactive Final Revision Guide

A complete interactive web-based study guide for the **Network Operation and Management – CET262** course.  
This project is designed as an **offline-friendly final revision website** that explains the course lecture by lecture using simple English, exam-focused notes, diagrams, tables, flashcards, and quizzes.

---

## Overview

This project turns the CET262 course into a structured revision website that helps students:

- study the course lecture by lecture
- revise repeated **question-bank and final exam concepts**
- search quickly for topics like **OSI, BGP, CAPWAP, QoS, OSPF, RIP**
- test themselves using a built-in **quiz system**
- memorize key concepts using **flashcards**
- track completed lectures with a **progress tracker**
- switch between **dark mode** and **light mode**

The current implementation loads the course title, subtitle, overview, and all lecture content dynamically from `data.json`, then renders lecture navigation, lecture cards, cheat sheets, flashcards, quizzes, and progress tracking through JavaScript. :contentReference[oaicite:4]{index=4}

---

## Project Goal

The goal of this project is to provide students with a **clean, modern, interactive revision tool** for CET262 instead of depending only on static notes or PDFs.

The website emphasizes the most important exam topics, including:

- OSI model and TCP/IP model
- static and dynamic routing
- RIP, EIGRP, OSPF
- BGP and AS-PATH
- QoS concepts such as delay, jitter, and packet loss
- WLAN concepts and security
- CAPWAP and wireless controller communication
- virtualization, cloud computing, and SDN

These topics are already reflected in the structured lecture content inside `data.json`. :contentReference[oaicite:5]{index=5} :contentReference[oaicite:6]{index=6}

---

## Main Features

### Academic Features
- lecture-by-lecture study content
- beginner-friendly explanations
- key terms and definitions
- comparison tables
- exam tips
- common mistakes
- remember points
- cheat sheet items
- mini quizzes
- flashcards
- command snippets
- ports and protocol highlights

Each lecture object in `data.json` includes fields such as `introduction`, `objectives`, `summary`, `topics`, `definitions`, `diagrams`, `tables`, `examples`, `commands`, `examTips`, `commonMistakes`, `rememberPoints`, `cheatSheet`, `quizQuestions`, `flashcards`, `keyPorts`, and `keyProtocols`. :contentReference[oaicite:7]{index=7}

### Interface Features
- semantic HTML structure
- sticky header
- sidebar lecture navigation
- lecture cards on the home screen
- search input
- dark/light theme toggle
- progress tracker
- quiz modal
- flashcards section
- cheat sheet section
- back-to-top button

These sections are present in `index.html`, including `#lectureList`, `#lectureCards`, `#cheatSheetContainer`, `#flashcardsContainer`, `#quizModal`, and `#backToTop`. :contentReference[oaicite:8]{index=8}

### Interactive Features
- dynamic content loading from JSON
- keyword search
- lecture filtering
- theme persistence using `localStorage`
- lecture completion tracking using `localStorage`
- randomized quiz generation
- quiz scoring
- flashcard reveal interaction
- copy-to-clipboard for command snippets

These behaviors are implemented in `script.js` through functions such as `init()`, `renderApp()`, `renderLectureNav()`, `renderLectureCards()`, `renderCheatSheet()`, `renderFlashcards()`, `renderLecture()`, `openQuiz()`, and `bindCopyButtons()`. :contentReference[oaicite:9]{index=9} :contentReference[oaicite:10]{index=10}

---

## Project Structure

```text
project-root/
├── index.html
├── style.css
├── script.js
├── data.json
└── README.md
````

### File Description

#### `index.html`

Contains the main website structure:

* header
* sidebar
* main content area
* footer
* search input
* theme toggle
* lecture navigation
* progress tracker
* quiz modal
* flashcards section
* cheat sheet section



#### `style.css`

Contains the full visual design:

* dark blue / cyan / white theme
* light theme support
* card styles
* badge styles
* alert boxes
* table styles
* quiz modal styling
* flashcard styling
* diagram styling
* responsive layout

The stylesheet defines root theme variables and a light theme through `html[data-theme="light"]`, in addition to responsive layout blocks such as `.app-shell`, `.sidebar`, `.content`, `.cards-grid`, `.flash-grid`, and `.alert-grid`. 

#### `script.js`

Contains all main client-side functionality:

* load `data.json`
* render lectures dynamically
* search content
* show lecture details
* manage quiz flow
* manage flashcards
* copy commands
* save theme
* save progress
* update progress bar
* handle navigation between home and lecture view

The application fetches `data.json` during initialization and renders the interface dynamically after parsing the JSON. 

#### `data.json`

Contains all study content in structured JSON format:

* course title and subtitle
* course overview
* all lectures
* definitions
* tables
* examples
* commands
* exam tips
* quiz questions
* flashcards
* key ports
* key protocols

The current data file already includes lectures such as **Network Basics**, **Routing Fundamentals**, **Routing Protocols**, **BGP**, **QoS**, and **Wi-Fi / WLAN**, with exam-focused items like **RIP UDP 520**, **BGP TCP 179**, and **DSCP EF 46**.  

---

## How to Run

### Option 1 — Open directly

Place all files in the same folder and open:

```bash
index.html
```

The script expects `data.json` to be in the same directory as `index.html`. This is explicitly checked in the loading logic. 

### Option 2 — Recommended local server

Because the project loads `data.json` using `fetch("data.json")`, some browsers may block this when opening the file directly via `file://`. In that case, run a small local server from the project folder. 

Example using Python:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

---

## User Flow

1. Open the home page
2. Read the course overview
3. Browse lecture cards or use the sidebar
4. Search for a keyword such as:

   * OSI
   * RIP
   * BGP
   * CAPWAP
   * QoS
5. Open a lecture
6. Study:

   * explanation
   * key terms
   * diagrams
   * tables
   * examples
   * commands
   * exam tips
   * common mistakes
7. Mark the lecture as complete
8. Check progress in the sidebar
9. Open the quiz modal and solve questions
10. Review flashcards and cheat sheet before the exam

This flow matches the existing HTML containers and JavaScript rendering logic.  

---

## Current Academic Coverage

The available JSON content already covers major CET262 themes, including:

* **Lecture 1 — Network Basics**
* **Lecture 2 — Routing Fundamentals**
* **Lecture 3 — Routing Protocols**
* **Lecture 4 — BGP**
* **Lecture 5/6 — Network Design and QoS**
* **Lecture 7 — Wi-Fi / WLAN**

These lectures include structured explanations, tables, quiz questions, and revision items.  

---

## Exam-Focused Topics Highlighted

This project strongly emphasizes repeated and high-priority topics such as:

* OSI layers and functions
* TCP/IP layers
* ARP
* static route vs dynamic route
* default route
* `show ip route`
* RIP and **UDP 520**
* EIGRP metrics
* OSPF, LSAs, and Dijkstra
* BGP and **TCP 179**
* AS, ASN, and AS-PATH
* STP
* QoS
* delay, jitter, packet loss
* DSCP EF = 46
* WLAN security
* CAPWAP concepts
* WPA / WPA2 / WPA3
* virtualization and SDN

Several of these appear directly in the current lecture data and quiz/cheat-sheet content.  

---

## Technical Notes

* Built with **HTML5**, **CSS3**, and **Vanilla JavaScript**
* No external framework is required
* Uses semantic sections and reusable rendering functions
* Uses `localStorage` for:

  * theme persistence
  * completed lecture tracking
* Uses dynamic rendering from JSON instead of hardcoded lecture HTML
* Uses copy buttons for command snippets
* Uses modal-based quiz interaction

These implementation details are visible in the current structure and logic of `index.html` and `script.js`.  

---

## Design Notes

The website uses a modern study-dashboard style with:

* deep blue background
* cyan highlights
* rounded cards
* badge labels
* alert-style revision boxes
* responsive grid sections
* separate styling for dark and light theme

This is implemented through CSS variables in `:root` and theme overrides in `html[data-theme="light"]`. 

---

## Suggested Future Improvements

Possible future enhancements for the project:

* add lecture filters by topic category
* add score history for quiz attempts
* add lecture-level search highlighting
* add printable revision sheet
* add export/import progress
* split large `data.json` into lecture-based files
* add Arabic support
* add keyboard shortcuts for faster revision

These are improvement suggestions, not currently confirmed as implemented.

---

## Credits

Developed as an interactive academic revision website for the course:

**Network Operation and Management – CET262**

Project stack:

* HTML
* CSS
* JavaScript
* JSON

---

## License

This project can be used for educational and academic revision purposes.

You may customize the content, design, and lecture data for your own course, department, or exam revision workflow.
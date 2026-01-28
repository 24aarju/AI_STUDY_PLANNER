let subjects = [];

// ---------- Add Subject ----------
function addSubject() {
  let sub = document.getElementById('subject').value;
  let diff = Number(document.getElementById('difficulty').value);
  let date = document.getElementById('examDate').value;
  let hours = Number(document.getElementById('hours').value);

  if(sub && diff && date && hours) {
    subjects.push({sub, diff, date, hours, completed: false});
    localStorage.setItem("subjects", JSON.stringify(subjects)); // SAVE
    generatePlan();
    showCompletedSubjects();
    // Clear inputs
    document.getElementById('subject').value = "";
    document.getElementById('difficulty').value = "";
    document.getElementById('hours').value = "";
    document.getElementById('examDate').value = "";
  } else {
    alert("Fill all fields!");
  }
}

// ---------- Calculate Priority ----------
function calculatePriority(subject) {
  let today = new Date();
  let exam = new Date(subject.date);
  let daysLeft = Math.max((exam - today)/(1000*60*60*24), 0);
  return subject.diff * 2 + (30 - daysLeft);
}

// ---------- Generate Table ----------
function generatePlan() {
  let sorted = subjects.slice().sort((a,b) => calculatePriority(b) - calculatePriority(a));
  let output = '';
  sorted.forEach((s, index) => {
    output += `<tr>
      <td>${s.sub}</td>
      <td>${s.diff}</td>
      <td>${s.hours}</td>
      <td>${s.date}</td>
      <td>${calculatePriority(s)}</td>
      <td><input type="checkbox" onclick="markComplete(this, ${index})" ${s.completed ? 'checked' : ''}></td>
      <td><button onclick="deleteSubject(${index})">Delete</button></td>
    </tr>`;
  });
  document.getElementById('plan').innerHTML = output;
}

// ---------- Mark Checkbox ----------
function markComplete(checkbox, index) {
  subjects[index].completed = checkbox.checked;
  localStorage.setItem("subjects", JSON.stringify(subjects));
  generatePlan();
  showCompletedSubjects();
}

// ---------- Delete Subject ----------
function deleteSubject(index) {
  subjects.splice(index,1);
  localStorage.setItem("subjects", JSON.stringify(subjects));
  generatePlan();
  showCompletedSubjects();
}

// ---------- Focus Mode ----------
function startFocus(minutes) {
  alert(`Focus Mode started for ${minutes} minutes`);
  document.querySelectorAll('input, select, button').forEach(el => el.disabled = true);
  setTimeout(() => {
    document.querySelectorAll('input, select, button').forEach(el => el.disabled = false);
    alert("Focus Mode ended! You can resume editing.");
  }, minutes*60*1000);
}

// ---------- Show Completed Subjects ----------
function showCompletedSubjects() {
  let today = new Date().toISOString().split('T')[0];
  let output = "";

  subjects.forEach(s => {
    if(s.completed || new Date(s.date) < new Date(today)) {
      output += `<p>✔ ${s.sub} (Exam Date: ${s.date})</p>`;
    }
  });

  document.getElementById("completedSubjects").innerHTML =
    output || "No completed exams yet.";
}

// ---------- Daily Reminder ----------
function setReminder() {
  let timeInput = document.getElementById("reminderTime").value;
  if(!timeInput) {
    alert("Please select a time for reminder!");
    return;
  }

  localStorage.setItem("dailyReminder", timeInput);
  alert(`Daily reminder set for ${timeInput}`);

  checkReminder(); // start checking
}

function checkReminder() {
  let dailyReminder = localStorage.getItem("dailyReminder");
  if(!dailyReminder) return;

  setInterval(() => {
    let now = new Date();
    let hours = now.getHours().toString().padStart(2,'0');
    let minutes = now.getMinutes().toString().padStart(2,'0');
    let currentTime = `${hours}:${minutes}`;

    if(currentTime === dailyReminder) {
      alert(`⏰ Time to study!`);
    }
  }, 60000); // check every 1 minute
}

// ---------- Load from LocalStorage on Page Load ----------
window.onload = function() {
  subjects = JSON.parse(localStorage.getItem("subjects")) || [];
  generatePlan();
  showCompletedSubjects();
  checkReminder(); // start daily reminder
};
"use strict";

const storageKey = "student-management-system.records.v1";
const exampleStudents = [
  { id: "ST-1001", name: "Maya Chen", email: "maya@example.com", className: "Grade 10", status: "active" },
  { id: "ST-1002", name: "Jordan Patel", email: "jordan@example.com", className: "Grade 11", status: "active" },
  { id: "ST-1003", name: "Elena Garcia", email: "elena@example.com", className: "Grade 10", status: "inactive" },
  { id: "ST-1004", name: "Sam Okafor", email: "sam@example.com", className: "Grade 12", status: "active" },
  { id: "ST-1005", name: "Alex Kim", email: "", className: "Grade 12", status: "active" },
];

const byId = (id) => document.getElementById(id);
const search = byId("search");
const statusFilter = byId("status-filter");
const rows = byId("student-rows");
const table = byId("student-table");
const resultCount = byId("result-count");
const emptyState = byId("empty-state");
const emptyAdd = byId("empty-add-student");
const addButton = byId("add-student");
const notice = byId("notice");
const studentDialog = byId("student-dialog");
const studentForm = byId("student-form");
const deleteDialog = byId("delete-dialog");
const fields = {
  name: byId("student-name"),
  id: byId("student-id"),
  email: byId("student-email"),
  className: byId("student-class"),
  status: byId("student-status"),
};

let students = [];
let editingId = null;
let deletingId = null;
let canReadStorage = true;

function normalize(value) {
  return value.trim().toLowerCase();
}

function isStudent(record) {
  return record !== null
    && typeof record === "object"
    && ["id", "name", "email", "className"].every((key) => typeof record[key] === "string")
    && (record.status === "active" || record.status === "inactive");
}

function announce(message, variant = "success") {
  notice.textContent = message;
  notice.dataset.variant = variant;
  notice.hidden = false;
}

function loadStudents() {
  try {
    const saved = localStorage.getItem(storageKey);
    const records = saved === null ? exampleStudents : JSON.parse(saved);
    if (!Array.isArray(records) || !records.every(isStudent)) {
      throw new Error("Invalid saved student records");
    }
    students = records;
    canReadStorage = true;
  } catch {
    canReadStorage = false;
    announce("Saved records could not be read. Check browser storage, then reopen the page.", "error");
  }
}

function saveStudents(nextStudents) {
  if (!canReadStorage) return false;

  try {
    localStorage.setItem(storageKey, JSON.stringify(nextStudents));
  } catch {
    return false;
  }

  students = nextStudents;
  renderStudents();
  return true;
}

function makeElement(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function makeCell(label, content) {
  const cell = document.createElement("td");
  cell.dataset.label = label;
  cell.append(content);
  return cell;
}

function describeStatus(status) {
  return status === "active" ? "Active" : "Inactive";
}

function makeAction(label, className, student, action) {
  const button = makeElement("button", label, className);
  button.type = "button";
  button.setAttribute("aria-label", `${label} ${student.name}`);
  button.addEventListener("click", () => action(student));
  return button;
}

function makeRow(student) {
  const initials = student.name.split(/\s+/).slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "").join("").toUpperCase();
  const avatar = makeElement("span", initials, "student-avatar");
  avatar.setAttribute("aria-hidden", "true");

  const details = makeElement("span", "", "student-details");
  details.append(makeElement("span", student.name, "student-name"));
  if (student.email) details.append(makeElement("span", student.email, "student-email"));
  const identity = makeElement("div", "", "student-cell");
  identity.append(avatar, details);

  const status = makeElement("span", describeStatus(student.status), `status-tag status-${student.status}`);
  const actions = makeElement("div", "", "row-actions");
  actions.append(
    makeAction("Edit", "action-button", student, openEditor),
    makeAction("Delete", "action-button delete-button", student, openDeleteDialog),
  );

  const row = document.createElement("tr");
  row.append(
    makeCell("Name", identity),
    makeCell("Student ID", student.id),
    makeCell("Class", student.className),
    makeCell("Status", status),
    makeCell("Actions", actions),
  );
  return row;
}

function renderStudents() {
  const query = normalize(search.value);
  const selectedStatus = statusFilter.value;
  const activeCount = students.filter((student) => student.status === "active").length;
  const visibleStudents = students.filter((student) => (
    (selectedStatus === "all" || student.status === selectedStatus)
    && [student.name, student.id, student.email, student.className]
      .some((value) => normalize(value).includes(query))
  ));

  byId("total-count").textContent = students.length;
  byId("active-count").textContent = activeCount;
  byId("inactive-count").textContent = students.length - activeCount;
  rows.replaceChildren(...visibleStudents.map(makeRow));
  resultCount.textContent = `${visibleStudents.length} of ${students.length} students`;
  table.hidden = visibleStudents.length === 0;
  emptyState.hidden = visibleStudents.length > 0;

  if (visibleStudents.length === 0) {
    const hasStudents = students.length > 0;
    byId("empty-title").textContent = hasStudents ? "No matching students" : "No students yet";
    byId("empty-description").textContent = hasStudents
      ? "Try a different search or change the status filter."
      : "Add a student to start your roster.";
    emptyAdd.hidden = hasStudents;
  }
}

function showFormError(message) {
  const error = byId("form-error");
  error.textContent = message;
  error.hidden = message.length === 0;
}

function openEditor(student = null) {
  editingId = student?.id ?? null;
  studentForm.reset();
  showFormError("");
  byId("dialog-title").textContent = student ? "Edit student" : "Add student";
  byId("save-student").textContent = student ? "Save changes" : "Add student";
  if (student) {
    for (const [key, input] of Object.entries(fields)) input.value = student[key];
  }
  studentDialog.showModal();
  fields.name.focus();
}

function openDeleteDialog(student) {
  deletingId = student.id;
  byId("delete-description").textContent = `Remove ${student.name} (${student.id}) from the roster?`;
  deleteDialog.showModal();
  byId("cancel-delete").focus();
}

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  showFormError("");
  const record = Object.fromEntries(
    Object.entries(fields).map(([key, input]) => [key, input.value.trim()]),
  );
  const missingField = ["name", "id", "className"].find((key) => record[key] === "");
  if (missingField) {
    showFormError("Enter a name, student ID, and class.");
    fields[missingField].focus();
    return;
  }
  if (students.some((student) => student.id !== editingId && normalize(student.id) === normalize(record.id))) {
    showFormError("That student ID is already in use.");
    fields.id.focus();
    return;
  }
  if (editingId !== null && !students.some((student) => student.id === editingId)) {
    showFormError("This record changed in another tab. Close the form and open it again.");
    return;
  }

  const nextStudents = editingId === null
    ? [...students, record]
    : students.map((student) => student.id === editingId ? record : student);
  if (!saveStudents(nextStudents)) {
    showFormError("The changes could not be saved. Check your browser storage settings.");
    return;
  }

  studentDialog.close();
  announce(editingId === null ? "Student added." : "Student updated.");
  addButton.focus();
});

byId("delete-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const nextStudents = students.filter((student) => student.id !== deletingId);
  if (nextStudents.length === students.length) {
    announce("This student is no longer in the roster.", "error");
  } else if (saveStudents(nextStudents)) {
    announce("Student deleted.");
  } else {
    announce("The student could not be deleted. Check your browser storage settings.", "error");
  }
  deleteDialog.close();
  addButton.focus();
});

addButton.addEventListener("click", () => openEditor());
emptyAdd.addEventListener("click", () => openEditor());
byId("cancel-student").addEventListener("click", () => studentDialog.close());
byId("cancel-delete").addEventListener("click", () => deleteDialog.close());
search.addEventListener("input", renderStudents);
statusFilter.addEventListener("change", renderStudents);
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) {
    loadStudents();
    renderStudents();
  }
});

loadStudents();
renderStudents();

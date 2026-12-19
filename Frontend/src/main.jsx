import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Search, Plus, ArrowRight, Users } from "lucide-react";
import { useStudents } from "./hooks/useStudents";
import { StudentForm } from "./components/StudentForm";
import { StudentTable } from "./components/StudentTable";
import "./style.css";

const streams = ["Science PCM", "Science PCB", "Commerce", "Arts/Humanities"];
const blank = {
  name: "",
  classLevel: "XI",
  stream: "Science PCM",
  interests: "",
};

function App() {
  const {
    students,
    loading,
    error,
    setError,
    refresh,
    save,
    remove: removeStudent,
  } = useStudents();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All classes");
  const [streamFilter, setStreamFilter] = useState("All streams");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [formError, setFormError] = useState("");

  const visible = useMemo(
    () =>
      students.filter(
        (s) =>
          s.name.toLowerCase().includes(search.trim().toLowerCase()) &&
          (classFilter === "All classes" || s.classLevel === classFilter) &&
          (streamFilter === "All streams" || s.stream === streamFilter),
      ),
    [students, search, classFilter, streamFilter],
  );
  function openForm(student = null) {
    setEditing(student);
    setForm(
      student
        ? {
            name: student.name,
            classLevel: student.classLevel,
            stream: student.stream,
            interests: student.interests,
          }
        : blank,
    );
    setFormError("");
    document.getElementById("student-dialog").showModal();
  }
  function closeForm() {
    document.getElementById("student-dialog").close();
    setEditing(null);
  }
  async function submit(event) {
    event.preventDefault();
    setFormError("");
    if (form.name.trim().length < 2 || form.interests.trim().length < 2) {
      setFormError("Name and interests must each have at least 2 characters");
      return;
    }
    setSaving(true);
    try {
      await save(form, editing?._id);
      closeForm();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  }
  async function remove(student) {
    if (!window.confirm(`Delete ${student.name}'s record?`)) return;
    setDeleting(student._id);
    try {
      await removeStudent(student._id);
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            S<span></span>
          </span>
          <span>Student register</span>
        </div>
        <div className="sidebar-section">Workspace</div>
        <div className="nav-current">
          <Users size={18} strokeWidth={1.5} /> Students
        </div>
        <div className="sidebar-note">
          <span className="rule"></span>
          <p>
            A clear place for academic profiles and the interests that shape
            what comes next.
          </p>
        </div>
        <div className="sidebar-bottom">
          Academic records <span>·</span> 2026
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <span>Students</span>
          <span className="topbar-right">
            Academic overview <ArrowRight size={16} strokeWidth={1.5} />
          </span>
        </header>
        <div className="content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">Student directory</div>
              <h1>Every student, at a glance.</h1>
              <p>
                Keep academic details and career interests in one considered
                place.
              </p>
            </div>
            <button className="primary add-top" onClick={() => openForm()}>
              <Plus size={18} strokeWidth={1.5} /> Add student
            </button>
          </section>
          <section className="register" aria-label="Student records">
            <div className="register-head">
              <div>
                <h2>Registered students</h2>
                <span className="count">
                  {students.length}{" "}
                  {students.length === 1 ? "record" : "records"}
                </span>
              </div>
              <button className="primary add-inline" onClick={() => openForm()}>
                <Plus size={18} strokeWidth={1.5} /> Add student
              </button>
            </div>
            <div className="filters">
              <label className="search">
                <Search size={18} strokeWidth={1.5} />
                <span className="sr-only">Search by student name</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by student name"
                />
              </label>
              <label className="sr-only" htmlFor="class-filter">
                Filter by class
              </label>
              <select
                id="class-filter"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
              >
                <option>All classes</option>
                <option>XI</option>
                <option>XII</option>
              </select>
              <label className="sr-only" htmlFor="stream-filter">
                Filter by stream
              </label>
              <select
                id="stream-filter"
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value)}
              >
                <option>All streams</option>
                {streams.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            {error && (
              <div className="alert" role="alert">
                {error} <button onClick={refresh}>Retry</button>
              </div>
            )}
            {loading ? (
              <div className="empty">Loading students…</div>
            ) : visible.length === 0 ? (
              <div className="empty">
                <div className="empty-line"></div>
                <h3>
                  {students.length
                    ? "No matching students"
                    : "The register is ready"}
                </h3>
                <p>
                  {students.length
                    ? "Try a different name, class, or stream."
                    : "Add the first student to start building your directory."}
                </p>
                {!students.length && (
                  <button className="text-action" onClick={() => openForm()}>
                    Add a student <ArrowRight size={16} />
                  </button>
                )}
              </div>
            ) : (
              <StudentTable
                students={visible}
                onEdit={openForm}
                onDelete={remove}
                deleting={deleting}
              />
            )}
            {!loading && visible.length > 0 && (
              <div className="table-footer">
                Showing {visible.length} of {students.length}{" "}
                {students.length === 1 ? "student" : "students"}
              </div>
            )}
          </section>
        </div>
      </main>
      <StudentForm
        editing={editing}
        form={form}
        setForm={setForm}
        formError={formError}
        saving={saving}
        submit={submit}
        closeForm={closeForm}
      />
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

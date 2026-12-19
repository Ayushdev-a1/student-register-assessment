import React from "react";
import { X } from "lucide-react";

const streams = ["Science PCM", "Science PCB", "Commerce", "Arts/Humanities"];

export function StudentForm({
  editing,
  form,
  setForm,
  formError,
  saving,
  submit,
  closeForm,
}) {
  return (
    <dialog id="student-dialog" onClose={closeForm}>
      <form onSubmit={submit}>
        <div className="dialog-head">
          <div>
            <div className="eyebrow">Student record</div>
            <h2>{editing ? "Edit student" : "Add a student"}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close"
            onClick={closeForm}
          >
            <X size={20} />
          </button>
        </div>
        <div className="form-body">
          <label>
            Student name
            <input
              autoFocus
              required
              minLength="2"
              maxLength="100"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
            />
          </label>
          <div className="form-row">
            <label>
              Class
              <select
                value={form.classLevel}
                onChange={(e) =>
                  setForm({ ...form, classLevel: e.target.value })
                }
              >
                <option>XI</option>
                <option>XII</option>
              </select>
            </label>
            <label>
              Stream
              <select
                value={form.stream}
                onChange={(e) => setForm({ ...form, stream: e.target.value })}
              >
                {streams.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Areas of interest
            <textarea
              required
              minLength="2"
              maxLength="500"
              rows="3"
              value={form.interests}
              onChange={(e) => setForm({ ...form, interests: e.target.value })}
              placeholder="e.g. Architecture, economics, research"
            />
          </label>
          {formError && (
            <div className="form-error" role="alert">
              {formError}
            </div>
          )}
        </div>
        <div className="dialog-actions">
          <button type="button" className="secondary" onClick={closeForm}>
            Cancel
          </button>
          <button className="primary" disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Add student"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

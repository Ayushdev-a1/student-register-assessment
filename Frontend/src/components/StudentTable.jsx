import React from "react";
import { Pencil, Trash2 } from "lucide-react";

export function StudentTable({ students, onEdit, onDelete, deleting }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Class</th>
            <th>Stream</th>
            <th>Areas of interest</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s._id}>
              <td className="student-cell">
                <span className="initial">
                  {s.name.charAt(0).toUpperCase()}
                </span>
                <strong>{s.name}</strong>
              </td>
              <td>
                <span className="class-tag">{s.classLevel}</span>
              </td>
              <td>{s.stream}</td>
              <td className="interest-cell">{s.interests}</td>
              <td className="actions">
                <button
                  aria-label={`Edit ${s.name}`}
                  title="Edit"
                  onClick={() => onEdit(s)}
                >
                  <Pencil size={17} strokeWidth={1.5} />
                </button>
                <button
                  aria-label={`Delete ${s.name}`}
                  title="Delete"
                  disabled={deleting === s._id}
                  onClick={() => onDelete(s)}
                >
                  <Trash2 size={17} strokeWidth={1.5} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

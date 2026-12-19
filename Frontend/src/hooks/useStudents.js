import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "/api";

async function request(path, options) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (response.status === 204) return null;
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("The student API returned an unexpected response. Restart the frontend dev server.");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export function useStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const records = await request("/students");
      if (!Array.isArray(records)) throw new Error("The student API did not return a student list");
      setStudents(records);
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);

  async function save(form, id) {
    const saved = await request(id ? `/students/${id}` : "/students", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(form),
    });
    setStudents((current) =>
      id
        ? current.map((student) => (student._id === id ? saved : student))
        : [saved, ...current],
    );
    setError("");
    return saved;
  }
  async function remove(id) {
    await request(`/students/${id}`, { method: "DELETE" });
    setStudents((current) => current.filter((student) => student._id !== id));
    setError("");
  }
  return { students, loading, error, setError, refresh, save, remove };
}

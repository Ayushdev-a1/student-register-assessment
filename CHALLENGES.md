# Challenges and decisions

- **Keeping data valid:** The form checks required text before submission, and the API validates allowed class and stream values, lengths, field types, and MongoDB IDs. API errors are shown in the interface.
- **Making records usable on a phone:** The desktop table turns into stacked record rows at a narrow width. Search and filters stay above the records, and edit/delete controls remain visible.
- **Keeping the code explainable:** The student API operations live in one React hook; the form and table are separate components. The backend is a small Express file with routes kept close to their validation for easy review.
- **Local verification:** Existing services occupied the default ports, so verification used API port 5001 and Vite port 5174. The documented defaults remain 5000 and 5173 for a fresh setup.

The visual direction is based on a paper register: warm neutral surfaces, ink-like type, a restrained green action color, and a slim class marker. The Unslop skill by Damir Sokolovsky guided the final design review (CC BY 4.0).

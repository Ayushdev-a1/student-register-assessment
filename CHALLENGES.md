# Challenges and decisions

- **Keeping data valid:** The form checks required text before submission, and the API validates allowed class and stream values, lengths, field types, and MongoDB IDs. API errors are shown in the interface.
- **Making records usable on a phone:** The desktop table turns into stacked record rows at a narrow width. Search and filters stay above the records, and edit/delete controls remain visible.
- **Keeping the code explainable:** The student API operations live in one React hook; the form and table are separate components. The backend separates the Mongoose model, routes, and server setup.
- **Local verification:** macOS Control Center occupied port 5000. The API now defaults to 5001, and Vite proxies `/api` to it so local requests do not depend on CORS or the frontend's selected port.

The visual direction is based on a paper register: warm neutral surfaces, ink-like type, a restrained green action color, and a slim class marker. The Unslop skill by Damir Sokolovsky guided the final design review (CC BY 4.0).

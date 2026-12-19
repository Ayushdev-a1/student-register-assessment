import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  classLevel: { type: String, required: true, enum: ['XI', 'XII'] },
  stream: { type: String, required: true, enum: ['Science PCM', 'Science PCB', 'Commerce', 'Arts/Humanities'] },
  interests: { type: String, required: true, trim: true, minlength: 2, maxlength: 500 },
}, { timestamps: true });
const Student = mongoose.model('Student', studentSchema);

const fields = ['name', 'classLevel', 'stream', 'interests'];
function payload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  if (Object.keys(body).some(key => !fields.includes(key))) return null;
  if (fields.some(key => typeof body[key] !== 'string')) return null;
  return Object.fromEntries(fields.map(key => [key, body[key].trim()]));
}
function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID' });
  next();
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/students', async (_req, res, next) => {
  try { res.json(await Student.find().sort({ createdAt: -1, _id: -1 })); } catch (error) { next(error); }
});
app.get('/api/students/:id', validId, async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) { next(error); }
});
app.post('/api/students', async (req, res, next) => {
  const data = payload(req.body);
  if (!data) return res.status(400).json({ message: 'Provide name, class, stream, and interests as text only' });
  try { res.status(201).json(await Student.create(data)); } catch (error) { next(error); }
});
app.put('/api/students/:id', validId, async (req, res, next) => {
  const data = payload(req.body);
  if (!data) return res.status(400).json({ message: 'Provide name, class, stream, and interests as text only' });
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true, overwrite: true });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) { next(error); }
});
app.delete('/api/students/:id', validId, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.status(204).send();
  } catch (error) { next(error); }
});
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error, _req, res, _next) => {
  if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors).map(item => item.message).join('; ') });
  if (error instanceof SyntaxError && error.status === 400) return res.status(400).json({ message: 'Invalid JSON' });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
});

const uri = process.env.MONGODB_URI;
if (!uri) { console.error('MONGODB_URI is required. See .env.example'); process.exit(1); }
mongoose.connect(uri).then(() => {
  app.listen(Number(process.env.PORT) || 5000, () => console.log(`API listening on ${process.env.PORT || 5000}`));
}).catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });

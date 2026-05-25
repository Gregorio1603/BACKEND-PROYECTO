const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Conectado a MongoDB'))
  .catch(err => console.error(err));

const TaskSchema = new mongoose.Schema({ text: String, deadline: String });
const GoalSchema = new mongoose.Schema({ text: String, deadline: String });

const Task = mongoose.model('Task', TaskSchema);
const Goal = mongoose.model('Goal', GoalSchema);

const authorize = (req, res, next) => {
  const apiKey = req.headers['authorization'];
  if (apiKey && apiKey === process.env.API_KEY) {
    next();
  } else {
    res.status(401).json({ error: 'No autorizado' });
  }
};

app.get('/getTasks', authorize, async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

app.get('/getGoals', authorize, async (req, res) => {
  const goals = await Goal.find();
  res.json(goals);
});

app.post('/addTask', authorize, async (req, res) => {
  const newTask = new Task(req.body);
  await newTask.save();
  res.status(201).json(newTask);
});

app.post('/addGoal', authorize, async (req, res) => {
  const newGoal = new Goal(req.body);
  await newGoal.save();
  res.status(201).json(newGoal);
});

app.delete('/removeTask/:id', authorize, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: 'Tarea eliminada' });
});

app.delete('/removeGoal/:id', authorize, async (req, res) => {
  await Goal.findByIdAndDelete(req.params.id);
  res.json({ message: 'Meta eliminada' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
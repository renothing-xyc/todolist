const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Helper function to read from db.json
const readTodos = () => {
    if (!fs.existsSync(DB_FILE)) {
        return [];
    }
    const data = fs.readFileSync(DB_FILE);
    return JSON.parse(data);
};

// Helper function to write to db.json
const writeTodos = (todos) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(todos, null, 2));
};

// API Routes
// GET /api/todos - Get all todos
app.get('/api/todos', (req, res) => {
    const todos = readTodos();
    res.json(todos);
});

// POST /api/todos - Add a new todo
app.post('/api/todos', (req, res) => {
    const todos = readTodos();
    const newTodo = {
        id: Date.now(),
        text: req.body.text,
        completed: false,
    };
    todos.push(newTodo);
    writeTodos(todos);
    res.status(201).json(newTodo);
});

// PUT /api/todos/:id - Update a todo
app.put('/api/todos/:id', (req, res) => {
    const todos = readTodos();
    const todoId = parseInt(req.params.id);
    const todo = todos.find(t => t.id === todoId);

    if (!todo) {
        return res.status(404).json({ message: 'Todo not found' });
    }

    todo.completed = req.body.completed;
    todo.text = req.body.text || todo.text; // Allow updating text as well
    writeTodos(todos);
    res.json(todo);
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', (req, res) => {
    let todos = readTodos();
    const todoId = parseInt(req.params.id);
    const initialLength = todos.length;
    todos = todos.filter(t => t.id !== todoId);

    if (todos.length === initialLength) {
        return res.status(404).json({ message: 'Todo not found' });
    }

    writeTodos(todos);
    res.status(204).send();
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

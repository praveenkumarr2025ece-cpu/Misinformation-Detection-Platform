
const Todo = require('../models/Todo');

// 1. Get all Todos
exports.getTodo = async (req, res) => {
    try {
        const data = await Todo.find();

        res.status(200).json(data);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// 2. Get Todo by ID
exports.getTodoByI = async (req, res) => {
    try {
        const data = await Todo.findById(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Todo not found" });
        }

        res.status(200).json(data);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// 3. Create Todo
exports.createTodo = async (req, res) => {
    try {
        const data = await Todo.create({
            task: req.body.task
        });

        res.status(201).json(data);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};


// 4. Edit Todo
exports.editTodo = async (req, res) => {
    try {
        const data = await Todo.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!data) {
            return res.status(404).json({ message: "Todo not found" });
        }

        res.status(200).json(data);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};


// 5. Delete Todo
exports.deleteTodo = async (req, res) => {
    try {
        const data = await Todo.findByIdAndDelete(req.params.id);

        if (!data) {
            return res.status(404).json({ message: "Todo not found" });
        }

        res.status(200).json({ message: "Todo deleted successfully" });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

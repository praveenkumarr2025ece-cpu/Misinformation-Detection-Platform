
const Todo = require('../models/Todo');

// GET all todos
exports.getTodo = async (req, res, next) => {
    try {
        const data = await Todo.find();

        res.status(200).json({
            success: true,
            data: data
        });

    } catch (err) {
        next(err);
    }
};

// GET todo by ID
exports.getTodoByI = async (req, res, next) => {
    try {
        const data = await Todo.findById(req.params.id);

        if (!data) {
            const error = new Error("Todo not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            data: data
        });

    } catch (err) {
        next(err);
    }
};

// CREATE todo
exports.createTodo = async (req, res, next) => {
    try {
        if (!req.body || !req.body.task || !req.body.task.trim()) {
            const error = new Error("Task is required");
            error.statusCode = 400;
            return next(error);
        }

        const data = await Todo.create({
            task: req.body.task
        });

        res.status(201).json({
            success: true,
            data: data
        });

    } catch (err) {
        next(err);
    }
};

// UPDATE todo
exports.editTodo = async (req, res, next) => {
    try {
        const data = await Todo.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!data) {
            const error = new Error("Todo not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            data: data
        });

    } catch (err) {
        next(err);
    }
};

// DELETE todo
exports.deleteTodo = async (req, res, next) => {
    try {
        const data = await Todo.findByIdAndDelete(req.params.id);

        if (!data) {
            const error = new Error("Todo not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            message: "Todo deleted successfully"
        });

    } catch (err) {
        next(err);
    }
};

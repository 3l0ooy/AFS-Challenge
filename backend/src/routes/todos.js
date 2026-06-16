const express = require('express');
const { getTodos, getTodo, createTodo, updateTodo, deleteTodo, toggleTodo } =
  require('../controllers/todoController');
const { authenticate } = require('../middleware/auth');
const { validate, createTodoSchema, updateTodoSchema } = require('../middleware/validate');

const router = express.Router();

// All todo routes require authentication
router.use(authenticate);

router.get('/',           getTodos);
router.get('/:id',        getTodo);
router.post('/',          validate(createTodoSchema), createTodo);
router.patch('/:id',      validate(updateTodoSchema), updateTodo);
router.patch('/:id/toggle', toggleTodo);
router.delete('/:id',     deleteTodo);

module.exports = router;

const db = require('../config/database');

// ── GET /api/todos ────────────────────────────────────────────
const getTodos = async (req, res, next) => {
  try {
    const { completed, priority, sort = 'created_at', order = 'desc' } = req.query;

    const allowed_sorts  = ['created_at', 'updated_at', 'due_date', 'priority', 'title'];
    const allowed_orders = ['asc', 'desc'];
    const safeSort  = allowed_sorts.includes(sort)   ? sort  : 'created_at';
    const safeOrder = allowed_orders.includes(order) ? order : 'desc';

    let conditions = ['user_id = $1'];
    let params     = [req.user.id];
    let idx        = 2;

    if (completed !== undefined) {
      conditions.push(`completed = $${idx++}`);
      params.push(completed === 'true');
    }
    if (priority) {
      conditions.push(`priority = $${idx++}`);
      params.push(priority);
    }

    const sql = `
      SELECT id, title, description, completed, priority, due_date, created_at, updated_at
      FROM todos
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${safeSort} ${safeOrder}
    `;

    const result = await db.query(sql, params);
    res.json({ success: true, todos: result.rows, count: result.rows.length });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/todos/:id ────────────────────────────────────────
const getTodo = async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM todos WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, todo: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/todos ───────────────────────────────────────────
const createTodo = async (req, res, next) => {
  try {
    const { title, description, priority, due_date } = req.body;
    const result = await db.query(
      `INSERT INTO todos (user_id, title, description, priority, due_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, title, description || null, priority, due_date || null]
    );
    res.status(201).json({ success: true, todo: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/todos/:id ──────────────────────────────────────
const updateTodo = async (req, res, next) => {
  try {
    // Verify ownership
    const existing = await db.query(
      'SELECT id FROM todos WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!existing.rows[0]) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }

    const fields = [];
    const values = [];
    let   idx    = 1;

    const allowed = ['title', 'description', 'completed', 'priority', 'due_date'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = $${idx++}`);
        values.push(req.body[key]);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(req.params.id);
    const result = await db.query(
      `UPDATE todos SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    res.json({ success: true, todo: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/todos/:id ─────────────────────────────────────
const deleteTodo = async (req, res, next) => {
  try {
    const result = await db.query(
      'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, message: 'Todo deleted' });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/todos/:id/toggle ───────────────────────────────
const toggleTodo = async (req, res, next) => {
  try {
    const result = await db.query(
      `UPDATE todos
       SET completed = NOT completed
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, todo: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTodos, getTodo, createTodo, updateTodo, deleteTodo, toggleTodo };

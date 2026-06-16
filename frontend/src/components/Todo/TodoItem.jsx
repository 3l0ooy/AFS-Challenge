import { useState } from 'react';
import { Trash2, Edit2, Check, Calendar, Flag, X, Save } from 'lucide-react';
import { todosAPI } from '../../services/api';
import toast from 'react-hot-toast';

const PRIORITY_BADGE = {
  low:    'badge-low',
  medium: 'badge-medium',
  high:   'badge-high',
};

const TodoItem = ({ todo, onUpdate, onDelete }) => {
  const [editing,  setEditing]  = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [editForm, setEditForm] = useState({
    title:       todo.title,
    description: todo.description || '',
    priority:    todo.priority,
    due_date:    todo.due_date ? todo.due_date.split('T')[0] : '',
  });

  const handleToggle = async () => {
    setToggling(true);
    try {
      const { data } = await todosAPI.toggle(todo.id);
      onUpdate(data.todo);
    } catch {
      toast.error('Failed to update task');
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await todosAPI.delete(todo.id);
      onDelete(todo.id);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        title:       editForm.title.trim(),
        description: editForm.description.trim() || null,
        priority:    editForm.priority,
        due_date:    editForm.due_date || null,
      };
      const { data } = await todosAPI.update(todo.id, payload);
      onUpdate(data.todo);
      setEditing(false);
      toast.success('Task updated');
    } catch {
      toast.error('Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const isOverdue = todo.due_date && !todo.completed &&
    new Date(todo.due_date) < new Date(new Date().toDateString());

  return (
    <div className={`card p-4 transition-all duration-200 hover:border-white/20 animate-slide-up
      ${todo.completed ? 'opacity-60' : ''}
      ${deleting ? 'opacity-0 scale-95' : ''}`}
    >
      {editing ? (
        /* ── Edit mode ── */
        <div className="space-y-3">
          <input
            autoFocus
            type="text"
            value={editForm.title}
            onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
            className="input text-base font-medium"
          />
          <textarea
            value={editForm.description}
            onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
            className="input resize-none h-16 text-sm"
            placeholder="Description..."
          />
          <div className="flex gap-3 flex-wrap">
            <select
              value={editForm.priority}
              onChange={e => setEditForm(f => ({ ...f, priority: e.target.value }))}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="low"    className="bg-slate-900">Low</option>
              <option value="medium" className="bg-slate-900">Medium</option>
              <option value="high"   className="bg-slate-900">High</option>
            </select>
            <input
              type="date"
              value={editForm.due_date}
              onChange={e => setEditForm(f => ({ ...f, due_date: e.target.value }))}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-violet-500 [color-scheme:dark]"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving || !editForm.title.trim()} className="btn-primary flex items-center gap-1.5 text-sm py-2">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={14} />}
              Save
            </button>
            <button onClick={() => setEditing(false)} className="btn-ghost flex items-center gap-1.5 text-sm py-2">
              <X size={14} /> Cancel
            </button>
          </div>
        </div>
      ) : (
        /* ── View mode ── */
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            disabled={toggling}
            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200
              ${todo.completed
                ? 'bg-violet-600 border-violet-600'
                : 'border-slate-500 hover:border-violet-400'}`}
          >
            {(todo.completed || toggling) && (
              <Check size={11} className="text-white" strokeWidth={3} />
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className={`font-medium leading-snug ${todo.completed ? 'line-through text-slate-500' : 'text-white'}`}>
              {todo.title}
            </p>
            {todo.description && (
              <p className="text-slate-400 text-sm mt-1 line-clamp-2">{todo.description}</p>
            )}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {/* Priority badge */}
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_BADGE[todo.priority]}`}>
                <Flag size={10} className="inline mr-1" />
                {todo.priority}
              </span>
              {/* Due date */}
              {todo.due_date && (
                <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-rose-400' : 'text-slate-500'}`}>
                  <Calendar size={11} />
                  {new Date(todo.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  {isOverdue && ' · Overdue'}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={() => setEditing(true)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/10 transition-all"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodoItem;

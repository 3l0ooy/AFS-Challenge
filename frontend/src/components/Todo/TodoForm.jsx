import { useState } from 'react';
import { Plus, X, Calendar, Flag } from 'lucide-react';
import { todosAPI } from '../../services/api';
import toast from 'react-hot-toast';

const PRIORITIES = [
  { value: 'low',    label: 'Low',    color: 'text-emerald-400' },
  { value: 'medium', label: 'Medium', color: 'text-amber-400'   },
  { value: 'high',   label: 'High',   color: 'text-rose-400'    },
];

const TodoForm = ({ onCreated }) => {
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', priority: 'medium', due_date: '',
  });

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      const payload = {
        title:       form.title.trim(),
        description: form.description.trim() || undefined,
        priority:    form.priority,
        due_date:    form.due_date || undefined,
      };
      const { data } = await todosAPI.create(payload);
      toast.success('Task created!');
      onCreated(data.todo);
      setForm({ title: '', description: '', priority: 'medium', due_date: '' });
      setOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 px-5 py-4 card border-dashed border-white/20
                   hover:border-violet-500/50 hover:bg-violet-500/5 transition-all duration-200
                   text-slate-400 hover:text-violet-400 group"
      >
        <div className="w-8 h-8 rounded-full border-2 border-dashed border-current flex items-center justify-center group-hover:border-violet-400 transition-colors">
          <Plus size={16} />
        </div>
        <span className="font-medium">Add a new task</span>
      </button>
    );
  }

  return (
    <div className="card p-5 animate-slide-up border-violet-500/30 shadow-lg shadow-violet-900/20">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          autoFocus
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          className="input text-lg font-medium"
          placeholder="Task title..."
          required
        />

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="input resize-none h-20 text-sm"
          placeholder="Description (optional)"
        />

        <div className="flex gap-3 flex-wrap">
          {/* Priority */}
          <div className="flex items-center gap-2">
            <Flag size={14} className="text-slate-400" />
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-violet-500 cursor-pointer"
            >
              {PRIORITIES.map(p => (
                <option key={p.value} value={p.value} className="bg-slate-900">{p.label}</option>
              ))}
            </select>
          </div>

          {/* Due date */}
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-slate-400" />
            <input
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-violet-500 [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          <button type="submit" disabled={loading || !form.title.trim()} className="btn-primary flex items-center gap-2 text-sm">
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus size={16} />}
            Add Task
          </button>
          <button type="button" onClick={() => setOpen(false)} className="btn-ghost flex items-center gap-2 text-sm">
            <X size={16} /> Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default TodoForm;

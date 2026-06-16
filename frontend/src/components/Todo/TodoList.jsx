import { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Circle, SortAsc, Filter, LayoutList } from 'lucide-react';
import { todosAPI } from '../../services/api';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const FILTERS = [
  { label: 'All',       value: '' },
  { label: 'Active',    value: 'false' },
  { label: 'Completed', value: 'true' },
];

const TodoList = () => {
  const { user }    = useAuth();
  const [todos,     setTodos]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('');
  const [priority,  setPriority]  = useState('');
  const [sort,      setSort]      = useState('created_at');

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, order: 'desc' };
      if (filter   !== '') params.completed = filter;
      if (priority !== '') params.priority  = priority;
      const { data } = await todosAPI.getAll(params);
      setTodos(data.todos);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filter, priority, sort]);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const handleCreated = (todo) => setTodos(prev => [todo, ...prev]);
  const handleUpdate  = (updated) => setTodos(prev => prev.map(t => t.id === updated.id ? updated : t));
  const handleDelete  = (id) => setTodos(prev => prev.filter(t => t.id !== id));

  const stats = {
    total:     todos.length,
    completed: todos.filter(t => t.completed).length,
    active:    todos.filter(t => !t.completed).length,
  };

  const progress = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Welcome + Stats */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
          <span className="text-violet-400">{user?.name?.split(' ')[0]}</span> 👋
        </h2>
        <p className="text-slate-400 mt-1">
          {stats.active === 0 && stats.total > 0
            ? 'All tasks completed! Great work.'
            : `You have ${stats.active} task${stats.active !== 1 ? 's' : ''} remaining`}
        </p>

        {/* Progress bar */}
        {stats.total > 0 && (
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>{stats.completed} of {stats.total} completed</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        {/* Status filter */}
        <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/10">
          {FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                ${filter === f.value
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Priority filter */}
        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-violet-500"
        >
          <option value="" className="bg-slate-900">All priorities</option>
          <option value="high"   className="bg-slate-900">🔴 High</option>
          <option value="medium" className="bg-slate-900">🟡 Medium</option>
          <option value="low"    className="bg-slate-900">🟢 Low</option>
        </select>

        {/* Sort */}
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-sm text-slate-300 focus:outline-none focus:border-violet-500"
        >
          <option value="created_at" className="bg-slate-900">Newest first</option>
          <option value="due_date"   className="bg-slate-900">Due date</option>
          <option value="priority"   className="bg-slate-900">Priority</option>
          <option value="title"      className="bg-slate-900">Title A-Z</option>
        </select>
      </div>

      {/* Add task form */}
      <div className="mb-4">
        <TodoForm onCreated={handleCreated} />
      </div>

      {/* Todos */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                  <div className="h-3 bg-white/5  rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : todos.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <LayoutList size={28} className="text-slate-500" />
          </div>
          <p className="text-slate-400 font-medium">No tasks found</p>
          <p className="text-slate-500 text-sm mt-1">
            {filter === 'true' ? 'No completed tasks yet' : 'Create your first task above'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {todos.map(todo => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TodoList;

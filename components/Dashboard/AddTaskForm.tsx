import React, { useState } from 'react';
import { SystemButton } from '../UI/SystemButton';
import { Plus } from 'lucide-react';

interface AddTaskFormProps {
  onAdd: (title: string) => void;
  disabled?: boolean;
}

export const AddTaskForm: React.FC<AddTaskFormProps> = ({ onAdd, disabled }) => {
  const [task, setTask] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (task.trim()) {
      onAdd(task);
      setTask('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="relative flex-grow group">
        <input
          type="text"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={disabled}
          placeholder="ENTER NEW OBJECTIVE..."
          className="w-full bg-system-blue/5 border border-system-blue/30 rounded p-3 text-white placeholder-gray-500 font-mono focus:outline-none focus:border-system-blue focus:shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all disabled:opacity-50"
          aria-label="New Task Title"
        />
        {/* Animated corner bracket */}
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-system-blue/50 group-hover:w-full group-hover:h-full transition-all duration-500 pointer-events-none" />
      </div>
      <SystemButton 
        variant="primary" 
        className="!py-2 !px-4 flex items-center justify-center min-w-[3rem]"
        disabled={!task.trim() || disabled}
        aria-label="Add Task"
      >
        <Plus size={24} />
      </SystemButton>
    </form>
  );
};
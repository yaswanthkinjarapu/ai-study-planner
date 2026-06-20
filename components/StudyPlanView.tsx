
import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { StudyPlan, StudyDay, StudyTask } from '../types';
import { ChevronDownIcon, PlusIcon, SearchIcon, BrainIcon, BellIcon, CheckIcon, TrashIcon, PencilIcon, CalendarIcon, CloseIcon } from './icons';

interface DayAccordionProps {
    day: StudyDay;
    dayIndex: number;
    onTaskToggle: (dayIndex: number, taskId: string) => void;
    onSetReminder: (dayIndex: number, taskId: string, reminder: string | null) => void;
    onTaskDelete: (dayIndex: number, taskId: string) => void;
    onTaskDetailUpdate: (dayIndex: number, taskId: string, detail: string) => void;
    onTaskDueDateUpdate: (dayIndex: number, taskId: string, dueDate: string) => void;
    onAddTask: (dayIndex: number, taskName: string) => void;
}


const DayAccordion: React.FC<DayAccordionProps> = ({ 
    day, 
    dayIndex, 
    onTaskToggle, 
    onSetReminder, 
    onTaskDelete, 
    onTaskDetailUpdate, 
    onTaskDueDateUpdate,
    onAddTask
}) => {
    const [isOpen, setIsOpen] = useState(day.day === 1);
    const [openReminderMenu, setOpenReminderMenu] = useState<string | null>(null);
    const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTaskName, setNewTaskName] = useState('');
    const menuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (openReminderMenu && menuRefs.current[openReminderMenu] && !menuRefs.current[openReminderMenu]?.contains(event.target as Node)) {
                setOpenReminderMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [openReminderMenu]);
    
    const completedTasks = day.tasks.filter(t => t.completed).length;
    const totalTasks = day.tasks.length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const isDayComplete = totalTasks > 0 && completedTasks === totalTasks;
    
    const reminderOptions = [
        { id: 'on-day', label: 'On the day' },
        { id: '1-hour-before', label: '1 hour before' },
        { id: '1-day-before', label: '1 day before' },
    ];

    const handleSetReminder = (taskId: string, reminder: string | null) => {
        onSetReminder(dayIndex, taskId, reminder);
        setOpenReminderMenu(null);
    };

    const toggleDetail = (taskId: string) => {
        setExpandedTasks(prev => ({
            ...prev,
            [taskId]: !prev[taskId]
        }));
    };

    const handleAddNewTask = () => {
        if (newTaskName.trim()) {
            onAddTask(dayIndex, newTaskName.trim());
            setNewTaskName('');
            setIsAddingTask(false);
        }
    };

    return (
        <div className={`glass rounded-lg shadow-md overflow-hidden mb-3 transition-all duration-300 border border-transparent hover:border-white/10 ${isDayComplete ? 'border-success/30 shadow-success/10' : ''}`}>
            <button onClick={() => setIsOpen(!isOpen)} className="w-full p-4 flex justify-between items-center text-left hover:bg-white/5 transition-colors">
                <div>
                    <h4 className="font-bold text-lg text-base-content flex items-center gap-2">
                        Day {day.day}: {day.title}
                        {isDayComplete && <CheckIcon className="w-5 h-5 text-success" />}
                    </h4>
                    <p className="text-sm text-base-content/70">{completedTasks} / {totalTasks} tasks completed</p>
                </div>
                <div className="flex items-center">
                     <div className="w-24 bg-base-100 rounded-full h-2.5 mr-4 overflow-hidden">
                        <div className={`h-2.5 rounded-full transition-all duration-500 ${isDayComplete ? 'bg-success' : 'bg-primary'}`} style={{ width: `${progress}%` }}></div>
                    </div>
                    <ChevronDownIcon className={`w-6 h-6 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} />
                </div>
            </button>
            {isOpen && (
                <div className="p-4 border-t border-white/10">
                    <ul className="space-y-2 mb-4">
                        {day.tasks.map(task => (
                            <li key={task.id} className={`flex flex-col p-2 -m-2 rounded-lg group transition-all duration-500 ${task.completed ? 'bg-success/5 hover:bg-success/10' : 'hover:bg-base-100/50'}`}>
                                <div className="flex items-center justify-between w-full">
                                    <label className="flex items-center cursor-pointer flex-grow min-w-0 mr-2">
                                        <input
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={() => onTaskToggle(dayIndex, task.id)}
                                            className={`h-5 w-5 rounded border-gray-400 bg-base-300 focus:ring-primary shrink-0 transition-all duration-300 ease-out cursor-pointer ${task.completed ? 'text-success focus:ring-success scale-110' : 'text-primary group-hover:scale-110'}`}
                                        />
                                        <span className={`ml-3 transition-all duration-500 ease-in-out truncate ${task.completed ? 'line-through text-base-content/40 italic translate-x-1 decoration-2 decoration-success/30' : 'text-base-content'}`}>
                                            {task.task}
                                        </span>
                                        {task.dueDate && (
                                            <span className={`ml-2 text-xs font-medium whitespace-nowrap flex items-center gap-1 transition-opacity duration-300 ${task.completed ? 'opacity-50' : 'text-warning/80 opacity-100'}`}>
                                                <CalendarIcon className="w-3 h-3" />
                                                {new Date(task.dueDate + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                            </span>
                                        )}
                                    </label>
                                    <div className="flex items-center gap-1 shrink-0">
                                        
                                        <div className="relative shrink-0 group/date">
                                            <button
                                                className={`p-1 rounded-full ${task.dueDate ? 'text-warning opacity-100' : 'text-base-content/50 opacity-0 md:group-hover:opacity-100'} hover:bg-base-100 focus:opacity-100 transition-all`}
                                                title={task.dueDate ? `Due: ${task.dueDate}` : "Set Due Date"}
                                                aria-label="Set due date"
                                            >
                                                <CalendarIcon className="w-5 h-5" />
                                            </button>
                                            <input
                                                type="date"
                                                value={task.dueDate || ''}
                                                onChange={(e) => onTaskDueDateUpdate(dayIndex, task.id, e.target.value)}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>

                                        <div className="relative shrink-0" ref={(el) => { menuRefs.current[task.id] = el; }}>
                                             <button
                                                onClick={() => setOpenReminderMenu(openReminderMenu === task.id ? null : task.id)}
                                                className={`p-1 rounded-full ${task.reminder ? 'text-primary' : 'text-base-content/50'} hover:bg-base-100 ${task.reminder ? 'opacity-100' : 'opacity-0 md:group-hover:opacity-100'} focus:opacity-100 transition-opacity`}
                                                aria-label="Set reminder"
                                                title="Reminder"
                                            >
                                                <BellIcon className="w-5 h-5" />
                                            </button>
                                            {openReminderMenu === task.id && (
                                                <div className="absolute right-0 mt-2 w-48 bg-base-200 rounded-md shadow-lg z-10 ring-1 ring-black ring-opacity-5 focus:outline-none py-1 animate-fade-in">
                                                    {reminderOptions.map(option => (
                                                        <button
                                                            key={option.id}
                                                            onClick={() => handleSetReminder(task.id, option.id)}
                                                            className="w-full text-left px-4 py-2 text-sm text-base-content hover:bg-base-300 flex justify-between items-center transition-colors"
                                                        >
                                                            <span>{option.label}</span>
                                                            {task.reminder === option.id && <CheckIcon className="w-4 h-4 text-primary" />}
                                                        </button>
                                                    ))}
                                                    <div className="border-t border-base-300 my-1"></div>
                                                    <button
                                                        onClick={() => handleSetReminder(task.id, null)}
                                                        className="w-full text-left px-4 py-2 text-sm text-error/80 hover:bg-base-300 transition-colors"
                                                    >
                                                        Clear reminder
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => toggleDetail(task.id)}
                                            className={`p-1 rounded-full ${task.detail ? 'text-info opacity-100' : 'text-base-content/50 opacity-0 md:group-hover:opacity-100'} hover:bg-base-100 focus:opacity-100 transition-all`}
                                            aria-label="Edit details"
                                            title="Add/Edit Details"
                                        >
                                            <PencilIcon className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onTaskDelete(dayIndex, task.id)}
                                            className="p-1 rounded-full text-base-content/50 hover:bg-error/10 hover:text-error opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-all"
                                            aria-label="Delete task"
                                            title="Delete task"
                                        >
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                                {expandedTasks[task.id] && (
                                    <div className="mt-2 pl-8 pr-2 w-full animate-fade-in">
                                        <textarea
                                            value={task.detail || ''}
                                            onChange={(e) => onTaskDetailUpdate(dayIndex, task.id, e.target.value)}
                                            placeholder="Add notes, resources, or details..."
                                            className="w-full bg-base-200/50 border-transparent rounded-lg p-2 text-sm focus:ring-1 focus:ring-primary focus:border-transparent transition resize-y min-h-[60px]"
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>

                    {/* Add Task Area */}
                    <div className="mt-2">
                        {isAddingTask ? (
                            <div className="flex items-center gap-2 animate-fade-in bg-base-100/30 p-2 rounded-lg border border-white/5">
                                <input
                                    type="text"
                                    autoFocus
                                    value={newTaskName}
                                    onChange={(e) => setNewTaskName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddNewTask()}
                                    placeholder="Enter new task..."
                                    className="flex-grow bg-transparent border-none focus:ring-0 text-sm py-1"
                                />
                                <div className="flex items-center gap-1">
                                    <button 
                                        onClick={handleAddNewTask}
                                        className="p-1 text-success hover:bg-success/20 rounded-full transition-colors"
                                        title="Save task"
                                    >
                                        <CheckIcon className="w-5 h-5" />
                                    </button>
                                    <button 
                                        onClick={() => { setIsAddingTask(false); setNewTaskName(''); }}
                                        className="p-1 text-error hover:bg-error/20 rounded-full transition-colors"
                                        title="Cancel"
                                    >
                                        <CloseIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={() => setIsAddingTask(true)}
                                className="flex items-center gap-2 text-sm text-base-content/50 hover:text-primary transition-colors p-1"
                            >
                                <PlusIcon className="w-4 h-4" />
                                Add custom task
                            </button>
                        )}
                    </div>

                    {isDayComplete && (
                        <div className="mt-6 p-6 bg-gradient-to-br from-success/10 via-base-100/50 to-success/5 border border-success/20 rounded-2xl flex flex-col items-center text-center gap-2 animate-slide-in-up relative overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-success/10 rounded-full blur-3xl group-hover:bg-success/20 transition-colors"></div>
                            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors"></div>

                            <div className="p-3 bg-gradient-to-br from-success to-emerald-400 text-white rounded-full shadow-lg shadow-success/30 mb-2 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                                <CheckIcon className="w-8 h-8" />
                            </div>
                            
                            <h4 className="font-bold text-2xl text-base-content">Day {day.day} Crushed! 🎉</h4>
                            
                            <div className="glass px-4 py-2 rounded-lg mt-1 border border-white/5">
                                <p className="text-base-content/90 font-medium">
                                    Daily Summary
                                </p>
                                <p className="text-sm text-base-content/70">
                                    You mastered <span className="font-bold text-success">{totalTasks} tasks</span> covering <span className="italic">"{day.title}"</span>.
                                </p>
                            </div>
                             
                             <p className="text-xs text-base-content/50 mt-2 uppercase tracking-widest font-semibold">
                                Keep the momentum going!
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


interface StudyPlanViewProps {
  plans: StudyPlan[];
  updatePlan: (plan: StudyPlan) => void;
  deletePlan: (planId: string) => void;
  onNavigate: () => void;
  onStartQuiz: (topic: string) => void;
}

const StudyPlanView: React.FC<StudyPlanViewProps> = ({ plans, updatePlan, deletePlan, onNavigate, onStartQuiz }) => {
  const [activePlanId, setActivePlanId] = useState<string | null>(plans.length > 0 ? plans[0].id : null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const filteredPlans = useMemo(() => {
      return plans.filter(plan => 
          plan.planName.toLowerCase().includes(searchQuery.toLowerCase()) || 
          plan.subject.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [plans, searchQuery]);

  useEffect(() => {
    if (plans.length > 0 && !activePlanId) {
        setActivePlanId(plans[0].id);
    }
    // If active plan is filtered out, set a new active plan
    if (activePlanId && !filteredPlans.some(p => p.id === activePlanId)) {
        setActivePlanId(filteredPlans.length > 0 ? filteredPlans[0].id : null);
    }
  }, [plans, activePlanId, filteredPlans]);

  const activePlan = useMemo(() => filteredPlans.find(p => p.id === activePlanId), [filteredPlans, activePlanId]);

  const handleTaskToggle = (dayIndex: number, taskId: string) => {
    if (!activePlan) return;
    
    const updatedDays = activePlan.days.map((day, index) => {
        if (index === dayIndex) {
            return {
                ...day,
                tasks: day.tasks.map(task => 
                    task.id === taskId ? { ...task, completed: !task.completed } : task
                ),
            };
        }
        return day;
    });

    const updatedPlan = { ...activePlan, days: updatedDays };
    updatePlan(updatedPlan);
  };
  
  const handleSetTaskReminder = (dayIndex: number, taskId: string, reminder: string | null) => {
    if (!activePlan) return;

    const updatedDays = activePlan.days.map((day, index) => {
        if (index === dayIndex) {
            return {
                ...day,
                tasks: day.tasks.map(task =>
                    task.id === taskId ? { ...task, reminder } : task
                ),
            };
        }
        return day;
    });

    const updatedPlan = { ...activePlan, days: updatedDays };
    updatePlan(updatedPlan);
};

  const handleTaskDelete = (dayIndex: number, taskId: string) => {
    if (!activePlan) return;

    const updatedDays = activePlan.days.map((day, index) => {
        if (index === dayIndex) {
            return {
                ...day,
                tasks: day.tasks.filter(task => task.id !== taskId)
            };
        }
        return day;
    });

    const updatedPlan = { ...activePlan, days: updatedDays };
    updatePlan(updatedPlan);
  };

  const handleTaskDetailUpdate = (dayIndex: number, taskId: string, detail: string) => {
    if (!activePlan) return;

    const updatedDays = activePlan.days.map((day, index) => {
        if (index === dayIndex) {
            return {
                ...day,
                tasks: day.tasks.map(task => 
                    task.id === taskId ? { ...task, detail } : task
                ),
            };
        }
        return day;
    });

    const updatedPlan = { ...activePlan, days: updatedDays };
    updatePlan(updatedPlan);
  };

  const handleTaskDueDateUpdate = (dayIndex: number, taskId: string, dueDate: string) => {
    if (!activePlan) return;

    const updatedDays = activePlan.days.map((day, index) => {
        if (index === dayIndex) {
            return {
                ...day,
                tasks: day.tasks.map(task => 
                    task.id === taskId ? { ...task, dueDate: dueDate || undefined } : task
                ),
            };
        }
        return day;
    });

    const updatedPlan = { ...activePlan, days: updatedDays };
    updatePlan(updatedPlan);
  };

  const handleAddTask = (dayIndex: number, taskName: string) => {
    if (!activePlan) return;

    const newTask: StudyTask = {
        id: `task-${Math.random().toString(36).substr(2, 9)}`,
        task: taskName,
        completed: false
    };

    const updatedDays = activePlan.days.map((day, index) => {
        if (index === dayIndex) {
            return {
                ...day,
                tasks: [...day.tasks, newTask]
            };
        }
        return day;
    });

    const updatedPlan = { ...activePlan, days: updatedDays };
    updatePlan(updatedPlan);
  };

  const handleDeletePlan = () => {
      if (activePlan) {
          deletePlan(activePlan.id);
          setShowDeleteConfirm(false);
          setActivePlanId(null);
      }
  };

  if (plans.length === 0) {
      return (
          <div className="p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center h-full text-center animate-fade-in">
              <h1 className="text-3xl font-bold mb-2">No Study Plans Yet</h1>
              <p className="text-base-content/70 mb-6 max-w-sm">It looks like you're ready for a new challenge. Let's create your first personalized study plan!</p>
              <button onClick={onNavigate} className="btn btn-primary bg-primary hover:bg-primary-focus text-primary-content shadow-lg shadow-primary/30">
                  <PlusIcon className="w-5 h-5 mr-2" />
                  Create Your First Plan
              </button>
          </div>
      );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
            <div>
                <h1 className="text-3xl font-bold">Your Study Plans</h1>
                <p className="text-base-content/70">Review and manage your study schedules.</p>
            </div>
            <button onClick={onNavigate} className="btn btn-primary bg-primary hover:bg-primary-focus text-primary-content self-start md:self-center shadow-lg shadow-primary/30">
                <PlusIcon className="w-5 h-5 mr-2"/>
                New Plan
            </button>
        </div>

        <div className="mb-6">
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <SearchIcon className="w-5 h-5 text-base-content/50" />
                </span>
                <input 
                    type="text"
                    placeholder="Search by name or subject..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-base-200/50 border-transparent focus:ring-primary focus:border-primary"
                />
            </div>
        </div>

        {filteredPlans.length === 0 ? (
            <div className="text-center py-10 glass rounded-lg">
                <p>No plans match your search.</p>
            </div>
        ) : (
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <aside className="md:col-span-1">
                    <h2 className="text-lg font-bold mb-3">Select Plan</h2>
                    <ul className="space-y-2">
                        {filteredPlans.map(plan => (
                            <li key={plan.id}>
                                <button 
                                    onClick={() => setActivePlanId(plan.id)}
                                    className={`w-full text-left p-3 rounded-lg transition-all ${activePlanId === plan.id ? 'bg-primary text-primary-content shadow-lg shadow-primary/20' : 'bg-base-200/50 hover:bg-base-300/50'}`}
                                >
                                    <p className="font-semibold">{plan.planName}</p>
                                    <p className={`text-sm ${activePlanId === plan.id ? 'text-primary-content/80' : 'text-base-content/70'}`}>{plan.subject}</p>
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>
                <div className="md:col-span-3">
                    {activePlan ? (
                        <div>
                            <div className="glass p-4 rounded-lg mb-6 relative">
                                <div className="flex justify-between items-start mb-1">
                                    <h2 className="text-2xl font-bold">{activePlan.planName}</h2>
                                    <div className="relative">
                                        {showDeleteConfirm ? (
                                            <div className="flex items-center gap-2 bg-base-300 p-1 rounded-lg animate-fade-in shadow-xl">
                                                <span className="text-xs font-semibold px-2">Confirm delete?</span>
                                                <button onClick={handleDeletePlan} className="btn btn-xs bg-error hover:bg-error/80 text-white">Delete</button>
                                                <button onClick={() => setShowDeleteConfirm(false)} className="btn btn-xs bg-base-100">No</button>
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => setShowDeleteConfirm(true)}
                                                className="p-2 text-base-content/30 hover:text-error transition-colors"
                                                title="Delete this plan"
                                            >
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <p className="text-base-content/70 mb-4">{activePlan.subject} - {activePlan.duration} days</p>
                                
                                <div className="flex flex-wrap gap-2">
                                    <button onClick={onNavigate} className="btn btn-sm bg-secondary hover:bg-secondary-focus text-secondary-content shadow shadow-secondary/20">
                                        <PlusIcon className="w-4 h-4 mr-1" />
                                        New Plan
                                    </button>
                                    <button onClick={() => onStartQuiz(activePlan.subject)} className="btn btn-sm bg-accent hover:bg-accent-focus text-accent-content shadow shadow-accent/20">
                                        <BrainIcon className="w-4 h-4 mr-1" />
                                        Quiz Me
                                    </button>
                                </div>
                            </div>

                            {activePlan.days.map((day, index) => (
                                <DayAccordion 
                                    key={day.day} 
                                    day={day} 
                                    dayIndex={index} 
                                    onTaskToggle={handleTaskToggle} 
                                    onSetReminder={handleSetTaskReminder}
                                    onTaskDelete={handleTaskDelete}
                                    onTaskDetailUpdate={handleTaskDetailUpdate}
                                    onTaskDueDateUpdate={handleTaskDueDateUpdate}
                                    onAddTask={handleAddTask}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full glass rounded-lg p-10">
                            <p>Select a plan to view its details.</p>
                        </div>
                    )}
                </div>
            </div>
        )}
    </div>
  );
};

export default StudyPlanView;

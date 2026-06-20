
import React from 'react';
import { Page, type User, type StudyPlan } from '../types';
import ProgressTracker from './ProgressTracker';
import { PlannerIcon, BrainIcon, AssistantIcon, PlusIcon } from './icons';

interface DashboardProps {
  user: User;
  plans: StudyPlan[];
  onNavigate: (page: Page) => void;
}

const QuickLink: React.FC<{ icon: React.ReactNode; title: string; description: string; onClick: () => void; color: string }> = ({ icon, title, description, onClick, color }) => (
    <button onClick={onClick} className="glass p-6 rounded-2xl shadow-lg flex flex-col items-start text-left transition-all duration-300 hover:bg-white/10 hover:-translate-y-1 w-full group">
        <div className={`p-3 rounded-full mb-4 transition-all duration-300 group-hover:scale-110`} style={{ backgroundColor: color, boxShadow: `0 0 20px ${color}50` }}>
            {icon}
        </div>
        <h4 className="text-lg font-bold text-base-content mb-1">{title}</h4>
        <p className="text-sm text-base-content/70 flex-grow">{description}</p>
    </button>
);


const Dashboard: React.FC<DashboardProps> = ({ user, plans, onNavigate }) => {
  const activePlan = plans.length > 0 ? plans[0] : null;

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold text-base-content">
            Welcome back, <span className="bg-gradient-to-r from-primary via-accent to-secondary text-transparent bg-clip-text">{user.name.split(' ')[0]}!</span>
        </h1>
        <p className="text-base-content/70 mt-1">Let's make today a productive day.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProgressTracker plans={plans} />
        </div>
        <div className="bg-gradient-to-br from-secondary to-green-400 text-secondary-content p-6 rounded-2xl shadow-lg shadow-secondary/20 flex flex-col justify-center items-center text-center">
            <h3 className="text-xl font-bold mb-2">Today's Focus</h3>
            <p className="text-lg font-semibold">{activePlan ? activePlan.subject : 'No active plan'}</p>
            <p className="text-sm opacity-80">{activePlan ? `${activePlan.days.flatMap(d => d.tasks).filter(t => !t.completed).length} tasks remaining` : 'Create a plan!'}</p>
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <QuickLink 
              icon={<PlusIcon className="w-6 h-6 text-white"/>}
              title="New Study Plan"
              description="Craft a personalized learning journey."
              onClick={() => onNavigate(Page.NewPlan)}
              color="#818cf8"
          />
          <QuickLink 
              icon={<PlannerIcon className="w-6 h-6 text-white"/>}
              title="View Plans"
              description="Check progress and manage your schedule."
              onClick={() => onNavigate(Page.Planner)}
              color="#f472b6"
          />
          <QuickLink 
              icon={<BrainIcon className="w-6 h-6 text-white"/>}
              title="Brain Buzz"
              description="Test your knowledge with a quick quiz."
              onClick={() => onNavigate(Page.BrainBuzz)}
              color="#34d399"
          />
          <QuickLink 
              icon={<AssistantIcon className="w-6 h-6 text-white"/>}
              title="AI Assistant"
              description="Get instant help and explanations."
              onClick={() => onNavigate(Page.AiAssistant)}
              color="#fbbf24"
          />
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-4">Your Active Plans</h3>
        <div className="space-y-4">
            {plans.length > 0 ? plans.map(plan => {
                 const totalTasks = plan.days.flatMap(d => d.tasks).length;
                 const completedTasks = plan.days.flatMap(d => d.tasks).filter(t => t.completed).length;
                 const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                return (
                    <div key={plan.id} className="glass p-4 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center gap-4 transition-all hover:bg-white/10">
                        <div className="flex-grow">
                            <h4 className="font-bold text-lg">{plan.planName}</h4>
                            <p className="text-sm text-base-content/70">{plan.subject}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <div className="w-full bg-base-300 rounded-full h-2.5">
                                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                </div>
                                <span className="text-sm font-semibold text-primary">{progress}%</span>
                            </div>
                        </div>
                        <button onClick={() => onNavigate(Page.Planner)} className="btn btn-sm bg-primary hover:bg-primary-focus text-primary-content self-end sm:self-center">
                            View Plan
                        </button>
                    </div>
                )
            }) : (
                 <div className="glass p-10 rounded-lg text-center">
                    <h4 className="text-lg font-semibold">Ready to start learning?</h4>
                    <p className="text-base-content/70 mb-4">You have no active study plans. Create one now!</p>
                    <button onClick={() => onNavigate(Page.NewPlan)} className="btn btn-primary">Create a Plan</button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

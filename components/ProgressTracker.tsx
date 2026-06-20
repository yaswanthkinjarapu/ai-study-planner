
import React from 'react';
import type { StudyPlan } from '../types';

interface ProgressTrackerProps {
  plans: StudyPlan[];
}

const ProgressCircle: React.FC<{ progress: number }> = ({ progress }) => {
    const strokeWidth = 10;
    const radius = 85;
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative w-48 h-48">
            <svg
                height={radius * 2}
                width={radius * 2}
                className="transform -rotate-90"
            >
                <circle
                    stroke="currentColor"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    className="text-base-300"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <circle
                    stroke="currentColor"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset }}
                    className="text-primary transition-all duration-1000 ease-out"
                    strokeLinecap="round"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl font-bold text-base-content">{progress}%</span>
            </div>
        </div>
    );
};

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ plans }) => {
  if (plans.length === 0) {
    return (
      <div className="glass p-6 rounded-2xl shadow-lg h-full flex flex-col justify-center">
        <h3 className="text-xl font-bold mb-2">Overall Progress</h3>
        <p className="text-base-content/70">No active study plans. Create one to get started!</p>
      </div>
    );
  }

  const totalTasks = plans.reduce((acc, plan) => acc + plan.days.flatMap(d => d.tasks).length, 0);
  const completedTasks = plans.reduce((acc, plan) => acc + plan.days.flatMap(d => d.tasks).filter(t => t.completed).length, 0);
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="glass p-6 rounded-2xl shadow-lg h-full flex flex-col sm:flex-row items-center gap-6">
        <ProgressCircle progress={progressPercentage} />
        <div className="flex-1 text-center sm:text-left">
            <h3 className="text-2xl font-bold">Overall Progress</h3>
            <p className="text-base-content/70 mt-2">
                You've completed <span className="font-bold text-primary">{completedTasks}</span> out of <span className="font-bold text-base-content">{totalTasks}</span> total tasks.
            </p>
            <p className="text-lg font-semibold mt-4">
                {progressPercentage < 30 && "Let's get started!"}
                {progressPercentage >= 30 && progressPercentage < 70 && "You're making great progress!"}
                {progressPercentage >= 70 && progressPercentage < 100 && "Almost there, keep it up!"}
                {progressPercentage === 100 && "Congratulations, you've completed all your tasks!"}
            </p>
        </div>
    </div>
  );
};

export default ProgressTracker;


import React from 'react';
import { Page } from '../types';
import { DashboardIcon, PlannerIcon, BrainIcon, AssistantIcon, LogoutIcon, StudyIcon } from './icons';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  isOpen: boolean;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  isSidebarOpen: boolean;
}> = ({ icon, label, isActive, onClick, isSidebarOpen }) => (
  <li>
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center p-3 my-1 rounded-lg transition-all duration-300 group relative ${
        isActive
          ? 'bg-primary/20 text-primary font-semibold'
          : 'text-base-content/70 hover:bg-base-300 hover:text-base-content'
      } ${!isSidebarOpen && 'justify-center'}`}
    >
      <div className={`absolute left-0 top-0 h-full w-1 rounded-r-full bg-primary transition-all duration-300 ${isActive ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0'}`}></div>
      {icon}
      <span className={`ml-4 font-medium transition-all duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
      {!isSidebarOpen && (
         <span className="absolute left-full ml-4 w-max px-2 py-1 bg-base-100 text-base-content text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
          {label}
        </span>
      )}
    </a>
  </li>
);

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, onLogout, isOpen }) => {
  return (
    <aside className={`absolute md:relative z-20 bg-base-200/50 backdrop-blur-lg border-r border-white/10 h-full flex-shrink-0 transition-all duration-300 ease-in-out ${isOpen ? 'w-64' : 'w-0 overflow-hidden md:w-20'}`}>
        <div className="p-4 h-full flex flex-col">
            <div className={`flex items-center mb-10 transition-all duration-300 ${isOpen ? 'justify-start' : 'md:justify-center'}`}>
                <div className="bg-primary p-2 rounded-lg shadow-lg shadow-primary/30">
                    <StudyIcon className="w-8 h-8 text-primary-content" />
                </div>
                {isOpen && <h1 className="text-xl font-bold ml-3 text-white">AI Planner</h1>}
            </div>

            <nav className="flex-grow">
                <ul>
                    <NavItem icon={<DashboardIcon />} label="Dashboard" isActive={currentPage === Page.Dashboard} onClick={() => onNavigate(Page.Dashboard)} isSidebarOpen={isOpen} />
                    <NavItem icon={<PlannerIcon />} label="Study Planner" isActive={currentPage === Page.Planner} onClick={() => onNavigate(Page.Planner)} isSidebarOpen={isOpen}/>
                    <NavItem icon={<BrainIcon />} label="Brain Buzz" isActive={currentPage === Page.BrainBuzz} onClick={() => onNavigate(Page.BrainBuzz)} isSidebarOpen={isOpen}/>
                    <NavItem icon={<AssistantIcon />} label="AI Assistant" isActive={currentPage === Page.AiAssistant} onClick={() => onNavigate(Page.AiAssistant)} isSidebarOpen={isOpen}/>
                </ul>
            </nav>

            <div className="mt-auto">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onLogout();
                  }}
                  className={`flex items-center p-3 rounded-lg text-base-content/70 hover:bg-error/20 hover:text-error transition-colors duration-200 group relative ${!isOpen && 'justify-center'}`}
                >
                    <LogoutIcon />
                    {isOpen && <span className="ml-4 font-medium">Logout</span>}
                    {!isOpen && (
                        <span className="absolute left-full ml-4 w-max px-2 py-1 bg-base-100 text-base-content text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                            Logout
                        </span>
                    )}
                </a>
            </div>
        </div>
    </aside>
  );
};

export default Sidebar;

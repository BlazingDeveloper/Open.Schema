import React from 'react';
import { NewChatIcon } from './Icons.jsx';

// Datasets generated since the server started.
const Sidebar = ({ isOpen, onClose, jobs, activeId, onSelect, onNew }) => {
  const pick = (action) => () => {
    action();
    onClose();
  };

  return (
    <>
      <div className={`fixed inset-0 bg-black/50 z-10 md:hidden ${isOpen ? 'block' : 'hidden'}`} onClick={onClose} />
      <aside
        className={`fixed md:static top-0 left-0 w-64 h-full bg-[#171717] flex-shrink-0 p-4 flex flex-col border-r border-[#2A2931] z-20
                   transition-transform transform ${isOpen ? 'translate-x-0' : '-translate-x-full invisible md:visible'} md:translate-x-0`}
      >
        <div className="flex items-center justify-between mb-4 h-9">
          <h2 className="text-sm font-medium text-[#A0A0A0]">Recent datasets</h2>
          <button
            onClick={pick(onNew)}
            className="flex items-center justify-center p-2 border border-[#2A2931] rounded-lg text-[#A0A0A0] hover:border-[#F1F1F1] hover:text-[#F1F1F1]"
            aria-label="New dataset"
          >
            <NewChatIcon />
          </button>
        </div>
        <nav className="flex-grow overflow-y-auto flex flex-col gap-1">
          {jobs.length === 0 && <p className="p-3 text-sm text-[#A0A0A0]">Nothing generated yet.</p>}
          {jobs.map((job) => (
            <button
              key={job.id}
              onClick={pick(() => onSelect(job))}
              className={`p-3 rounded-lg text-sm text-left ${
                job.id === activeId ? 'bg-[#1A191F] text-[#F1F1F1]' : 'text-[#A0A0A0] hover:bg-[#1A191F] hover:text-[#F1F1F1]'
              }`}
            >
              <span className="block truncate">{job.name.replaceAll('_', ' ')}</span>
              <span className="block truncate text-xs opacity-80">
                {job.params.target_rows.toLocaleString('en-US')} rows · seed {String(job.params.seed)}
              </span>
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;

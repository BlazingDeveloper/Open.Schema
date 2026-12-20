import React from 'react';
import { LogoIcon, MenuIcon } from './Icons.jsx';

const PageHeader = ({ onMenuClick, user, onSignIn, onSignOut }) => (
  <header className="flex flex-shrink-0 items-center gap-3 bg-[#171717] px-4 py-4">
    <button onClick={onMenuClick} className="md:hidden p-1 text-[#A0A0A0] hover:text-[#F1F1F1]" aria-label="Open menu">
      <MenuIcon />
    </button>
    <LogoIcon />
    <div>
      <h1 className="text-xl font-semibold text-[#F1F1F1]">OpenSchema</h1>
      <p className="hidden text-sm text-[#A0A0A0] sm:block">Reproducible synthetic datasets from a JSON schema</p>
    </div>
    <div className="ml-auto flex items-center gap-3 text-sm">
      {user && <span className="hidden text-[#A0A0A0] sm:inline">{user.email}</span>}
      {onSignIn && (
        <button
          onClick={user ? onSignOut : onSignIn}
          className="rounded-lg border border-[#2A2931] px-3 py-2 text-[#A0A0A0] hover:border-[#F1F1F1] hover:text-[#F1F1F1]"
        >
          {user ? 'Sign out' : 'Sign in'}
        </button>
      )}
    </div>
  </header>
);

export default PageHeader;

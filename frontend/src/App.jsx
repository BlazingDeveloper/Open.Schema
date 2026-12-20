import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import PageHeader from './components/PageHeader.jsx';
import Sidebar from './components/Sidebar.jsx';
import SchemaForm from './components/SchemaForm.jsx';
import Results from './components/Results.jsx';
import { getExamples, getJob, isFinished, listJobs, startJob } from './api.js';

// Firebase is only downloaded when someone signs in.
const LoginModal = lazy(() => import('./components/LoginModal.jsx'));

const POLL_MS = 500;
const SIGN_IN_ENABLED = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);
  const [examples, setExamples] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  const refreshJobs = useCallback(() => listJobs().then(setJobs).catch((e) => setError(e.message)), []);

  useEffect(() => {
    getExamples().then(setExamples).catch((e) => setError(e.message));
    refreshJobs();
  }, [refreshJobs]);

  // Follow the open job until it finishes.
  useEffect(() => {
    if (!job || isFinished(job)) return undefined;
    const timer = setTimeout(async () => {
      try {
        const next = await getJob(job.id);
        setJob((current) => (current?.id === next.id ? next : current));
        if (isFinished(next)) refreshJobs();
      } catch (e) {
        setError(e.message);
        setJob(null);
      }
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [job, refreshJobs]);

  const generate = async (request) => {
    setError('');
    try {
      const { job_id, status } = await startJob(request);
      setJob({ id: job_id, status, name: request.schema.name || 'dataset', params: request });
      refreshJobs();
    } catch (e) {
      setError(e.message);
    }
  };

  const signOut = async () => {
    const { signOutUser } = await import('./firebase/auth.js');
    await signOutUser();
    setUser(null);
  };

  return (
    <div className="relative h-screen w-screen">
      <div className="h-full w-full flex flex-col bg-[#171717]">
        <PageHeader
          onMenuClick={() => setIsSidebarOpen(true)}
          user={user}
          onSignIn={SIGN_IN_ENABLED ? () => setShowLogin(true) : undefined}
          onSignOut={signOut}
        />
        <hr className="border-none h-px bg-[#2A2931] flex-shrink-0" />
        <div className="flex-1 flex overflow-hidden">
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            jobs={jobs}
            activeId={job?.id}
            onSelect={setJob}
            onNew={() => setJob(null)}
          />
          <main className="flex-1 overflow-y-auto bg-[#111014] p-4 md:p-8">
            <div className="max-w-4xl mx-auto flex flex-col gap-6">
              <SchemaForm examples={examples} busy={Boolean(job) && !isFinished(job)} error={error} onGenerate={generate} />
              {job && <Results job={job} />}
            </div>
          </main>
        </div>
      </div>
      {showLogin && (
        <Suspense fallback={null}>
          <LoginModal
            onClose={() => setShowLogin(false)}
            onLoginSuccess={(signedIn) => {
              setUser(signedIn);
              setShowLogin(false);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

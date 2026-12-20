import React from 'react';
import { csvUrl } from '../api.js';

const Stat = ({ label, value }) => (
  <div className="rounded-lg bg-[#111014] px-4 py-3">
    <div className="text-xs text-[#A0A0A0]">{label}</div>
    <div className="mt-1 font-semibold text-[#F1F1F1]">{value}</div>
  </div>
);

const Results = ({ job }) => {
  if (job.status === 'FAILED') {
    return (
      <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-red-300">
        Generation failed: {job.error}
      </p>
    );
  }
  if (job.status !== 'SUCCESS') {
    return <p role="status" className="rounded-xl border border-[#2A2931] bg-[#1A191F] p-5 text-[#A0A0A0]">Generating {job.name}…</p>;
  }

  const { rows, valid, realism, columns, preview } = job.result;
  return (
    <section className="animate-fadeIn rounded-xl border border-[#2A2931] bg-[#1A191F] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{job.name.replaceAll('_', ' ')}</h2>
        <a href={csvUrl(job.id)} className="rounded-lg bg-[#9333ea] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7e22ce]">
          Download CSV
        </a>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Rows" value={rows.toLocaleString('en-US')} />
        <Stat label="Matches schema" value={valid ? 'Yes' : 'No'} />
        <Stat label="Realism score" value={realism.toFixed(2)} />
        <Stat label="Seed" value={String(job.params.seed)} />
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-[#A0A0A0]">First {preview.length} rows</caption>
          <thead className="text-[#A0A0A0]">
            <tr>{columns.map((c) => <th key={c} scope="col" className="whitespace-nowrap border-b border-[#2A2931] px-3 py-2 font-medium">{c}</th>)}</tr>
          </thead>
          <tbody>
            {preview.map((row, i) => (
              <tr key={i} className="border-b border-[#2A2931]/60">
                {row.map((cell, j) => (
                  <td key={columns[j]} className="max-w-[220px] truncate whitespace-nowrap px-3 py-2">
                    {cell === null ? '' : typeof cell === 'number' ? Number(cell.toFixed(2)) : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default Results;

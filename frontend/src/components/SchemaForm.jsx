import React, { useEffect, useState } from 'react';
import { UploadIcon } from './Icons.jsx';

const MAX_ROWS = 50000;
const inputClass =
  'w-full p-3 bg-[#111014] border border-[#2A2931] rounded-lg text-[#F1F1F1] focus:outline-none focus:ring-2 focus:ring-[#9333ea]';

const SchemaForm = ({ examples, busy, error, onGenerate }) => {
  const [text, setText] = useState('');
  const [rows, setRows] = useState(1000);
  const [seed, setSeed] = useState('demo');
  const [problem, setProblem] = useState('');

  const load = (schema) => setText(JSON.stringify(schema, null, 2));

  // Start with the first example so there is something to run.
  useEffect(() => {
    if (examples.length) setText((current) => current || JSON.stringify(examples[0], null, 2));
  }, [examples]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setText(await file.text());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let schema;
    try {
      schema = JSON.parse(text);
    } catch (err) {
      setProblem(`The schema is not valid JSON: ${err.message}`);
      return;
    }
    if (!schema || typeof schema !== 'object' || Array.isArray(schema)) {
      setProblem('The schema must be a JSON object with a "fields" list.');
      return;
    }
    setProblem('');
    onGenerate({ schema, target_rows: Number(rows), seed });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-[#2A2931] bg-[#1A191F] p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2" aria-label="Example schemas">
        {examples.map((ex) => (
          <button
            key={ex.name}
            type="button"
            onClick={() => load(ex)}
            className="rounded-full border border-[#2A2931] px-3 py-1 text-sm text-[#A0A0A0] hover:border-[#9333ea] hover:text-[#F1F1F1]"
          >
            {ex.name.replaceAll('_', ' ')}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-[#A0A0A0] hover:text-[#F1F1F1] focus-within:text-[#F1F1F1]">
          <UploadIcon /> Upload JSON
          <input type="file" accept=".json,application/json" onChange={handleFile} className="sr-only" />
        </label>
      </div>

      <label className="text-sm text-[#A0A0A0]">
        Schema
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          spellCheck={false}
          className={`${inputClass} mt-1 font-mono text-sm`}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm text-[#A0A0A0]">
          Rows
          <input type="number" min={1} max={MAX_ROWS} required value={rows} onChange={(e) => setRows(e.target.value)} className={`${inputClass} mt-1`} />
        </label>
        <label className="text-sm text-[#A0A0A0]">
          Seed
          <input required value={seed} onChange={(e) => setSeed(e.target.value)} className={`${inputClass} mt-1`} />
        </label>
        <button
          disabled={busy || !text.trim()}
          className="rounded-lg bg-[#9333ea] px-6 py-3 font-semibold text-white hover:bg-[#7e22ce] disabled:opacity-50"
        >
          {busy ? 'Generating…' : 'Generate'}
        </button>
      </div>
      {(problem || error) && <p role="alert" className="text-sm text-red-300">{problem || error}</p>}
    </form>
  );
};

export default SchemaForm;

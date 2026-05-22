import React from 'react';
import { Terminal, Key, Cpu, HelpCircle, HardDrive, SquareTerminal } from 'lucide-react';

export default function DeploymentGuide() {
  return (
    <div className="space-y-6">
      {/* Step 1: Initialize botfather */}
      <div className="flex items-start gap-4">
        <div className="w-7 h-7 bg-sky-950 border border-sky-800 rounded-lg flex items-center justify-center font-mono text-xs text-sky-400 font-bold shrink-0">
          1
        </div>
        <div className="space-y-1.5 flex-1">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center">
            <Key className="w-3.5 h-3.5 mr-1.5 text-sky-400" /> Secure Token Authorization
          </span>
          <p className="text-xs text-slate-400 leading-relaxed">
            Message <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-sky-400 font-medium underline">@BotFather</a> directly inside Telegram. 
            Send the command <code className="font-mono bg-slate-950 text-sky-300 text-[10px] px-1.5 py-0.5 rounded">/newbot</code>. 
            Configure matching names and grab your secret API <code className="text-white">BOT_TOKEN</code> sequence string (e.g. <code className="text-slate-500 font-mono text-[10px]">123456:ABC-DEF1234_ghI</code>).
          </p>
        </div>
      </div>

      {/* Step 2: Configure Secrets */}
      <div className="flex items-start gap-4">
        <div className="w-7 h-7 bg-amber-950 border border-amber-800 rounded-lg flex items-center justify-center font-mono text-xs text-amber-400 font-bold shrink-0">
          2
        </div>
        <div className="space-y-1.5 flex-1">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center">
            <SquareTerminal className="w-3.5 h-3.5 mr-1.5 text-amber-400" /> Local Setup & Runtime
          </span>
          <p className="text-xs text-slate-400 leading-relaxed">
            Create a <code className="text-white">.env</code> file in the project folder and insert your token structure:
          </p>
          <pre className="bg-slate-950 text-slate-300 p-3 rounded-lg border border-slate-800 font-mono text-[10px] overflow-x-auto">
{`# .env config
BOT_TOKEN="your_bot_token_secret_here"`}
          </pre>
          <p className="text-[11px] text-slate-500">
            Launch your setup using terminal executions:
          </p>
          <pre className="bg-slate-950 text-emerald-400 p-2.5 rounded-lg border border-slate-850 font-mono text-[10px] overflow-x-auto">
{`pip install -r requirements.txt
python bot.py`}
          </pre>
        </div>
      </div>

      {/* Step 3: Railway hosting */}
      <div className="flex items-start gap-4">
        <div className="w-7 h-7 bg-indigo-950 border border-indigo-800 rounded-lg flex items-center justify-center font-mono text-xs text-indigo-400 font-bold shrink-0">
          3
        </div>
        <div className="space-y-1.5 flex-1">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center">
            <Cpu className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Continuous Railway Deployment
          </span>
          <p className="text-xs text-slate-400 leading-relaxed mb-2">
            This repository comes preset with configuration templates (<code className="text-white font-mono">requirements.txt</code> and <code className="text-white font-mono">Procfile</code>) for rapid sync.
          </p>
          <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Sync / import your codebase into a personal <span className="text-white font-medium">GitHub Repository</span>.</li>
            <li>Connect the repository directly to your <span className="text-white font-medium">Railway Dashboard</span>.</li>
            <li>In Railway's Settings, add the environment variable: <code className="text-indigo-400 font-semibold font-mono text-[10px]">BOT_TOKEN</code>.</li>
            <li>Railway will automatically provision a Python server cluster and execute the <code className="text-white font-mono">Procfile</code> worker task!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

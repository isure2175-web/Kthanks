import React from 'react';
import { Calendar, Users, Eye, Settings, ShieldAlert, Award, Compass } from 'lucide-react';

export default function CommandGuide() {
  return (
    <div className="space-y-6">
      {/* Target Audience / Commands Overview Grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center">
          <Compass className="w-4 h-4 text-sky-500 mr-2" /> Live Bot Commands Catalog
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl relative overflow-hidden group">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-xs font-mono font-bold bg-sky-950 text-sky-400 border border-sky-800/60 px-2 py-0.5 rounded">
                /countdown &lt;duration&gt;
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Launches an active countdown event. Parses standard timing prefixes like <code className="text-white">s</code>, <code className="text-white">m</code>, <code className="text-white">h</code>, or <code className="text-white">d</code>. 
              The bot edits the exact same message on a loop, scaling down to second frequencies at the final minute.
            </p>
          </div>

          <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl relative overflow-hidden group">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-xs font-mono font-bold bg-amber-950 text-amber-400 border border-amber-800/60 px-2 py-0.5 rounded">
                /timezone &lt;IANA&gt;
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Updates your default localization to compute precise target milestones in your local clock. 
              Supported inputs: <code className="text-white">America/New_York</code>, <code className="text-white">Europe/London</code>, or <code className="text-white">Asia/Tokyo</code>.
            </p>
          </div>
        </div>
      </div>

      {/* Group & Channel Deployment Guide */}
      <div className="p-5 bg-slate-950/20 border border-slate-800 rounded-xl space-y-4">
        <h3 className="text-sm font-semibold text-slate-300 flex items-center">
          <Award className="w-4 h-4 text-emerald-500 mr-2" /> Telegram Layout Architectures
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          The Python backend is designed to run asynchronously using cooperative task pools (<code className="text-emerald-400">asyncio</code>), 
          which keeps resource consumption low while handling hundreds of channels and group chat updates.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Group Chats Block */}
          <div className="space-y-2 border-l-2 border-slate-800 pl-4 py-1">
            <div className="flex items-center text-slate-300 font-semibold text-xs">
              <Users className="w-4 h-4 text-sky-400 mr-2" />
              Group Chat Integrations
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Invite the bot into your group. It operates safely inside nested message IDs, 
              preserving user sessions so multiple group members can run distinct timers simultaneously without state clashes.
            </p>
          </div>

          {/* Channel Broadcasts Block */}
          <div className="space-y-2 border-l-2 border-slate-800 pl-4 py-1">
            <div className="flex items-center text-slate-300 font-semibold text-xs">
              <Eye className="w-4 h-4 text-indigo-400 mr-2" />
              Channel Telemetry Feeds
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Add the bot as an Administrator with <code className="text-indigo-400">Post Messages</code> and <code className="text-indigo-400">Edit Messages</code> permissions. 
              Any admin can execute countdown triggers which propagate live broadcast edits to the entire subscriber list.
            </p>
          </div>
        </div>
      </div>

      {/* Constraints Warning & Performance */}
      <div className="p-4 bg-amber-950/10 border border-amber-900/30 rounded-xl flex items-start space-x-3">
        <ShieldAlert className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="text-xs font-semibold text-amber-300 block">HTTP 429 Rate Limiting Protection</span>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Telegram blocks bots sending more than 30 messages or edits per second. 
            The backend engine includes static safety grids: ticking every second is restricted to the final minute of a timer, 
            while longer durations throttle updates to larger, safe interval chunks.
          </p>
        </div>
      </div>
    </div>
  );
}

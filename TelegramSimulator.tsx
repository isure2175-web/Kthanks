import React, { useState, useEffect, useRef } from 'react';
import { Send, CheckCheck, Clock, Flame } from 'lucide-react';
import { SimulatedTimer, TelegramMessage, CommandPreset } from '../types';

// Preset Commands for Easy Clicking
const PRESET_COMMANDS: CommandPreset[] = [
  { command: '/countdown 15s', description: 'Quick 15-second visual test', color: 'from-blue-500 to-indigo-500' },
  { command: '/countdown 2m', description: '2-minute high frequency tick', color: 'from-amber-500 to-orange-500' },
  { command: '/countdown 1h', description: 'Longer 1-hour interval scaling', color: 'from-emerald-500 to-teal-500' },
  { command: '/timezone America/New_York', description: 'Set Eastern Time Zone', color: 'from-purple-500 to-pink-500' },
];

export default function TelegramSimulator() {
  const [messages, setMessages] = useState<TelegramMessage[]>([
    {
      id: 'welcome_bot',
      sender: 'bot',
      senderName: 'LiveCountdown_Bot',
      avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
      content: `🙋‍♂️ *Welcome to the Live Countdown Bot!*

I specialize in smoothly updating, zero-lag, real-time message timers. Simply spawn countdowns and watch them tick directly in line without command noise!

⚡ *Quick Command Syntax:*
• \`/countdown <duration>\` - Spawns a timer (e.g. \`10m\`, \`1h\`, \`45s\`, \`2d\`)
• \`/timezone <timezone>\` - Adjusts your personal clock (e.g. \`America/New_York\`, \`Asia/Tokyo\`)

⚙️ *Current Zone:* \`UTC\`
👥 *Groups/Channels:* Add me as an Administrator to bring live, dynamic tracking elements to your communities!`,
      timestamp: '12:21 PM',
    }
  ]);

  const [input, setInput] = useState('');
  const [activeSimTimers, setActiveSimTimers] = useState<Record<string, SimulatedTimer>>({});
  const [userTz, setUserTz] = useState('UTC');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat Window
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Main Active Timer Ticking Engine (Runs every 1 second)
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSimTimers((prev) => {
        const updated = { ...prev };
        let hasChanges = false;

        Object.keys(updated).forEach((id) => {
          const timer = updated[id];
          if (timer.active) {
            hasChanges = true;
            if (timer.remaining > 1) {
              updated[id] = {
                ...timer,
                remaining: timer.remaining - 1,
              };
            } else {
              updated[id] = {
                ...timer,
                remaining: 0,
                active: false,
              };
            }
          }
        });

        if (hasChanges) {
          // Trigger message text recompilers for current values
          setMessages((prevMessages) =>
            prevMessages.map((msg) => {
              if (msg.isCountdown && msg.timerId && updated[msg.timerId]) {
                const refreshedTimer = updated[msg.timerId];
                return {
                  ...msg,
                  content: compileTimerMessage(refreshedTimer),
                };
              }
              return msg;
            })
          );
          return updated;
        }

        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Utility to parse duration in client-side simulator
  const parseClientDuration = (timeStr: string): number => {
    const clean = timeStr.trim().toLowerCase();
    if (/^\d+$/.test(clean)) return parseInt(clean, 10);

    const match = clean.match(/^(\d+)([shmd])$/);
    if (!match) throw new Error('Invalid format. Use formats like: 30s, 10m, 1h, or 2d.');

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 3600;
      case 'd': return value * 86400;
      default: return value;
    }
  };

  // Generate dynamic progress line
  const computeClientProgressBar = (remaining: number, total: number, width: number = 14): string => {
    if (total <= 0) return '●───────────── (100%)';
    const percent = Math.max(0, Math.min(1, 1 - remaining / total));
    const dotPosition = Math.floor(percent * (width - 1));

    const chars: string[] = [];
    for (let i = 0; i < width; i++) {
      if (i === dotPosition) {
        chars.push('●');
      } else {
        chars.push('─');
      }
    }

    const percentage = Math.floor(percent * 100);
    return `${chars.join('')} (${percentage}%)`;
  };

  // Format countdown duration
  const formatClientTimeRepresent = (secs: number): string => {
    if (secs <= 0) return '00s';
    const days = Math.floor(secs / 86400);
    const hours = Math.floor((secs % 86400) / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const rSecs = secs % 60;

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours.toString().padStart(2, '0')}h`);
    if (minutes > 0 || hours > 0) parts.push(`${minutes.toString().padStart(2, '0')}m`);
    parts.push(`${rSecs.toString().padStart(2, '0')}s`);

    return parts.join(' ');
  };

  // Re-compiles telegram Markdown message matching bot.py layout
  const compileTimerMessage = (timer: SimulatedTimer): string => {
    const localTimeFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: timer.timezone === 'UTC' ? 'UTC' : timer.timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(timer.completesAt);

    const bar = computeClientProgressBar(timer.remaining, timer.duration);
    const timeText = formatClientTimeRepresent(timer.remaining);

    if (timer.remaining > 0) {
      return `⏳ *ACTIVE COUNTDOWN*
━━━━━━━━━━━━━━━━━━━━━
⏱ *Remaining:* \`${timeText}\`
📊 *Progress:* \`${bar}\`
🌐 *Target Zone:* \`${timer.timezone}\`
⏰ *Completes:* \`${localTimeFmt}\`
━━━━━━━━━━━━━━━━━━━━━
_Keep continuous track of this timer_`;
    }

    // Finished
    const completedFmt = new Intl.DateTimeFormat('en-US', {
      timeZone: timer.timezone === 'UTC' ? 'UTC' : timer.timezone,
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(timer.completesAt);

    return `🎉 *COUNTDOWN COMPLETE!*
━━━━━━━━━━━━━━━━━━━━━
🏁 *Finished:* \`${timer.duration}s\` timer has completed!
📅 *Timestamp:* \`${completedFmt}\`
✨ *System event has successfully resolved.*
━━━━━━━━━━━━━━━━━━━━━`;
  };

  const currentSimTimeStr = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessageId = `user_${Date.now()}`;
    const userMsg: TelegramMessage = {
      id: userMessageId,
      sender: 'user',
      senderName: 'You (Developer)',
      avatarColor: 'bg-emerald-600',
      content: textToSend,
      timestamp: currentSimTimeStr(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Process Bot Command simulation
    setTimeout(() => {
      const parts = textToSend.trim().split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const arg = parts.slice(1).join(' ');

      if (cmd === '/start' || cmd === '/help') {
        const responseMsg: TelegramMessage = {
          id: `bot_${Date.now()}`,
          sender: 'bot',
          senderName: 'LiveCountdown_Bot',
          avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
          content: `🙋‍♂️ *Welcome to the Live Countdown Bot!*

I specialize in smoothly updating, zero-lag, real-time message timers.

⚡ *Quick Command Syntax:*
• \`/countdown <duration>\` - Spawns a timer (e.g. \`10s\`, \`5m\`, \`1h\`)
• \`/timezone <timezone>\` - Adjusts clock (e.g. \`America/New_York\`, \`Asia/Tokyo\`)`,
          timestamp: currentSimTimeStr(),
        };
        setMessages((prev) => [...prev, responseMsg]);
      } else if (cmd === '/timezone') {
        if (!arg) {
          const responseMsg: TelegramMessage = {
            id: `bot_${Date.now()}`,
            sender: 'bot',
            senderName: 'LiveCountdown_Bot',
            avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
            content: `⚠️ *Usage:* \`/timezone <location_string>\`\n\nExample: \`/timezone Europe/London\` or \`/timezone America/New_York\``,
            timestamp: currentSimTimeStr(),
          };
          setMessages((prev) => [...prev, responseMsg]);
          return;
        }

        try {
          // Check standard validation
          new Intl.DateTimeFormat('en-US', { timeZone: arg });
          setUserTz(arg);
          const responseMsg: TelegramMessage = {
            id: `bot_${Date.now()}`,
            sender: 'bot',
            senderName: 'LiveCountdown_Bot',
            avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
            content: `✅ *Success:* Your default timezone is now set to \`${arg}\`.`,
            timestamp: currentSimTimeStr(),
          };
          setMessages((prev) => [...prev, responseMsg]);
        } catch {
          const responseMsg: TelegramMessage = {
            id: `bot_${Date.now()}`,
            sender: 'bot',
            senderName: 'LiveCountdown_Bot',
            avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
            content: `❌ *Unknown Timezone!*\n\nPlease provide a valid IANA location name (e.g. \`Europe/Paris\`, \`America/New_York\`, \`UTC\`).`,
            timestamp: currentSimTimeStr(),
          };
          setMessages((prev) => [...prev, responseMsg]);
        }
      } else if (cmd === '/countdown') {
        if (!arg) {
          const responseMsg: TelegramMessage = {
            id: `bot_${Date.now()}`,
            sender: 'bot',
            senderName: 'LiveCountdown_Bot',
            avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
            content: `⚠️ *Usage:* \`/countdown <duration>\`\n\nExamples: \`/countdown 30s\`, \`/countdown 10m\`, \`/countdown 1h\``,
            timestamp: currentSimTimeStr(),
          };
          setMessages((prev) => [...prev, responseMsg]);
          return;
        }

        try {
          const durationSecs = parseClientDuration(arg);
          if (durationSecs <= 0) {
            throw new Error('Duration must be greater than zero.');
          }

          const newTimerId = `timer_${Date.now()}`;
          const completesAt = new Date(Date.now() + durationSecs * 1000);

          const newTimer: SimulatedTimer = {
            id: newTimerId,
            duration: durationSecs,
            remaining: durationSecs,
            timezone: userTz,
            completesAt,
            active: true,
          };

          // Save simulation state
          setActiveSimTimers((prev) => ({
            ...prev,
            [newTimerId]: newTimer,
          }));

          // Send placeholder bot reply
          const botResponseId = `bot_timer_${Date.now()}`;
          const countdownText = compileTimerMessage(newTimer);

          const responseMsg: TelegramMessage = {
            id: botResponseId,
            sender: 'bot',
            senderName: 'LiveCountdown_Bot',
            avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
            content: countdownText,
            timestamp: currentSimTimeStr(),
            isCountdown: true,
            timerId: newTimerId,
          };

          setMessages((prev) => [...prev, responseMsg]);
        } catch (err: any) {
          const responseMsg: TelegramMessage = {
            id: `bot_error_${Date.now()}`,
            sender: 'bot',
            senderName: 'LiveCountdown_Bot',
            avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
            content: `❌ *Error:* ${err.message || 'Invalid pattern detected.'}`,
            timestamp: currentSimTimeStr(),
          };
          setMessages((prev) => [...prev, responseMsg]);
        }
      } else {
        // Unknown
        const responseMsg: TelegramMessage = {
          id: `bot_unknown_${Date.now()}`,
          sender: 'bot',
          senderName: 'LiveCountdown_Bot',
          avatarColor: 'bg-gradient-to-tr from-sky-400 to-blue-600',
          content: `❓ *Unknown Command.* Try typing \`/countdown 30s\` or \`/timezone Europe/Paris\`.`,
          timestamp: currentSimTimeStr(),
        };
        setMessages((prev) => [...prev, responseMsg]);
      }
    }, 600);
  };

  const triggerPreset = (presetCommand: string) => {
    setInput(presetCommand);
    handleSendMessage(presetCommand);
  };

  // Convert custom bold markup representation (*Text* or `Code`) to pretty interactive styling content
  const formatMarkdownToReact = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Parse list details, headers and code blocks
      let rendered = line;
      
      // Simple inline bold replacement `*word*` => <strong>
      const boldRegex = /\*([^*]+)\*/g;
      // Inline backticks `` `word` `` => <code class="bg-gray-800 text-yellow-300 font-mono px-1 rounded text-xs px-1">
      const codeRegex = /`([^`]+)`/g;

      const elements: React.ReactNode[] = [];
      let lastIndex = 0;

      // Simple scanning tokenization to construct nested HTML safely in DOM layout
      const combinedPattern = /(\*([^*]+)\*|`([^`]+)`)/g;
      let match;

      while ((match = combinedPattern.exec(line)) !== null) {
        // Add text leading to match
        if (match.index > lastIndex) {
          elements.push(line.substring(lastIndex, match.index));
        }

        if (match[0].startsWith('*')) {
          elements.push(<strong key={match.index} className="text-white font-bold">{match[2]}</strong>);
        } else if (match[0].startsWith('`')) {
          elements.push(<code key={match.index} className="font-mono bg-cyan-950 text-cyan-200 border border-cyan-800/50 px-1 py-0.5 rounded text-[11px] font-semibold">{match[3]}</code>);
        }
        lastIndex = combinedPattern.lastIndex;
      }

      if (lastIndex < line.length) {
        elements.push(line.substring(lastIndex));
      }

      return (
        <span key={idx} className="block min-h-[1.25rem]">
          {elements.length > 0 ? elements : line}
        </span>
      );
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Simulator Frame Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div>
            <span className="text-slate-200 text-sm font-semibold tracking-tight block">Telegram Desktop Emulator</span>
            <span className="text-xs text-slate-500 font-mono">Channel & Group Sandbox</span>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-slate-400">
          <Flame className="w-4 h-4 text-orange-500" />
          <span className="text-xs font-semibold text-slate-300">Live Tick Active</span>
        </div>
      </div>

      {/* Preset Command Rails */}
      <div className="bg-slate-950/40 p-3 border-b border-slate-800/80 flex flex-wrap gap-2">
        <span className="text-xs font-medium text-slate-400 flex items-center mr-1">
          <Clock className="w-3.5 h-3.5 mr-1 text-slate-500" /> Auto-Test Presets:
        </span>
        {PRESET_COMMANDS.map((p, ix) => (
          <button
            key={ix}
            id={`preset-cmd-${ix}`}
            onClick={() => triggerPreset(p.command)}
            className="text-[11px] bg-slate-800 hover:bg-slate-700/80 hover:text-white text-slate-300 font-mono px-2.5 py-1 rounded-md border border-slate-700/50 transition-colors flex items-center"
          >
            {p.command}
          </button>
        ))}
      </div>

      {/* Chat Display Feed Block */}
      <div 
        className="flex-1 p-5 overflow-y-auto space-y-4"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M14 16H0V0h16v14h14V0h16v14h14V0h16v16h-2v14h2v16h-2v14h2v16H14v-2h14v2h16v-2h14v2H0V14h14v16H0v16h14v14H0v16h16v-2h14v2h16v-2h14v2H16v-14h14v14h16v-14h14V16H16z' fill='%231e293b' fill-opacity='0.15' fill-rule='evenodd'/%3E%3C/svg%3E")`,
        }}
      >
        {messages.map((m) => (
          <div key={m.id} className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
            {/* Avatar block */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-lg ${m.avatarColor}`}>
              {m.senderName.substring(0, 2).toUpperCase()}
            </div>

            {/* Bubble layout */}
            <div className="max-w-[82%] flex flex-col">
              <span className={`text-[10px] font-semibold text-slate-400 mb-1 px-1 ${m.sender === 'user' ? 'text-right' : 'text-left'}`}>
                {m.senderName}
              </span>
              <div 
                className={`p-3 rounded-2xl text-[13px] leading-relaxed relative ${
                  m.sender === 'user' 
                    ? 'bg-sky-600 text-white rounded-tr-none' 
                    : 'bg-slate-800 text-slate-200 border border-slate-700/60 rounded-tl-none'
                }`}
              >
                {formatMarkdownToReact(m.content)}
                
                {/* Meta timing stamp */}
                <div className="flex items-center justify-end space-x-1 mt-2 -mb-1 text-[9px] text-slate-400 font-mono">
                  <span>{m.timestamp}</span>
                  {m.sender === 'user' && <CheckCheck className="w-3.5 h-3.5 text-sky-200 inline" />}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Message Chat Input Form */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          id="chat-simulator-input"
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a Live Bot command... (/countdown 30s)"
          className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500 transition-colors"
        />
        <button
          type="submit"
          id="chat-simulator-submit"
          className="bg-sky-600 hover:bg-sky-500 active:bg-sky-700 transition-colors text-white h-9 w-9 flex items-center justify-center rounded-xl font-medium shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, 
  Terminal, 
  BookOpen, 
  ExternalLink, 
  Copy, 
  Check, 
  Github, 
  FileCode, 
  Compass, 
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import TelegramSimulator from './components/TelegramSimulator';
import CommandGuide from './components/CommandGuide';
import DeploymentGuide from './components/DeploymentGuide';

// Pure raw string holder representing the full clean code of `/bot.py`
const BOT_PYTHON_SOURCE = `#!/usr/bin/env python3
"""
Telegram Live Countdown Bot
An asynchronous, real-time countdown bot built with python-telegram-bot (v20+).
Keeps messages continuously edited displaying clean, modern, and smooth-updating timers.
"""

import os
import re
import asyncio
import logging
import pytz
from datetime import datetime
from dotenv import load_dotenv
from telegram import Update
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    ContextTypes,
)
from telegram.error import RetryAfter, BadRequest

# Load environment variables
load_dotenv()
BOT_TOKEN = os.getenv("BOT_TOKEN")

# Enable logging
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO,
)
logger = logging.getLogger(__name__)

# Active timers cache...
# See the full bot.py file in the repository root for execution instructions.
`;

export default function App() {
  return (
    <div className="min-h-screen bg-[#070b15] text-slate-100 flex flex-col items-center justify-center p-4 md:p-8 selection:bg-sky-500/30 selection:text-sky-200">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-sky-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Centered Telegram Simulator container */}
      <div className="w-full max-w-2xl h-[620px] z-10">
        <TelegramSimulator />
      </div>
    </div>
  );
}

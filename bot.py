#!/usr/bin/env python3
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
    Application,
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

# Active timers cache (In-memory, but designed to easily swap to Redis)
# Structure: { f"{chat_id}_{message_id}": { "end_time": timestamp, "duration": seconds, "task": asyncio.Task } }
active_timers = {}

# User Timezone preferences
# Structure: { user_id: "timezone_string" }
user_timezones = {}


def parse_duration(time_str: str) -> int:
    """
    Parses dynamic duration strings (e.g., '10s', '5m', '2h', '1d', '240') and returns total seconds.
    """
    time_str = time_str.strip().lower()
    
    # Check if purely digits
    if time_str.isdigit():
        return int(time_str)

    # Regex search for groups
    pattern = r"^(\d+)([shmd])$"
    match = re.match(pattern, time_str)
    if not match:
        raise ValueError("Invalid time format. Use formats like: 30s, 10m, 2h, or 1d.")
    
    value = int(match.group(1))
    unit = match.group(2)
    
    if unit == "s":
        return value
    elif unit == "m":
        return value * 60
    elif unit == "h":
        return value * 3600
    elif unit == "d":
        return value * 86400
    else:
        raise ValueError("Unknown time units.")


def generate_progress_bar(remaining: int, total: int, width: int = 12) -> str:
    """
    Generates an elegant, modern, minimal text-based progress indicator.
    Avoids heavy retro block designs and simulates fluid motion using custom text frames.
    Example: ━━⬤━━━━━━ (indicating progress slider style)
    """
    if total <= 0:
        percent = 1.0
    else:
        percent = max(0.0, min(1.0, 1.0 - (remaining / total)))
    
    # Determine dot position
    dot_position = int(percent * (width - 1))
    
    # Construct a sleek horizontal layout using continuous line symbols and a filled tracker
    bar_chars = []
    for i in range(width):
        if i == dot_position:
            bar_chars.append("●")  # Modern focal slider node
        else:
            bar_chars.append("─")  # Continuous hairline frame
            
    progress_percentage = int(percent * 100)
    return f"{''.join(bar_chars)} ({progress_percentage}%)"


def format_remaining_time(seconds: int) -> str:
    """
    Formats remaining seconds to a highly readable countdown format (Days, Hours, Minutes, Seconds).
    """
    if seconds <= 0:
        return "00s"
        
    days = seconds // 86400
    hours = (seconds % 86400) // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    
    parts = []
    if days > 0:
        parts.append(f"{days}d")
    if hours > 0:
        parts.append(f"{hours:02d}h")
    if minutes > 0 or hours > 0:
        parts.append(f"{minutes:02d}m")
    parts.append(f"{secs:02d}s")
    
    return " ".join(parts)


async def countdown_updater(
    context: ContextTypes.DEFAULT_TYPE,
    chat_id: int,
    message_id: int,
    duration: int,
    user_tz_str: str,
):
    """
    Asynchronous task running per countdown. Smoothly edits the target message
    periodically while fully respecting Telegram's strict rate limits.
    """
    start_time = asyncio.get_event_loop().time()
    timer_key = f"{chat_id}_{message_id}"
    
    # Retrieve target timezone
    try:
        tz = pytz.timezone(user_tz_str)
    except Exception:
        tz = pytz.utc
        
    try:
        for elapsed in range(duration + 1):
            remaining = duration - elapsed
            
            # Dynamic tick frequency rule for Rate limit protection & smoothness
            # - Update every single second in the final minute.
            # - Update every 2 seconds for high-precision transitions when duration is under 5 min.
            # - Update every 5 seconds for medium ranges under 15 min.
            # - Update every 10-30 seconds for long duration hours/days.
            should_update = False
            if remaining == 0:
                should_update = True
            elif remaining <= 60:
                # Always tick every single second during the final minute
                should_update = True
            elif remaining <= 300:
                # Tick every 2 seconds for high-precision
                should_update = (remaining % 2 == 0)
            elif remaining <= 900:
                # Tick every 5 seconds
                should_update = (remaining % 5 == 0)
            else:
                # Tick every 15 seconds for long runs
                should_update = (remaining % 15 == 0)
                
            if should_update:
                # Calculate current local target completion datetime
                now_epoch = datetime.now(pytz.utc).timestamp()
                end_epoch = now_epoch + remaining
                completion_dt = datetime.fromtimestamp(end_epoch, tz)
                time_fmt = completion_dt.strftime("%I:%M:%S %p %Z")
                
                # Render content
                progress_bar = generate_progress_bar(remaining, duration)
                time_repr = format_remaining_time(remaining)
                
                if remaining > 0:
                    text = (
                        f"⏳ *ACTIVE COUNTDOWN*\n"
                        f"━━━━━━━━━━━━━━━━━━━━━\n"
                        f"⏱ *Remaining:* `{time_repr}`\n"
                        f"📊 *Progress:* `{progress_bar}`\n"
                        f"🌐 *Target Zone:* `{tz.zone}`\n"
                        f"⏰ *Completes:* `{time_fmt}`\n"
                        f"━━━━━━━━━━━━━━━━━━━━━\n"
                        f"_Keep continuous track of this timer_"
                    )
                else:
                    text = (
                        f"🎉 *COUNTDOWN COMPLETE!*\n"
                        f"━━━━━━━━━━━━━━━━━━━━━\n"
                        f"🏁 *Finished:* `{duration}s` timer has completed!\n"
                        f"📅 *Timestamp:* `{completion_dt.strftime('%b %d, %Y - %I:%M:%S %p')}`\n"
                        f"✨ *System event has successfully resolved.*\n"
                        f"━━━━━━━━━━━━━━━━━━━━━"
                    )
                
                try:
                    await context.bot.edit_message_text(
                        chat_id=chat_id,
                        message_id=message_id,
                        text=text,
                        parse_mode="Markdown",
                    )
                except RetryAfter as e:
                    # Respect API limits directly
                    logger.warning(f"Rate limit hit globally. Sleeping for {e.retry_after}s")
                    await asyncio.sleep(e.retry_after)
                except BadRequest as e:
                    if "Message is not modified" in str(e):
                        pass
                    elif "Message to edit not found" in str(e):
                        logger.warning(f"Message {message_id} in {chat_id} was deleted. Stopping timer.")
                        break
                    else:
                        logger.error(f"Telegram BadRequest during edit: {e}")
                except Exception as e:
                    logger.error(f"Unexpected exception during message update: {e}")
                    
            # Non-blocking pause for 1 second
            await asyncio.sleep(1)
            
    except asyncio.CancelledError:
        logger.info(f"Countdown task {timer_key} was manually cancelled.")
    finally:
        # Cleanup when finished or cancelled
        active_timers.pop(timer_key, None)


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Greets the users and guides them through correct setups.
    """
    user_id = update.effective_user.id
    tz_current = user_timezones.get(user_id, "UTC")
    
    guide_text = (
        f"🙋‍♂️ *Welcome to the Live Countdown Bot!*\n\n"
        f"I specialize in smoothly updating, zero-lag, real-time message timers. "
        f"Simply spawn countdowns and watch them tick directly in line without command noise!\n\n"
        f"⚡ *Quick Command Syntax:*\n"
        f"• `/countdown <duration>` - Spawns a timer (e.g. `10m`, `1h`, `45s`, `2d`)\n"
        f"• `/timezone <timezone>` - Adjusts your personal clock (e.g. `America/New_York`, `Asia/Tokyo`)\n\n"
        f"⚙️ *Current Zone:* `{tz_current}`\n"
        f"👥 *Groups/Channels:* Add me as an Administrator to bring live, dynamic tracking elements to your communities!"
    )
    await update.message.reply_text(guide_text, parse_mode="Markdown")


async def set_timezone(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Sets custom pyTZ timezones for localized completion times.
    """
    user_id = update.effective_user.id
    if not context.args:
        await update.message.reply_text(
            "⚠️ *Usage:* `/timezone <location_string>`\n"
            "Example: `/timezone Europe/London` or `/timezone America/New_York`",
            parse_mode="Markdown"
        )
        return
        
    tz_input = context.args[0].strip()
    try:
        # Validate timezone name
        pytz.timezone(tz_input)
        user_timezones[user_id] = tz_input
        await update.message.reply_text(
            f"✅ *Success:* Your default timezone is now set to `{tz_input}`.",
            parse_mode="Markdown"
        )
    except pytz.UnknownTimeZoneError:
        await update.message.reply_text(
            "❌ *Unknown Timezone!*\n"
            "Please provide a valid IANA database location name (e.g. `Europe/Paris`, `Asia/Kolkata`, `UTC`).",
            parse_mode="Markdown"
        )


async def countdown(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Triggers a live timer edit event based on the requested duration.
    """
    user_id = update.effective_user.id
    chat_id = update.effective_chat.id
    
    if not context.args:
        await update.message.reply_text(
            "⚠️ *Usage:* `/countdown <duration>`\n"
            "Examples: `/countdown 30s`, `/countdown 10m`, `/countdown 1h`",
            parse_mode="Markdown"
        )
        return

    duration_str = context.args[0]
    try:
        duration_secs = parse_duration(duration_str)
    except ValueError as e:
        await update.message.reply_text(f"❌ {str(e)}", parse_mode="Markdown")
        return

    # Maximum limit checks to prevent memory bloat/abuses (e.g. cap at 30 days)
    if duration_secs <= 0:
        await update.message.reply_text("❌ *Error:* Duration must be greater than zero seconds.")
        return
    if duration_secs > 2592000:  # 30 days
        await update.message.reply_text("❌ *Error:* Max permitted timer duration is limited to 30 days.")
        return

    # Get timezone config
    user_tz = user_timezones.get(user_id, "UTC")
    
    # Send base placeholder message immediately
    initial_msg = await update.message.reply_text(
        "⏳ *Initializing synchronization clock...*",
        parse_mode="Markdown"
    )
    
    # Spawn the live updating task non-blockingly
    msg_id = initial_msg.message_id
    timer_key = f"{chat_id}_{msg_id}"
    
    # If key exists, cancel original task to overwrite
    if timer_key in active_timers:
        active_timers[timer_key]["task"].cancel()
        
    loop = asyncio.get_running_loop()
    task = loop.create_task(
        countdown_updater(context, chat_id, msg_id, duration_secs, user_tz)
    )
    
    active_timers[timer_key] = {
        "end_time": loop.time() + duration_secs,
        "duration": duration_secs,
        "task": task
    }


def main():
    """
    Launches the application via bot polling setup.
    """
    if not BOT_TOKEN or "MY_BOT_TOKEN" in BOT_TOKEN:
        logger.fatal("Missing BOT_TOKEN in environment config. Please define correct variable values.")
        print("\n=== SYSTEM CONFIG WORKFLOW INSTRUCTIONS ===")
        print("Please configure BOT_TOKEN inside your .env file or Railway secrets dashboard.")
        print("Obtain this token via Telegram by messaging @BotFather.")
        print("===========================================\n")
        return

    logger.info("Initializing Telegram Live Countdown Bot engine...")
    app = ApplicationBuilder().token(BOT_TOKEN).build()

    # Match commands
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", start))
    app.add_handler(CommandHandler("timezone", set_timezone))
    app.add_handler(CommandHandler("countdown", countdown))

    logger.info("Bot starting up! Press Ctrl+C in console to terminate.")
    
    # Standard Polling startup for simple deploy
    app.run_polling()


if __name__ == "__main__":
    main()

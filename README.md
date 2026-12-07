# CHRONOFLOW — Smart Student OS & Focus Telemetry Dashboard

A full-stack productivity and study telemetry web application built with **Next.js (React)**, **TypeScript**, **Tailwind CSS**, **Node.js API Routes**, **Web Audio API**, and **PostgreSQL (Supabase)**.

## Features
- **Precision Pomodoro Focus Timer**: Customizable Focus, Short Break, and Long Break intervals with automatic session logging.
- **Built-In Web Audio Ambient Sound Synthesizer**: Generates real-time Rain, Brown Noise, and Café hum using the browser's native Web Audio API—zero external MP3 files required.
- **GitHub-Style Study Contribution Heatmap**: 24-week daily study intensity grid tracking focus minutes per day.
- **Task & Exam Planner**: Priority-tagged study tasks with due dates, subject filters, and instant completion toggles.
- **Dual-Mode Persistence Engine**: Works out of the box with browser `localStorage`, and automatically upgrades to **PostgreSQL via Supabase** when environment variables are configured.

## Local Setup

1. Install dependencies:
   ```bash
   npm.cmd install
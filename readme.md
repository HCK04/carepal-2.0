# CarePal
### AI-Powered Mental Health Companion for Students

---

# Overview

CarePal is a hybrid hardware/software mental wellness companion designed specifically for students during study sessions and academic stress periods.

The system combines:
- a physical smart companion device,
- real-time emotional support,
- study wellness monitoring,
- and a calm digital experience.

Unlike traditional productivity tools that focus only on performance and output, CarePal focuses on the student's emotional well-being while studying.

The project aims to reduce:
- burnout,
- stress accumulation,
- unhealthy study habits,
- emotional isolation,
- and study-related anxiety.

CarePal is NOT a medical or diagnostic tool.
It is a wellness and emotional support assistant.

---

# Main Problem

Students often:
- study for long periods without breaks,
- ignore signs of stress,
- feel isolated during exams,
- experience anxiety and burnout,
- and lack accessible emotional support.

Traditional mental health solutions:
- can be expensive,
- intimidating,
- inaccessible,
- or unavailable during study moments.

Most productivity apps optimize grades.
Very few optimize student well-being.

CarePal introduces emotional awareness directly into the student's study environment.

---

# Main Goal

Create a calm, emotionally supportive, and intelligent study companion that:
- detects stress indicators,
- encourages healthy habits,
- improves study balance,
- and helps students maintain emotional wellness.

---

# Core Concept

A small desk companion device communicates with a React-based application.

The companion:
- reacts to stress,
- changes visual states,
- provides calming interactions,
- and assists during study sessions.

The software:
- tracks mood,
- analyzes study behavior,
- generates wellness suggestions,
- and visualizes emotional trends.

---

# Key Features

## 1. Emotional Check-In

Students can log:
- mood,
- stress level,
- energy,
- motivation.

Examples:
- Calm
- Focused
- Overwhelmed
- Tired
- Anxious

The system adapts recommendations based on emotional state.

---

## 2. Smart Study Session Monitoring

CarePal tracks:
- study duration,
- break frequency,
- inactivity,
- emotional changes.

If prolonged stress or fatigue is detected:
- the app suggests breaks,
- breathing exercises,
- hydration reminders,
- or calming activities.

---

## 3. Stress Visualization Through Hardware

The physical companion displays emotional feedback using:
- RGB lighting,
- gentle animations,
- sounds,
- or subtle vibrations.

Example states:
- Green → Focused
- Yellow → Fatigued
- Red → Stressed
- Blue → Calm

The hardware creates emotional presence and interaction.

---

## 4. Wellness Recommendations

The AI engine suggests:
- breathing exercises,
- Pomodoro breaks,
- hydration reminders,
- focus sessions,
- motivational support,
- calming sounds.

Recommendations should feel supportive and non-invasive.

---

## 5. Mood & Wellness Dashboard

The app visualizes:
- mood trends,
- stress evolution,
- study consistency,
- session history,
- wellness statistics.

The interface must remain minimal and calming.

---

# Hardware Architecture

## Recommended Hardware

### Microcontroller
- ESP32 (preferred)
OR
- Arduino Uno

### Additional Components
- RGB LEDs / LED Ring
- Small OLED Display
- Buzzer / Speaker
- Push Button or Touch Sensor
- Optional Heart Rate Sensor

---

# Hardware Responsibilities

The companion device should:
- receive emotional states from the app,
- display visual feedback,
- trigger calming interactions,
- synchronize study sessions,
- and provide ambient emotional presence.

---

# Software Stack

## Frontend
- React
- React Native (optional for mobile)
- TailwindCSS
- Framer Motion (minimal animations)

## Backend
- Node.js
- Express.js

## Database
- Firebase
OR
- MongoDB

## Communication
- WebSocket
OR
- Bluetooth / Wi-Fi via ESP32

---

# AI & Emotional Logic

The AI system does NOT require advanced machine learning.

Simple and effective approaches are preferred:
- sentiment analysis,
- rule-based stress scoring,
- behavioral analysis,
- emotional classification.

The project should prioritize:
- responsiveness,
- simplicity,
- usability,
- emotional design.

---

# Emotional Intelligence Logic

## Input Signals
- Study duration
- Mood check-ins
- Break frequency
- Optional biometric data
- User interactions

## Emotional State Calculation
The system estimates:
- focus level,
- stress level,
- emotional fatigue,
- study health balance.

## Output Actions
- visual feedback,
- recommendations,
- break reminders,
- calming exercises,
- motivational support.

---

# System Architecture

```text
 ┌─────────────────────┐
 │      Student        │
 └──────────┬──────────┘
            │
            ▼
 ┌─────────────────────┐
 │   React Application │
 │  Mood + Dashboard   │
 └──────────┬──────────┘
            │
            ▼
 ┌─────────────────────┐
 │ Emotional AI Engine │
 │ Stress Analysis     │
 │ Recommendation Sys  │
 └──────────┬──────────┘
            │
            ▼
 ┌─────────────────────┐
 │ ESP32 / Arduino Bot │
 │ LEDs + Sensors      │
 │ Ambient Feedback    │
 └─────────────────────┘

 UI/UX Design Direction
Main Design Philosophy

The interface should feel:

emotionally safe,
calm,
modern,
minimal,
soft,
and distraction-free.

The UI should NEVER:

overload the user,
use aggressive colors,
feel gamified,
or appear visually noisy.

The interface must communicate emotional comfort.

UI Style Guidelines
Design Language
Soft minimalism
Mental wellness aesthetic
Calm ambient atmosphere
Clean spacing
Rounded components
Subtle motion only
Color Palette
Primary Colors
Soft Off-White
Warm Gray
Muted Blue
Desaturated Sage Green
Calm Lavender accents
Avoid
Neon colors
Oversaturated gradients
Heavy shadows
Harsh contrast
Excessive animations
Typography

Recommended:

Inter
SF Pro
Poppins (light usage)

Typography should:

feel breathable,
highly readable,
and emotionally soft.
Motion Design

Animations must be:

slow,
subtle,
smooth,
calming.

Use:

fade transitions,
soft glow effects,
ambient pulse animations.

Avoid:

bouncing,
flashy transitions,
rapid movements.
Dashboard Layout
Main Sections
1. Welcome Area

Shows:

greeting,
emotional state,
daily encouragement.
2. Current Study Session

Displays:

session timer,
stress indicator,
focus state.
3. Emotional Status Card

Visual emotional summary:

Calm
Focused
Tired
Overwhelmed
4. Wellness Suggestions

Examples:

“Take a 5-minute breathing break.”
“You’ve studied for 90 minutes.”
“Drink some water.”
“Your stress level appears elevated.”
5. Mood History

Simple graphs showing:

stress trends,
emotional balance,
study consistency.
Unique Experience Goals

The project should feel:

comforting,
emotionally intelligent,
personal,
and human-centered.

The robot should behave like:

a quiet supportive presence,
NOT
a loud assistant or productivity machine.
Accessibility Goals

The interface should:

support dark mode,
maintain high readability,
reduce cognitive overload,
and minimize eye strain.
Suggested User Flow
Study Session Example
Student starts a study session.
CarePal activates focus mode.
System tracks session duration.
Emotional fatigue increases.
CarePal glows yellow softly.
App recommends breathing exercise.
Student takes break.
Emotional state stabilizes.
Dashboard updates wellness metrics.
Important Ethical Notes

CarePal:

does NOT diagnose mental illness,
does NOT replace therapists,
does NOT provide medical treatment.

It is a:

wellness assistant,
emotional support companion,
and preventive support tool.
Future Possibilities

Potential future extensions:

voice interaction,
emotion detection via webcam,
AI conversational support,
smartwatch integration,
therapist dashboard,
collaborative study wellness rooms.
Main Innovation

CarePal combines:

ambient emotional interaction,
study wellness support,
and physical companionship.

Instead of optimizing only productivity,
CarePal optimizes the student's emotional experience while learning.

Hackathon Focus

The project should prioritize:

Strong emotional impact
Clean UX/UI
Working prototype
Clear storytelling
Human-centered design
Simplicity with purpose

Complexity is NOT the goal.

Clarity, usefulness, and emotional resonance are the priority.

Final Vision Statement

CarePal transforms a student's study environment into a calm, emotionally aware space that encourages healthier learning habits, reduces burnout, and supports mental well-being through intelligent ambient interaction.

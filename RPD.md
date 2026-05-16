Product Requirements Document
YuraType — Typing Speed Test Application

1. Overview
Product Name: YuraType
Goal: A web-based typing speed test application where users can measure their typing speed individually or compete against others in real-time multiplayer sessions.
Tech Stack:

Frontend: React
Backend: NestJS
Real-time communication: WebSockets (via NestJS Gateway)
Database: MongoDB
Authentication: Google OAuth 2.0


2. Authentication
2.1 Google Login

Users must login with Google before accessing any feature
On first visit, users are redirected to the login page
After successful Google OAuth, the system creates or retrieves the user's account based on their Google ID
JWT token is issued after login and stored on the client for subsequent requests
Users can log out at any time

Data stored from Google profile:

Google ID
Display name
Email
Profile picture URL

2.2 Auth Flow
User visits YuraType
        ↓
Not logged in → Login Page
        ↓
Click "Login with Google"
        ↓
Google OAuth 2.0
        ↓
Backend verifies token → creates/finds user in MongoDB
        ↓
JWT issued → user enters app

3. Core Features (Phase 1)
3.1 Solo Typing Test

The system displays a short, simple English sentence to the user
The timer starts automatically when the user begins typing
The system tracks each keystroke in real time
When the user completes the sentence, the system stops the timer and calculates the result

Metrics displayed at the end:

WPM (Words Per Minute)
CPM (Characters Per Minute)
Accuracy (%)
Time taken (seconds)

3.2 Sentence Pool (Phase 1 — Simple English)
A small curated set of simple sentences, randomly selected per session:

"the quick brown fox jumps over the lazy dog"
"practice makes perfect"
"typing speed improves with daily practice"
"a journey of a thousand miles begins with a single step"
"the sun rises in the east and sets in the west"
"hard work and dedication lead to success"
"keep it simple and focus on what matters"
"every great developer you know got there by solving problems"


4. Multiplayer Feature (Phase 2)
4.1 Session / Room System

A logged-in user can create a room and receive a shareable Room Code
Other logged-in users join the room by entering the Room Code
The room host can start the race when all players are ready
All players in the room type the same sentence

4.2 Real-Time Race

As each player types, their progress is synced via WebSocket to all other players in the room
A live progress bar is shown for each player with their Google display name and profile picture
The race ends when the first player completes the sentence — other players can still finish
Final leaderboard is shown with rankings, WPM, accuracy, and finish time

4.3 Real-Time Data Flow (WebSocket Events)
EventDirectionDescriptionjoin_roomClient → ServerUser joins a roomplayer_readyClient → ServerUser signals readyrace_startServer → All ClientsRace beginstyping_progressClient → ServerUser's current progress %player_progressServer → All ClientsBroadcast all players' progressrace_finishServer → All ClientsFinal leaderboard

5. User Stories
As a new user:

I want to log in with my Google account so I don't need to create a new password
I want my profile picture and name from Google to appear in the app automatically

As a solo user:

I want to see a sentence to type so I can test my speed
I want the timer to start automatically when I begin typing
I want to see my WPM, accuracy, and time when I finish

As a multiplayer user:

I want to create a room and share a code with friends
I want to see all players' live progress during the race
I want to see the final leaderboard when the race ends


6. Out of Scope (Phase 1)

Multiple languages
Tournament bracket system
Leaderboard history
Mobile app


7. Future Phases
PhaseFeaturePhase 3Tournament bracket system with diagramsPhase 4Multiple language supportPhase 5Personal history, global leaderboard
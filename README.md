# JOLLY JOLT – Santa's Chimney Delivery

**Jolly Jolt** is a Christmas-themed browser arcade game where players control Santa as he flies across a snowy village, delivering gifts to matching houses while avoiding obstacles. The objective is to deliver as many gifts as possible, earn points, maintain delivery streaks, and achieve a high score before time runs out.

The game combines simple controls, interactive gameplay, a festive visual environment, and a scoring system to create an engaging arcade experience.

## Overview

Santa has an important task: deliver the right gift to the right house. Players must navigate through a snowy village, identify the correct chimney, avoid obstacles, and complete deliveries within a limited time.

As the game progresses, additional houses are introduced, increasing the challenge and requiring better coordination and accuracy.

## Features

- **Interactive Gameplay:** Control Santa's movement across a continuously scrolling Christmas village.
- **Gift Matching System:** Deliver gifts to houses based on their assigned colors and symbols.
- **Progressive Difficulty:** New house types are introduced as the game progresses.
- **Obstacle Avoidance:** Navigate around kites, birds, hot-air balloons, ice blocks, clouds, and Christmas decorations.
- **Scoring System:** Earn points for correct deliveries, consecutive streaks, milestone deliveries, and collecting sky stars.
- **Lives System:** Start with three lives and avoid collisions to keep playing.
- **Timer-Based Challenge:** Complete as many deliveries as possible within two minutes.
- **Leaderboard:** Save and view the top 10 scores stored in the browser.
- **High Score Tracking:** Keep track of your best score across game sessions.
- **Sound Controls:** Enable or disable game audio.
- **Pause and Resume:** Pause the game and continue whenever needed.
- **Responsive Design:** Play on desktop and mobile devices with appropriate controls.

## Gameplay and Scoring

| Action | Points |
|---|---:|
| Correct chimney delivery | +10 |
| Consecutive delivery streak | +2 per streak |
| Every 5 successful deliveries | +15 |
| Collecting a sky star | +5 |
| Incorrect chimney delivery | -5 |

The game starts with four house types. Additional houses are introduced at different stages, making gift matching progressively more challenging.

## Controls

### Desktop

| Key | Action |
|---|---|
| W / A / S / D | Move Santa |
| Arrow Keys | Control movement |
| Spacebar | Deliver the gift |
| Escape | Pause or resume |

### Mobile

- Use the on-screen joystick to control Santa's movement.
- Use the Drop button to deliver gifts.

## Technologies Used

- **HTML5:** Provides the structure of the game interface.
- **CSS3:** Handles styling, animations, responsive layouts, and visual effects.
- **JavaScript:** Implements game logic, movement, collision detection, scoring, and user interactions.
- **HTML Canvas API:** Used to render the game environment and animated elements.
- **Web Audio API:** Handles game sound effects and audio interactions.
- **Local Storage:** Stores high scores, leaderboard entries, sound preferences, and player information in the browser.

The project is built using vanilla HTML, CSS, and JavaScript without external frameworks or libraries.

## Project Structure

```text
Santa-Rush-2/
│
├── index.html      # Game interface and screen structure
├── style.css       # Styling, animations, and responsive design
├── script.js       # Game logic and interactive functionality
└── README.md       # Project documentation
```

## Getting Started

Follow these steps to run the game locally.

### 1. Clone the Repository

```bash
git clone https://github.com/dishin11/Santa-Rush-2.git
```

### 2. Navigate to the Project Folder

```bash
cd Santa-Rush-2
```

### 3. Run the Game

Open `index.html` in your web browser.

No additional installation or dependency setup is required.

## Leaderboard and Data Storage

The game uses browser Local Storage to maintain:

- Player leaderboard entries
- Best score
- Sound preferences
- Last entered player name

Leaderboard data is stored locally in the browser and is not shared across different users or devices.

## Future Improvements

Potential improvements include:

- Online multiplayer functionality.
- A shared global leaderboard.
- Additional game environments and challenges.
- More character and visual customization options.
- Additional gameplay modes and achievements.



**JOLLY JOLT – Santa's Chimney Delivery**

A festive arcade game built with HTML, CSS, JavaScript, and Canvas API.

# Product Requirements Document (PRD)

# Scrabble AI Assistant

Version: 1.0 MVP
Status: In Development
Date: July 2, 2026

---

# 1. Product Overview

Scrabble AI Assistant is an AI-powered move suggestion application designed to help players during real-world Scrabble gameplay.

The application is not intended to replace the actual board game. Instead, it functions as a companion tool where users manually maintain game state and receive intelligent move suggestions.

The system simulates a complete Scrabble environment by tracking:

* Board state
* Player racks
* Tile bag
* Scores
* Move history
* Turn history

The AI engine computes and recommends the top five possible moves based on the current state.

The MVP supports local two-player gameplay simulation within one device.

Supported platforms:

* Desktop web
* Mobile web
* Android application
* iOS application

---

# 2. Problem Statement

Scrabble players often experience difficulty:

* Finding optimal word placements
* Tracking remaining tiles
* Calculating future opportunities
* Remembering move history
* Managing game state manually

Competitive players may also want assistance during practice and analysis.

Current tools often focus on word finding only and do not simulate complete game state accurately.

---

# 3. Proposed Solution

Provide a Scrabble assistant that mirrors a real game environment.

Users manually manage:

* Existing board letters
* Current rack letters
* Drawn tiles
* Player turns

The system automatically:

* Validates moves
* Updates scores
* Tracks tile bag status
* Saves move history
* Computes top move suggestions

---

# 4. Target Users

## Primary Users

### Casual Players

Players seeking help while playing with friends or family.

Goals:

* Better move suggestions
* Easier score tracking

---

### Competitive Players

Players preparing for tournaments.

Goals:

* Study optimal moves
* Practice strategy

---

### Tournament Players

Advanced users requiring accurate simulation.

Goals:

* Analyze games
* Improve performance

---

# 5. Product Goals

Primary goals:

* Deliver accurate move suggestions
* Simulate real Scrabble game state
* Support multiple dictionaries
* Maintain game history

Secondary goals:

* Cross-platform support
* Fast suggestion generation
* Replay previous games

---

# 6. Success Metrics

MVP success indicators:

### Performance

AI suggestion generation:

* Less than 3 seconds average response time

Move validation:

* Less than 500 milliseconds

---

### Usage

* Average session length >10 minutes
* Multiple games played per user session
* Replay feature usage

---

### Quality

* Move validation accuracy: 100%
* Dictionary lookup accuracy: 100%

---

# 7. MVP Features

## 7.1 Game Setup

Users can:

* Start a new game
* Select dictionary
* Initialize players

Available dictionaries:

* TWL
* CSW

Dictionary selection is locked after game creation.

---

## 7.2 Two Player Local Simulation

Initial MVP:

* Two players
* Same device
* Turn-by-turn play

Flow:

Player 1 Turn

↓

Player 2 Turn

↓

Repeat

---

## 7.3 Board Management

Board specifications:

* 15x15 board

Features:

* Tap-to-place letters
* Drag-and-drop tiles
* Remove placed tiles
* Highlight premium squares

Special tiles:

* Double Letter
* Triple Letter
* Double Word
* Triple Word

---

## 7.4 Rack Management

Each player has:

* Seven rack slots

Features:

* Add letters
* Remove letters
* Reorder letters
* Replace letters manually

### Rack presentation

The rack must be presented as a physical Scrabble-style tile row, with one
visible tile for each occupied slot and a maximum of seven slots. The visual
reference is the supplied rack photo:

Only the bottom rack in the reference is in scope. The board, board tiles,
premium-square colors, and board layout shown above it are contextual and are
not part of this rack presentation requirement.

* Tiles remain in a single horizontal row on supported phone widths.
* Each tile uses a warm cream face, a muted gold border, a subtle lower shadow,
  a dark high-contrast letter, and a small point value anchored near the
  bottom-right corner.
* The row is centered within its available width and respects the device safe
  area and horizontal page padding.
* Empty slots do not render as fake letters; the empty state instead preserves
  the rack's structure and makes the next available slot clear.
* A selected tile, drag/reorder state, blank tile, and disabled state must be
  distinguishable without relying on color alone.
* The rack remains editable with touch, keyboard, and assistive technology.

### Responsive rack requirements

The iPhone 17 Pro portrait layout is the primary mobile target. The rack must
fit without horizontal page scrolling at the device's portrait CSS viewport;
the implementation should use the exact simulator/device viewport when
available and also be checked at 375px, 390px, and 430px widths. On desktop,
the rack should remain a compact centered row rather than stretching tiles to
fill the full page.

The rack interaction model must be preserved across breakpoints:

* tap a tile to select it;
* drag or keyboard-reorder tiles;
* add, replace, and remove letters;
* represent `?` as a blank tile worth zero points;
* cap the rack at seven tiles and keep letter validation unchanged.

---

## 7.5 Tile Bag Tracking

System tracks:

* Remaining letters
* Remaining quantities
* Used tiles

Tile bag updates after:

* Move completion
* Tile draw

---

## 7.6 Move Validation

System validates:

* Word existence
* Letter placement rules
* Board connectivity
* Tile availability
* Cross-word validity

Invalid moves return errors.

---

## 7.7 AI Suggestion Engine

AI computes:

Top 5 move recommendations.

Each suggestion includes:

* Word
* Position
* Direction
* Score
* Tiles used

Ranking:

Highest immediate score first.

Future versions may include:

* Strategic evaluation
* Defensive play
* Endgame calculations

---

## 7.8 Move History

Store:

* Turn number
* Player
* Word played
* Score gained
* Rack used

---

## 7.9 Replay System

Users can:

* Replay moves sequentially
* Move forward
* Move backward
* Jump to specific turns

---

## 7.10 Score Tracking

Track:

Player score

Player cumulative score

Turn score history

---

# 8. Non-Functional Requirements

## Performance

Suggestion generation:

<3 seconds

Board updates:

<100 milliseconds

---

## Reliability

* No data loss during gameplay
* Save game state automatically

---

## Scalability

Architecture should support:

* Accounts
* Cloud sync
* Multiplayer

in future releases

---

## Responsiveness

Must support:

Desktop

Tablet

Mobile

Rack-specific responsive acceptance:

* Seven populated tiles are fully visible at the iPhone 17 Pro portrait
  target without clipping, wrapping, or page-level horizontal scrolling.
* The rack remains legible and touchable at the smallest supported mobile test
  width.
* Desktop keeps the same tile proportions and interaction semantics while
  allowing comfortable spacing around the rack.

---

## 8.1 Rack UI verification requirements

The rack change is complete only after the following states are checked on
mobile and desktop:

* empty rack;
* one tile;
* seven ordinary tiles;
* seven tiles containing a blank (`?`);
* duplicate letters and mixed-case input;
* selected tile and reordered tile;
* add/remove/replace at the seven-tile limit;
* invalid characters and input beyond seven letters;
* narrow viewport with the on-screen keyboard open;
* keyboard navigation and screen-reader labels.

Regression checks must confirm that analysis receives the same normalized rack
string as before and that no server endpoint or persisted game data contract
changes are required.

---

# 9. Technical Requirements

Frontend Web:

* Next.js

Frontend Mobile:

* React Native

Backend:

* Django REST Framework

Database:

* PostgreSQL

Dictionary Engine:

* TWL word list
* CSW word list

Future optimization:

* Trie structure
* Indexed search
* Cached move generation

---

# 10. User Flow

```mermaid
flowchart TD

A[Start Game]

B[Choose Dictionary]

C[Initialize Players]

D[Initialize Empty Board]

E[Player Places Move]

F[Validate Move]

G[Update Rack]

H[Update Tile Bag]

I[Compute Suggestions]

J[Save Turn]

K[Next Player]

A --> B
B --> C
C --> D
D --> E
E --> F
F --> G
G --> H
H --> I
I --> J
J --> K
K --> E
```

---

# 11. Out of Scope (MVP)

The following are intentionally excluded:

### Multiplayer online play

### User accounts

### Authentication

### Friends system

### Chat system

### Cloud synchronization

### AI strategic valuation

### Tournament matchmaking

### Voice input

### Camera OCR board scanning

### Multiplayer across devices

---

# 12. Risks

## Large search space

Challenge:

Generating all legal moves can become computationally expensive.

Mitigation:

* Trie dictionary structures
* Caching
* Incremental board computation

---

## State synchronization complexity

Challenge:

Board state, rack state, and tile bag state must always remain consistent.

Mitigation:

* Centralized game state model
* Turn validation pipeline

---

# 13. Future Features

Version 2+

* Account system
* Online multiplayer
* Cloud save
* AI strategy engine
* Board OCR scanning
* Voice commands
* Statistical analysis
* Endgame solver
* Tournament mode
* Puzzle mode

---

End of PRD

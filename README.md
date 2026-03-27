# Candy Crush
I created this project because I love puzzle games and wanted to learn how match-3 games work. Therefore, I decided to make my version of Candy Crush using HTML, CSS, and JavaScript.

## What I Learned
- How to use setInterval to call crush -> slide -> generate in a loop
- How to HTML drag and drop
- How to represent a 2D grid as an array of DOM objects
- How to detect a match-3 pattern in rows and columns
- How to slide down candies after a match
- How to validate swaps and reverse invalid swaps automatically

## Struggles I Faced
- Getting the swap functionality right. Only adjacent candies can be swapped
- How to reverse a swap automatically when no match is made
- How to prevent loops where newly generated candies instantly make a match

## Features of My Project
- Drag and swap adjacent candies to create a set of 3 or more in a row
- Number of colors: 6 colors -> Blue, Orange, Green, Yellow, Red, Purple
- Matched candies are cleared from the board, and the board slides down
- Candies appear at the top of the board to keep the game going
- Live score system: earn 30 points per candy crushed
- Board size: 9x9 grid for a full board

## Score Breakdown
| Match  | Candies Crushed | Points  |
|--------|-----------------|---------|
| Row    | 3 candies       | 90 pts  |
| Column | 3 candies       | 90 pts  |
| Combo  | 6 candies       | 180 pts |

## Technology Used
- HTML5
- CSS3
- JavaScript (Vanilla)

## How to play
1. Open `index.html` in your browser -> no setup needed, just double-click
2. Drag a candy and drop it onto an adjacent candy to swap
3. Match **3 or more** of the same colour in a row or column to score
4. Candies slide down and new ones appear automatically
5. Earn **combo bonuses** by  chaining back-to-back matches
6. Reach the level threshold to level up -> the higher the level, the harder it gets!
7. Keep matching to beat your high score!

if you enjoyed my project, please:
- Star the repository, it really helps
- More support = more motivation to build more fun projects
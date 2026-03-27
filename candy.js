/* ══════════════════════════════════════════════
   CANDY CRUSH  –  candy.js
   ══════════════════════════════════════════════ */

var candies    = ["Blue", "Orange", "Green", "Yellow", "Red", "Purple"];
var board      = [];
var rows       = 9;
var columns    = 9;

var score      = 0;
var bestScore  = 0;
var level      = 1;
var comboCount = 0;
var soundOn    = true;

/* FIX: parameter was named lv1 (digit one) but body used lvl — ReferenceError.
        Fixed parameter name to lvl. */
function levelThreshold(lvl) { return lvl * 2000; }

var currTile;
var otherTile;

/* ── Audio (Web Audio API) ─────────────────────── */
var audioCtx = null;

function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

function playTone(frequency, type, duration, gainVal, delay) {
    if (!soundOn) return;
    try {
        var ctx  = getAudioCtx();
        var osc  = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(frequency, ctx.currentTime + (delay || 0));
        gain.gain.setValueAtTime(gainVal || 0.18, ctx.currentTime + (delay || 0));
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (delay || 0) + duration);
        osc.start(ctx.currentTime + (delay || 0));
        osc.stop(ctx.currentTime  + (delay || 0) + duration);
    } catch (e) {}
}

function soundSwap()    { playTone(520, 'sine',    0.07, 0.15); playTone(680, 'sine', 0.07, 0.12, 0.07); }
function soundInvalid() { playTone(200, 'sawtooth', 0.12, 0.12); playTone(160, 'sawtooth', 0.1, 0.10, 0.12); }
function soundCrush(n) {
    var notes = [523, 659, 784, 1047, 1319];
    for (var i = 0; i < Math.min(n, 5); i++) {
        playTone(notes[i], 'triangle', 0.18, 0.18, i * 0.06);
    }
}
function soundLevelUp() {
    var melody = [523, 659, 784, 1047, 784, 1047, 1319];
    melody.forEach(function(f, i) { playTone(f, 'triangle', 0.22, 0.2, i * 0.1); });
}
function soundCombo(n) {
    var f = 400 + n * 120;
    playTone(f, 'square', 0.1, 0.2);
    playTone(f * 1.5, 'sine', 0.08, 0.15, 0.08);
}

/* ── Toggle sound ────────────────────────────────
   FIX: both branches set textContent = 'Sound'.
        Fixed to show correct emoji for on/off state. */
function toggleSound() {
    soundOn = !soundOn;
    var btn = document.getElementById('btn-sound');
    if (soundOn) {
        btn.textContent = '🔊 Sound';
        btn.classList.remove('sound-off');
    } else {
        btn.textContent = '🔇 Sound';
        btn.classList.add('sound-off');
    }
}

/* ── Background particles ────────────────────────
   FIX: Math.random() * emojis.length was not floored — emojis[6.7]
        returns undefined, rendering blank particles. Added Math.floor(). */
(function spawnParticles() {
    var container = document.getElementById('particles');
    var emojis = ['🍬','🍭','⭐','✨','💎','🌟','🔮','🍡'];
    for (var i = 0; i < 20; i++) {
        var p = document.createElement('div');
        p.className = 'particle';
        p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        p.style.left             = Math.random() * 100 + 'vw';
        p.style.animationDuration= (7 + Math.random() * 11) + 's';
        p.style.animationDelay   = (-Math.random() * 14) + 's';
        p.style.fontSize         = (11 + Math.random() * 14) + 'px';
        container.appendChild(p);
    }
})();

/* ── Helpers ──────────────────────────────────── */
function randomCandy() {
    return candies[Math.floor(Math.random() * candies.length)];
}
function isBlank(tile) {
    return tile.src.includes("blank");
}

/* ── threeMatch ──────────────────────────────────
   FIX: this helper was called in checkValid() and crushCandy()
        but was never defined. Added here. */
function threeMatch(a, b, c) {
    return a.src === b.src && b.src === c.src && !a.src.includes("blank");
}

/* ── Start / Reset ────────────────────────────── */
window.onload = function() {
    startGame();
    window.setInterval(function() {
        crushCandy();
        slideCandy();
        generateCandy();
    }, 100);
};

function startGame() {
    board = [];
    var boardEl = document.getElementById("board");
    boardEl.innerHTML = "";

    for (var r = 0; r < rows; r++) {
        var row = [];
        for (var c = 0; c < columns; c++) {
            var tile = document.createElement("img");
            tile.id  = r + "-" + c;
            // Pick a candy that doesn't immediately form a 3-in-a-row
            var candy = randomCandy();
            while (
                (c >= 2 &&
                 row[c-1] && row[c-2] &&
                 row[c-1].src.includes(candy) &&
                 row[c-2].src.includes(candy)) ||
                (r >= 2 &&
                 board[r-1] && board[r-2] &&
                 board[r-1][c] && board[r-2][c] &&
                 board[r-1][c].src.includes(candy) &&
                 board[r-2][c].src.includes(candy))
            ) {
                candy = randomCandy();
            }
            tile.src = "./images/" + candy + ".png";
            tile.setAttribute("draggable", true);

            tile.addEventListener("dragstart", dragStart);
            tile.addEventListener("dragover",  dragOver);
            tile.addEventListener("dragenter", dragEnter);
            tile.addEventListener("dragleave", dragLeave);
            tile.addEventListener("drop",      dragDrop);
            tile.addEventListener("dragend",   dragEnd);

            boardEl.appendChild(tile);
            row.push(tile);
        }
        board.push(row);
    }
    updateUI();
}

function resetGame() {
    score      = 0;
    level      = 1;
    comboCount = 0;
    startGame();
}

/* ── Drag & Drop ──────────────────────────────── */
function dragStart() {
    currTile = this;
    var self = this;
    setTimeout(function() { self.classList.add("dragging"); }, 0);
}
function dragOver(e)  { e.preventDefault(); }
function dragEnter(e) { e.preventDefault(); }
function dragLeave()  {}
function dragDrop()   { otherTile = this; }

function dragEnd() {
    this.classList.remove("dragging");

    if (!currTile || !otherTile) return;
    if (isBlank(currTile) || isBlank(otherTile)) return;

    var currCoords = currTile.id.split("-");
    var r  = parseInt(currCoords[0]);
    var c  = parseInt(currCoords[1]);

    var otherCoords = otherTile.id.split("-");
    var r2 = parseInt(otherCoords[0]);
    var c2 = parseInt(otherCoords[1]);

    var moveLeft  = c2 === c - 1 && r === r2;
    var moveRight = c2 === c + 1 && r === r2;
    var moveUp    = r2 === r - 1 && c === c2;
    var moveDown  = r2 === r + 1 && c === c2;
    var isAdjacent = moveLeft || moveRight || moveUp || moveDown;

    /* FIX: was "if (isAdjacent) return" — logic inverted, only non-adjacent
            swaps were allowed. Fixed to "if (!isAdjacent) return". */
    if (!isAdjacent) return;

    var tmpSrc    = currTile.src;
    currTile.src  = otherTile.src;
    otherTile.src = tmpSrc;

    currTile.classList.add("swap-flash");
    otherTile.classList.add("swap-flash");
    setTimeout(function() {
        if (currTile)  currTile.classList.remove("swap-flash");
        if (otherTile) otherTile.classList.remove("swap-flash");
    }, 250);

    var validMove = checkValid();

    if (validMove) {
        soundSwap();
        comboCount = 0;
    } else {
        /* FIX: was "soundInvalid = currTile" — assigned DOM node to the function,
                destroying it. Fixed to soundInvalid() (call the function). */
        soundInvalid();
        var savedCurr  = currTile;
        var savedOther = otherTile;
        setTimeout(function() {
            var rev       = savedCurr.src;
            savedCurr.src  = savedOther.src;
            savedOther.src = rev;
            savedCurr.classList.add("invalid-shake");
            savedOther.classList.add("invalid-shake");
            setTimeout(function() {
                savedCurr.classList.remove("invalid-shake");
                savedOther.classList.remove("invalid-shake");
            }, 360);
        }, 200);
    }
}

/* ── Match detection ──────────────────────────── */
function checkValid() {
    for (var r = 0; r < rows; r++) {
        for (var c = 0; c < columns - 2; c++) {
            if (threeMatch(board[r][c], board[r][c+1], board[r][c+2])) return true;
        }
    }
    for (var c = 0; c < columns; c++) {
        for (var r = 0; r < rows - 2; r++) {
            if (threeMatch(board[r][c], board[r+1][c], board[r+2][c])) return true;
        }
    }
    return false;
}

/* ── Crush ────────────────────────────────────── */
function crushCandy() {
    var crushed = [];

    for (var r = 0; r < rows; r++) {
        for (var c = 0; c < columns - 2; c++) {
            if (threeMatch(board[r][c], board[r][c+1], board[r][c+2])) {
                [board[r][c], board[r][c+1], board[r][c+2]].forEach(function(t) {
                    /* FIX: was !i.src.includes — i is undefined. Fixed to t. */
                    if (!t.src.includes("blank") && crushed.indexOf(t) === -1) crushed.push(t);
                });
            }
        }
    }
    for (var c = 0; c < columns; c++) {
        for (var r = 0; r < rows - 2; r++) {
            if (threeMatch(board[r][c], board[r+1][c], board[r+2][c])) {
                [board[r][c], board[r+1][c], board[r+2][c]].forEach(function(t) {
                    if (!t.src.includes("blank") && crushed.indexOf(t) === -1) crushed.push(t);
                });
            }
        }
    }

    if (crushed.length === 0) return;

    comboCount++;
    if (comboCount > 1) {
        soundCombo(comboCount);
        showComboBadge(comboCount);
    } else {
        soundCrush(crushed.length);
        hideComboBadge();
    }

    var basePerCandy = Math.max(1, Math.round(10 / level));

    crushed.forEach(function(tile) {
        tile.classList.add("crush-anim");
        spawnPopLabel(tile, "+" + (comboCount > 1 ? comboCount * basePerCandy : basePerCandy));
    });

    var pts = crushed.length * (comboCount > 1 ? comboCount * basePerCandy : basePerCandy);
    /* FIX: was "scoer += pts" — typo meant points were never added. Fixed to score. */
    score += pts;
    checkLevelUp();
    updateUI();

    setTimeout(function() {
        crushed.forEach(function(tile) {
            tile.src = "./images/blank.png";
            tile.classList.remove("crush-anim");
        });
    }, 300);
}

/* ── Slide ────────────────────────────────────── */
function slideCandy() {
    for (var c = 0; c < columns; c++) {
        var ind = rows - 1;
        for (var r = rows - 1; r >= 0; r--) {
            if (!isBlank(board[r][c])) {
                board[ind][c].src = board[r][c].src;
                if (ind !== r) {
                    board[ind][c].classList.add("drop-anim");
                    (function(tile) {
                        setTimeout(function() { tile.classList.remove("drop-anim"); }, 420);
                    })(board[ind][c]);
                }
                ind--;
            }
        }
        for (var r = ind; r >= 0; r--) {
            board[r][c].src = "./images/blank.png";
        }
    }
}

/* ── Generate ─────────────────────────────────── */
function generateCandy() {
    for (var c = 0; c < columns; c++) {
        if (isBlank(board[0][c])) {
            board[0][c].src = "./images/" + randomCandy() + ".png";
            board[0][c].classList.add("drop-anim");
            (function(tile) {
                setTimeout(function() { tile.classList.remove("drop-anim"); }, 420);
            })(board[0][c]);
        }
    }
}

/* ── UI updates ───────────────────────────────── */
function updateUI() {
    var scoreEl = document.getElementById("score");
    scoreEl.textContent = score;
    scoreEl.classList.add("bump");
    setTimeout(function() { scoreEl.classList.remove("bump"); }, 200);

    if (score > bestScore) {
        bestScore = score;
        document.getElementById("best-score").textContent = bestScore;
    }

    document.getElementById("level").textContent = level;

    var prev = levelThreshold(level - 1);
    var next = levelThreshold(level);
    var pct  = Math.min(((score - prev) / (next - prev)) * 100, 100);
    document.getElementById("progress-fill").style.width = pct + "%";
    /* FIX: was missing spaces — read "120/380pts to Level2". Fixed. */
    document.getElementById("progress-label").textContent =
        (score - prev) + " / " + (next - prev) + " pts to Level " + (level + 1);
}

/* ── Level progression ────────────────────────── */
function checkLevelUp() {
    if (score >= levelThreshold(level)) {
        level++;
        soundLevelUp();
        showLevelUpOverlay();
    }
}

function showLevelUpOverlay() {
    var overlay = document.getElementById("level-overlay");
    document.getElementById("level-up-sub").textContent = "You reached Level " + level + "!";
    overlay.classList.add("show");
    setTimeout(function() { overlay.classList.remove("show"); }, 2200);
}

/* ── Combo badge ──────────────────────────────── */
function showComboBadge(n) {
    var badge = document.getElementById("combo-badge");
    badge.textContent = "🔥 x" + n + " COMBO!";
    badge.classList.add("visible");
}
function hideComboBadge() {
    var badge = document.getElementById("combo-badge");
    badge.classList.remove("visible");
    badge.textContent = "";
}

/* ── Floating score label ─────────────────────── */
function spawnPopLabel(tile, text) {
    var rect  = tile.getBoundingClientRect();
    var label = document.createElement("div");
    label.className   = "pop-label";
    label.textContent = text;
    label.style.left  = (rect.left + rect.width  / 2) + "px";
    label.style.top   = (rect.top  + rect.height / 2) + "px";
    document.body.appendChild(label);
    setTimeout(function() { label.remove(); }, 950);
}

/* ── Hint ─────────────────────────────────────── */
function showHint() {
    for (var r = 0; r < rows; r++) {
        for (var c = 0; c < columns; c++) {

            // Try swap right
            if (c + 1 < columns) {
                var tmp       = board[r][c].src;
                board[r][c].src   = board[r][c+1].src;
                board[r][c+1].src = tmp;
                if (checkValid()) {
                    // Undo before flashing
                    board[r][c+1].src = board[r][c].src;
                    board[r][c].src   = tmp;
                    /* FIX: was board[r],[c+1] — comma instead of bracket,
                            produced undefined second argument, crashing hint. Fixed. */
                    flashHint([board[r][c], board[r][c+1]]);
                    return;
                }
                board[r][c+1].src = board[r][c].src;
                board[r][c].src   = tmp;
            }

            // Try swap down
            if (r + 1 < rows) {
                var tmp         = board[r][c].src;
                board[r][c].src     = board[r+1][c].src;
                board[r+1][c].src   = tmp;
                if (checkValid()) {
                    board[r+1][c].src = board[r][c].src;
                    board[r][c].src   = tmp;
                    /* FIX: was baord[r+1][c] — typo, baord is undefined. Fixed to board. */
                    flashHint([board[r][c], board[r+1][c]]);
                    return;
                }
                board[r+1][c].src = board[r][c].src;
                board[r][c].src   = tmp;
            }
        }
    }
}

function flashHint(tiles) {
    tiles.forEach(function(t) { t.classList.add("highlight-hint"); });
    setTimeout(function() {
        tiles.forEach(function(t) { t.classList.remove("highlight-hint"); });
    }, 1800);
}
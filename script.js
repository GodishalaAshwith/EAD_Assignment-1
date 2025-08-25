/* ======================================================
   Cricket Scoreboard — Rahul & Rohit
   Pure JavaScript logic implementing the specified rules
   ====================================================== */

(() => {
  const els = {
    teamScore: document.getElementById("teamScore"),
    overs: document.getElementById("overs"),
    status: document.getElementById("status"),
    rahulRuns: document.getElementById("rahulRuns"),
    rohitRuns: document.getElementById("rohitRuns"),
    rahulCard: document.getElementById("rahulCard"),
    rohitCard: document.getElementById("rohitCard"),
    rahulName: document.getElementById("rahulName"),
    rohitName: document.getElementById("rohitName"),
    rahulStar: document.getElementById("rahulStar"),
    rohitStar: document.getElementById("rohitStar"),
    freeHitBadge: document.getElementById("freeHitBadge"),
    snackbar: document.getElementById("snackbar"),
    // Buttons
    runButtons: Array.from(document.querySelectorAll("[data-run]")),
    wicketBtn: document.getElementById("wicketBtn"),
    lbwBtn: document.getElementById("lbwBtn"),
    wideBtn: document.getElementById("wideBtn"),
    byeBtn: document.getElementById("byeBtn"),
    legByeBtn: document.getElementById("legByeBtn"),
    noBallBtn: document.getElementById("noBallBtn"),
    freeHitBtn: document.getElementById("freeHitBtn"),
    switchBtn: document.getElementById("switchBtn"),
    resetBtn: document.getElementById("resetBtn"),
    themeToggle: document.getElementById("themeToggle"),
  };

  // Application state
  const state = {
    // innings: 1 or 2
    inning: 1,
    maxOvers: 20,
    maxPlayersPerSide: 11, // 2 initial + 9 additions
    runs: 0,
    wickets: 0,
    overs: 0, // full overs
    balls: 0, // 0..5 within the current over
    striker: "rahul", // 'rahul' | 'rohit'
    rahul: 0,
    rohit: 0,
    playersOut: 0, // track dismissals in current innings
    bench: [], // names waiting to bat for current team (batsman 3..11)
    team1: { name: "Team A", total: 0, wickets: 0, overs: "0.0", players: [] },
    team2: { name: "Team B", total: 0, wickets: 0, overs: "0.0", players: [] },
    battingTeam: 1,
    target: null, // set after team1 innings
    freeHitPending: false,
    allOut: false,
  };

  // Initialize first two batsmen names (can be changed later if needed)
  const defaultOpeners = ["Rahul", "Rohit"];
  els.rahulName.textContent = defaultOpeners[0];
  els.rohitName.textContent = defaultOpeners[1];

  // ====== Utilities ======
  const strikerKey = () => state.striker;
  const nonStrikerKey = () => (state.striker === "rahul" ? "rohit" : "rahul");

  function showToast(msg) {
    els.snackbar.textContent = msg;
    els.snackbar.classList.add("show");
    setTimeout(() => els.snackbar.classList.remove("show"), 1600);
  }

  function setStatus(msg = "") {
    els.status.textContent = msg;
  }

  function updateDisplay() {
    els.teamScore.textContent = `${state.runs}/${state.wickets}`;
    els.overs.textContent = `${state.overs}.${state.balls}`;

    els.rahulRuns.textContent = state.rahul;
    els.rohitRuns.textContent = state.rohit;

    // Update names on UI from bench/current
    // Names are kept in the first two of current batting order for display

    // Striker highlighting & star
    if (state.striker === "rahul") {
      els.rahulCard.classList.add("striker");
      els.rohitCard.classList.remove("striker");
      els.rahulStar.textContent = "*";
      els.rohitStar.textContent = "";
      els.rahulStar.setAttribute("aria-hidden", "false");
      els.rohitStar.setAttribute("aria-hidden", "true");
    } else {
      els.rohitCard.classList.add("striker");
      els.rahulCard.classList.remove("striker");
      els.rohitStar.textContent = "*";
      els.rahulStar.textContent = "";
      els.rohitStar.setAttribute("aria-hidden", "false");
      els.rahulStar.setAttribute("aria-hidden", "true");
    }

    // Free Hit badge
    if (state.freeHitPending) {
      els.freeHitBadge.classList.remove("hidden");
      els.freeHitBadge.setAttribute("aria-hidden", "false");
    } else {
      els.freeHitBadge.classList.add("hidden");
      els.freeHitBadge.setAttribute("aria-hidden", "true");
    }

    // Determine if innings should be disabled
    const wicketsLimit = state.maxPlayersPerSide - 1; // last pair => total wickets possible = 10 for 11 players
    const oversLimitReached = state.overs >= state.maxOvers;
    const disable =
      state.allOut ||
      state.wickets >= wicketsLimit ||
      oversLimitReached ||
      isChaseCompleted();
    const controls = [
      ...els.runButtons,
      els.wicketBtn,
      els.lbwBtn,
      els.wideBtn,
      els.byeBtn,
      els.legByeBtn,
      els.noBallBtn,
      els.freeHitBtn,
      els.switchBtn,
    ];
    controls.forEach((b) => (b.disabled = disable));

    if (disable) {
      // Status will be set by innings progression logic
    }
  }

  function incrementBall(ifValid = true) {
    if (!ifValid) return;
    state.balls += 1;
    if (state.balls >= 6) {
      state.overs += 1;
      state.balls = 0;
      showToast("Over completed.");
    }
  }

  function switchStriker() {
    state.striker = nonStrikerKey();
  }

  function addRuns(n) {
    if (state.allOut) return;

    const striker = strikerKey();
    state.runs += n;
    // Add to individual striker's score
    state[striker] += n;

    // Odd runs switch striker (1 or 3)
    if (n % 2 === 1) {
      switchStriker();
    }

    // Ball increment rules
    const wasFreeHit = state.freeHitPending;
    if (wasFreeHit) {
      // Next delivery consumed: no ball increment
      state.freeHitPending = false;
      setStatus("Free hit consumed.");
    } else {
      incrementBall(true);
    }

    updateDisplay();
    // If no ball increment happened, still check if chase ended
    if (wasFreeHit) maybeEndInningsIfNeeded();
  }

  function addWide() {
    if (state.allOut) return;
    state.runs += 1;

    // Wide never increments ball count
    if (state.freeHitPending) {
      state.freeHitPending = false; // free hit consumed by the next delivery
      setStatus("Free hit consumed (wide).");
    } else {
      setStatus("Wide ball.");
    }
    updateDisplay();
    // Runs can end the chase even without ball increment
    maybeEndInningsIfNeeded();
  }

  function addBye(isLegBye = false) {
    if (state.allOut) return;
    state.runs += 1; // team only

    const label = isLegBye ? "Leg bye" : "Bye";

    if (state.freeHitPending) {
      // do not increment ball; consume free hit
      state.freeHitPending = false;
      setStatus(`Free hit consumed (${label.toLowerCase()}).`);
    } else {
      // Valid delivery increments ball
      incrementBall(true);
      setStatus(`${label}.`);
    }

    // No player run credited
    updateDisplay();
    // If free hit was consumed, check chase end as ball wasn't counted
    if (!state.balls && !state.overs) {
      // No reliable way to infer from counters; just check regardless
    }
    maybeEndInningsIfNeeded();
  }

  function addNoBall() {
    if (state.allOut) return;
    // 1 run to team and striker; no ball increment
    const striker = strikerKey();
    state.runs += 1;
    state[striker] += 1;

    if (state.freeHitPending) {
      state.freeHitPending = false;
      setStatus("Free hit consumed (no ball).");
    } else {
      setStatus("No ball.");
    }
    updateDisplay();
    // Runs can end the chase even without ball increment
    maybeEndInningsIfNeeded();
  }

  function markWicket(kind = "Wicket") {
    if (state.allOut) return;

    if (state.freeHitPending) {
      // No wicket allowed on free hit; consume free hit and do not increment ball
      state.freeHitPending = false;
      showToast("No wicket on Free Hit.");
      setStatus("Free hit consumed.");
      updateDisplay();
      return;
    }

    const wicketsLimit = state.maxPlayersPerSide - 1;
    if (state.wickets >= wicketsLimit) {
      state.allOut = true;
      updateDisplay();
      return;
    }

    state.wickets += 1;
    incrementBall(true);
    setStatus(`${kind}!`);
    handleNewBatsmanPrompt();
    updateDisplay();
    // After updating, check innings end
    maybeEndInningsIfNeeded();
  }

  function setFreeHit() {
    if (state.allOut) return;
    state.runs += 1; // As per spec: Free Hit button adds 1 run immediately
    state.freeHitPending = true; // Next delivery: no wickets and no ball increment
    setStatus("Free hit set for next delivery.");
    updateDisplay();
  }

  function resetAll() {
    Object.assign(state, {
      inning: 1,
      runs: 0,
      wickets: 0,
      overs: 0,
      balls: 0,
      striker: "rahul",
      rahul: 0,
      rohit: 0,
      playersOut: 0,
      bench: [],
      team1: {
        name: "Team A",
        total: 0,
        wickets: 0,
        overs: "0.0",
        players: [],
      },
      team2: {
        name: "Team B",
        total: 0,
        wickets: 0,
        overs: "0.0",
        players: [],
      },
      battingTeam: 1,
      target: null,
      freeHitPending: false,
      allOut: false,
    });
    startFirstInnings(true);
  }

  // ====== New functions for innings & player management ======
  function promptName(message, placeholder) {
    const name = window.prompt(message, placeholder || "Player");
    if (name == null) return null; // cancel
    const trimmed = name.trim();
    return trimmed.length ? trimmed : null;
  }

  function handleNewBatsmanPrompt() {
    // If wickets already at limit (10), don't prompt
    const wicketsLimit = state.maxPlayersPerSide - 1;
    if (state.wickets >= wicketsLimit) {
      setStatus("All out. Innings ends.");
      return;
    }

    const totalPlayers = 2 + state.bench.length; // current roster size
    const maxAdditions = state.maxPlayersPerSide; // absolute cap
    const canAddMore = totalPlayers < maxAdditions;

    if (!canAddMore) {
      // Can't add more players; treat as all out if wicket fell when last pair
      setStatus("No more players available. Innings ends.");
      maybeEndInningsIfNeeded(true);
      return;
    }

    // Popup: ask for new player name
    const nextNumber = totalPlayers + 1; // e.g., 3,4,...
    const whoOut =
      state.striker === "rahul"
        ? els.rahulName.textContent
        : els.rohitName.textContent;
    const msg = `${whoOut} is out! Enter new player #${nextNumber} name:`;
    const newName = promptName(msg, `Player ${nextNumber}`);

    if (!newName) {
      // If user cancels, use a default placeholder
      state.bench.push(`Player ${nextNumber}`);
    } else {
      state.bench.push(newName);
    }

    // The outgoing wicket was striker. Replace striker with the new player, at 0 runs.
    if (state.striker === "rahul") {
      els.rahulName.textContent = state.bench[state.bench.length - 1];
      state.rahul = 0;
    } else {
      els.rohitName.textContent = state.bench[state.bench.length - 1];
      state.rohit = 0;
    }
    // Keep striker as is (new player takes the crease)
  }

  function isChaseCompleted() {
    if (state.inning === 2 && state.target != null) {
      // Chasing team innings ends immediately only when target is SURPASSED
      return state.runs > state.target;
    }
    return false;
  }

  function snapshotInnings() {
    const oversStr = `${state.overs}.${state.balls}`;
    const players = [
      { name: els.rahulName.textContent, runs: state.rahul },
      { name: els.rohitName.textContent, runs: state.rohit },
      // Note: Bench only tracks names introduced after initial two; we don't store individual runs for them beyond current two on crease in this simple UI.
    ];
    return {
      total: state.runs,
      wickets: state.wickets,
      overs: oversStr,
      players,
    };
  }

  function endCurrentInnings(reason) {
    // Persist current innings to team state
    const snap = snapshotInnings();
    if (state.battingTeam === 1) {
      state.team1 = { ...state.team1, ...snap };
      state.target = state.team1.total; // team2 needs to beat or meet this; we'll consider tie possible
      showToast(
        `Innings 1 over: ${state.team1.total}/${state.team1.wickets} in ${state.team1.overs}`
      );
      // Reset for next innings
      startNextInnings();
    } else {
      state.team2 = { ...state.team2, ...snap };
      showToast(
        `Innings 2 over: ${state.team2.total}/${state.team2.wickets} in ${state.team2.overs}`
      );
      // Decide winner
      declareWinner();
      // Freeze controls until reset
      state.allOut = true;
      setStatus("Match finished. Press Reset to start again.");
      updateDisplay();
    }
  }

  function maybeEndInningsIfNeeded(force = false) {
    const wicketsLimit = state.maxPlayersPerSide - 1;
    const oversLimitReached = state.overs >= state.maxOvers;
    const allOutNow = state.wickets >= wicketsLimit;
    const chaseDone = isChaseCompleted();

    if (force || oversLimitReached || allOutNow || chaseDone) {
      endCurrentInnings(
        force
          ? "force"
          : oversLimitReached
          ? "overs"
          : allOutNow
          ? "allout"
          : "chase"
      );
      return true;
    }
    return false;
  }

  function startNextInnings() {
    state.inning = 2;
    state.battingTeam = 2;
    // Reset scoreboard but keep team1 totals
    state.runs = 0;
    state.wickets = 0;
    state.overs = 0;
    state.balls = 0;
    state.striker = "rahul";
    state.rahul = 0;
    state.rohit = 0;
    state.playersOut = 0;
    state.bench = [];
    state.freeHitPending = false;
    state.allOut = false;
    // Prompt openers for Team B
    const opener1 =
      promptName("Enter Team B opener 1 name:", "Opener 1") || "Opener 1";
    const opener2 =
      promptName("Enter Team B opener 2 name:", "Opener 2") || "Opener 2";
    els.rahulName.textContent = opener1;
    els.rohitName.textContent = opener2;
    setStatus(`Innings 2: Target ${state.target + 1}`);
    updateDisplay();
  }

  function startFirstInnings(fromReset = false) {
    // Prepare Team A openers
    const opener1 =
      promptName(
        "Enter Team A opener 1 name:",
        fromReset ? defaultOpeners[0] : els.rahulName.textContent
      ) || defaultOpeners[0];
    const opener2 =
      promptName(
        "Enter Team A opener 2 name:",
        fromReset ? defaultOpeners[1] : els.rohitName.textContent
      ) || defaultOpeners[1];
    els.rahulName.textContent = opener1;
    els.rohitName.textContent = opener2;
    Object.assign(state, {
      inning: 1,
      battingTeam: 1,
      runs: 0,
      wickets: 0,
      overs: 0,
      balls: 0,
      striker: "rahul",
      rahul: 0,
      rohit: 0,
      bench: [],
      freeHitPending: false,
      allOut: false,
    });
    setStatus("Innings 1 started.");
    updateDisplay();
  }

  function declareWinner() {
    const a = state.team1.total;
    const b = state.team2.total;
    let msg;
    if (b > a)
      msg = `${state.team2.name} won by ${
        state.maxPlayersPerSide - 1 - state.team2.wickets
      } wickets`;
    else if (b < a) msg = `${state.team1.name} won by ${a - b} runs`;
    else msg = `Match tied! Both teams scored ${a}`;

    const summary = `Final Score\n${state.team1.name}: ${state.team1.total}/${state.team1.wickets} (${state.team1.overs})\n${state.team2.name}: ${state.team2.total}/${state.team2.wickets} (${state.team2.overs})`;
    alert(`${summary}\n\n${msg}`);
  }

  // Hook: when over completes or runs added, we should check for innings end in chase and overs
  const _incrementBall = incrementBall;
  incrementBall = function (ifValid = true) {
    _incrementBall(ifValid);
    updateDisplay();
    maybeEndInningsIfNeeded();
  };

  // ====== Wire events ======
  els.runButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.run || 0);
      addRuns(n);
    });
  });
  els.wicketBtn.addEventListener("click", () => markWicket("Wicket"));
  els.lbwBtn.addEventListener("click", () => markWicket("LBW"));
  els.wideBtn.addEventListener("click", addWide);
  els.byeBtn.addEventListener("click", () => addBye(false));
  els.legByeBtn.addEventListener("click", () => addBye(true));
  els.noBallBtn.addEventListener("click", addNoBall);
  els.freeHitBtn.addEventListener("click", setFreeHit);
  els.switchBtn.addEventListener("click", () => {
    if (!state.allOut) {
      switchStriker();
      setStatus("Striker switched.");
      updateDisplay();
    }
  });
  els.resetBtn.addEventListener("click", resetAll);

  // Theme toggle
  const THEME_KEY = "csb-theme";
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light") document.body.setAttribute("data-theme", "light");
  els.themeToggle.addEventListener("click", () => {
    const light = document.body.getAttribute("data-theme") === "light";
    document.body.setAttribute("data-theme", light ? "dark" : "light");
    if (light) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, "light");
  });

  // Initial paint
  // Start a new match immediately and prompt for Team A openers
  resetAll();
})();

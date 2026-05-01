const STORAGE_KEY = 'ncaa-baseball-26-franchise';
const teams = [
  { name: 'LSU Tigers', rating: 93, offense: 95, pitching: 91, defense: 90, prestige: 94 },
  { name: 'Tennessee Volunteers', rating: 92, offense: 93, pitching: 92, defense: 90, prestige: 92 },
  { name: 'Wake Forest Demon Deacons', rating: 91, offense: 91, pitching: 92, defense: 89, prestige: 88 },
  { name: 'Oregon State Beavers', rating: 90, offense: 88, pitching: 93, defense: 90, prestige: 91 },
  { name: 'Florida Gators', rating: 89, offense: 92, pitching: 87, defense: 88, prestige: 89 },
  { name: 'Texas Longhorns', rating: 88, offense: 89, pitching: 88, defense: 87, prestige: 90 },
  { name: 'TCU Horned Frogs', rating: 87, offense: 87, pitching: 88, defense: 86, prestige: 84 },
  { name: 'Virginia Cavaliers', rating: 86, offense: 88, pitching: 85, defense: 86, prestige: 85 },
];

const state = {
  quickPlay: {
    homeTeam: teams[0].name,
    awayTeam: teams[1].name,
    lastGame: null,
  },
  franchise: null,
  deferredInstallPrompt: null,
};

const elements = {
  modeButtons: document.querySelectorAll('.mode-button'),
  panels: document.querySelectorAll('.mode-panel'),
  installButton: document.getElementById('installButton'),
  installStatus: document.getElementById('installStatus'),
  homeTeamSelect: document.getElementById('homeTeamSelect'),
  awayTeamSelect: document.getElementById('awayTeamSelect'),
  simulateGameButton: document.getElementById('simulateGameButton'),
  gameStatusBadge: document.getElementById('gameStatusBadge'),
  awayScoreLabel: document.getElementById('awayScoreLabel'),
  homeScoreLabel: document.getElementById('homeScoreLabel'),
  inningBreakdown: document.getElementById('inningBreakdown'),
  quickPlaySummary: document.getElementById('quickPlaySummary'),
  quickPlayHighlights: document.getElementById('quickPlayHighlights'),
  franchiseTeamSelect: document.getElementById('franchiseTeamSelect'),
  startFranchiseButton: document.getElementById('startFranchiseButton'),
  playWeekButton: document.getElementById('playWeekButton'),
  recruitButton: document.getElementById('recruitButton'),
  resetFranchiseButton: document.getElementById('resetFranchiseButton'),
  franchiseStatus: document.getElementById('franchiseStatus'),
  seasonPhaseBadge: document.getElementById('seasonPhaseBadge'),
  saveBadge: document.getElementById('saveBadge'),
  weekValue: document.getElementById('weekValue'),
  recordValue: document.getElementById('recordValue'),
  budgetValue: document.getElementById('budgetValue'),
  overallValue: document.getElementById('overallValue'),
  prestigeValue: document.getElementById('prestigeValue'),
  moraleValue: document.getElementById('moraleValue'),
  goalsBox: document.getElementById('goalsBox'),
  scheduleList: document.getElementById('scheduleList'),
  franchiseLog: document.getElementById('franchiseLog'),
};

function populateTeamSelect(select, selectedValue) {
  select.innerHTML = teams
    .map((team) => `<option value="${team.name}" ${team.name === selectedValue ? 'selected' : ''}>${team.name}</option>`)
    .join('');
}

function getTeam(name) {
  return teams.find((team) => team.name === name);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function simulateInning(offenseTeam, defenseTeam, inning, pressureBoost = 0) {
  const attackEdge = offenseTeam.offense - defenseTeam.pitching + pressureBoost;
  const volatility = randomInt(-2, 3);
  const clutchFactor = inning >= 7 ? 1 : 0;
  const expectedRuns = Math.max(0, Math.round((attackEdge + volatility + clutchFactor) / 18));
  return Math.min(expectedRuns, 5);
}

function buildHighlights(game) {
  const notes = [];
  game.innings.forEach((entry) => {
    if (entry.awayRuns + entry.homeRuns >= 3) {
      notes.push(`Inning ${entry.inning} turned the game with ${entry.awayRuns + entry.homeRuns} combined runs.`);
    }
  });

  if (notes.length === 0) {
    notes.push('Pitchers controlled the pace until the late innings opened up the offense.');
  }

  notes.unshift(`${game.winner} finished the day with ${game.homeScore + game.awayScore} total runs in the ballpark.`);
  return notes.slice(0, 4);
}

function simulateGame(homeTeam, awayTeam, options = {}) {
  const innings = [];
  let homeScore = 0;
  let awayScore = 0;

  for (let inning = 1; inning <= 9; inning += 1) {
    const awayRuns = simulateInning(awayTeam, homeTeam, inning, options.awayBoost || 0);
    awayScore += awayRuns;

    const pressureBoost = inning === 9 && homeScore < awayScore ? 4 : 0;
    const homeRuns = simulateInning(homeTeam, awayTeam, inning, (options.homeBoost || 0) + pressureBoost);
    homeScore += homeRuns;

    innings.push({ inning, awayRuns, homeRuns });
  }

  if (homeScore === awayScore) {
    const extraAway = simulateInning(awayTeam, homeTeam, 10, 1);
    const extraHome = simulateInning(homeTeam, awayTeam, 10, 2);
    awayScore += extraAway;
    homeScore += extraHome;
    innings.push({ inning: 10, awayRuns: extraAway, homeRuns: extraHome });
  }

  const winner = homeScore >= awayScore ? homeTeam.name : awayTeam.name;
  return {
    homeTeam,
    awayTeam,
    homeScore,
    awayScore,
    innings,
    winner,
    highlights: [],
  };
}

function renderQuickPlay() {
  const game = state.quickPlay.lastGame;
  if (!game) {
    return;
  }

  const winnerScore = game.winner === game.homeTeam.name ? game.homeScore : game.awayScore;
  const loserScore = game.winner === game.homeTeam.name ? game.awayScore : game.homeScore;

  elements.gameStatusBadge.textContent = game.innings.length > 9 ? 'Final / Extras' : 'Final';
  elements.awayScoreLabel.textContent = `${game.awayTeam.name} ${game.awayScore}`;
  elements.homeScoreLabel.textContent = `${game.homeTeam.name} ${game.homeScore}`;
  elements.quickPlaySummary.innerHTML = `
    <strong>${game.winner}</strong> wins ${winnerScore}-${loserScore}.<br />
    Install the game to keep it available offline and replay matchups from your home screen.
  `;
  elements.inningBreakdown.innerHTML = game.innings
    .map(
      (entry) => `
        <div class="inning-cell">
          <span>In ${entry.inning}</span>
          <strong>${entry.awayRuns}-${entry.homeRuns}</strong>
        </div>
      `,
    )
    .join('');
  elements.quickPlayHighlights.innerHTML = game.highlights
    .map((item) => `<div class="log-entry">${item}</div>`)
    .join('');
}

function createSchedule(userTeamName) {
  const opponents = teams.filter((team) => team.name !== userTeamName);
  return Array.from({ length: 10 }, (_, index) => {
    const opponent = opponents[index % opponents.length];
    return {
      week: index + 1,
      opponent: opponent.name,
      opponentRating: opponent.rating,
      played: false,
      result: null,
    };
  });
}

function createFranchise(teamName) {
  const base = getTeam(teamName);
  return {
    teamName,
    week: 0,
    wins: 0,
    losses: 0,
    budget: 6.5,
    prestige: base.prestige,
    morale: 78,
    overall: base.rating,
    schedule: createSchedule(teamName),
    log: [
      { message: `You accepted the head coaching role at ${teamName}. Your franchise save is now stored on this device.`, tone: 'info' },
    ],
  };
}

function saveFranchise() {
  if (!state.franchise) {
    localStorage.removeItem(STORAGE_KEY);
    elements.saveBadge.textContent = 'Local save cleared';
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.franchise));
  elements.saveBadge.textContent = 'Progress saved locally';
}

function loadFranchise() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function logFranchise(message, tone = 'info') {
  state.franchise.log.unshift({ message, tone });
}

function formatMoney(amount) {
  return `$${amount.toFixed(1)}M`;
}

function renderFranchise() {
  const franchise = state.franchise;
  if (!franchise) {
    elements.franchiseStatus.textContent = 'Start a franchise to manage your roster, budget, recruiting, and postseason push.';
    elements.goalsBox.textContent = 'Goals will appear once your dynasty begins.';
    elements.scheduleList.innerHTML = '';
    elements.franchiseLog.innerHTML = '';
    elements.weekValue.textContent = '0';
    elements.recordValue.textContent = '0-0';
    elements.budgetValue.textContent = '$0.0M';
    elements.overallValue.textContent = '0';
    elements.prestigeValue.textContent = '0';
    elements.moraleValue.textContent = '0';
    elements.seasonPhaseBadge.textContent = 'Offseason';
    return;
  }

  elements.franchiseStatus.innerHTML = `Lead <strong>${franchise.teamName}</strong> through a 10-week regular season, recruit talent, and chase Omaha.`;
  elements.seasonPhaseBadge.textContent = franchise.week >= franchise.schedule.length ? 'Postseason' : 'Regular Season';
  elements.weekValue.textContent = franchise.week;
  elements.recordValue.textContent = `${franchise.wins}-${franchise.losses}`;
  elements.budgetValue.textContent = formatMoney(franchise.budget);
  elements.overallValue.textContent = franchise.overall;
  elements.prestigeValue.textContent = franchise.prestige;
  elements.moraleValue.textContent = franchise.morale;

  const winsNeeded = Math.max(0, 7 - franchise.wins);
  elements.goalsBox.innerHTML = `
    <strong>Dynasty goals</strong><br />
    Win ${winsNeeded} more games to hit the 7-win benchmark.<br />
    Keep morale above 70, stay above $4.0M in budget, and push your roster into the mid-90s.
  `;

  elements.scheduleList.innerHTML = franchise.schedule
    .map((game) => {
      const result = game.played ? game.result : 'Upcoming';
      return `
        <div class="schedule-item">
          <div>
            <strong>Week ${game.week}</strong>
            <div>vs ${game.opponent}</div>
          </div>
          <div>Opponent OVR ${game.opponentRating}</div>
          <div>${result}</div>
        </div>
      `;
    })
    .join('');

  elements.franchiseLog.innerHTML = franchise.log
    .map(
      (entry) => `<div class="log-entry ${entry.tone === 'warning' ? 'warning' : entry.tone === 'danger' ? 'danger' : ''}">${entry.message}</div>`,
    )
    .join('');
}

function playFranchiseWeek() {
  if (!state.franchise) {
    elements.franchiseStatus.textContent = 'Choose a program and start a dynasty first.';
    return;
  }

  const franchise = state.franchise;
  const nextGame = franchise.schedule.find((game) => !game.played);
  if (!nextGame) {
    logFranchise('The regular season is complete. Your résumé is locked in for postseason selection.', 'warning');
    renderFranchise();
    saveFranchise();
    return;
  }

  const userTeam = getTeam(franchise.teamName);
  const opponent = getTeam(nextGame.opponent);
  const result = simulateGame(userTeam, opponent, {
    homeBoost: Math.round((franchise.morale - 75) / 10),
    awayBoost: Math.round((90 - franchise.overall) / 12),
  });

  const userWon = result.winner === franchise.teamName;
  nextGame.played = true;
  nextGame.result = userWon ? `W ${result.homeScore}-${result.awayScore}` : `L ${result.homeScore}-${result.awayScore}`;
  franchise.week += 1;
  franchise.budget += userWon ? 0.4 : -0.2;
  franchise.morale = Math.max(55, Math.min(99, franchise.morale + (userWon ? 4 : -5)));
  franchise.prestige = Math.max(70, Math.min(99, franchise.prestige + (userWon ? 1 : 0)));
  franchise.overall = Math.max(78, Math.min(99, franchise.overall + (userWon ? 1 : 0)));
  franchise[userWon ? 'wins' : 'losses'] += 1;

  logFranchise(
    `${userWon ? 'Statement win' : 'Tough loss'} in week ${franchise.week}: ${franchise.teamName} ${result.homeScore}, ${nextGame.opponent} ${result.awayScore}.`,
    userWon ? 'info' : 'warning',
  );

  if (franchise.week === franchise.schedule.length) {
    const postseasonMessage = franchise.wins >= 7
      ? 'Your team earned a postseason berth and the fan base expects a deep Omaha run.'
      : 'You missed the benchmark for a postseason lock, making offseason recruiting crucial.';
    logFranchise(postseasonMessage, franchise.wins >= 7 ? 'info' : 'danger');
  }

  renderFranchise();
  saveFranchise();
}

function recruitProspects() {
  if (!state.franchise) {
    elements.franchiseStatus.textContent = 'Start a franchise before scouting prospects.';
    return;
  }

  const franchise = state.franchise;
  const spend = Math.min(franchise.budget, 0.7);
  if (spend < 0.3) {
    logFranchise('Budget is too tight for a serious recruiting trip. Win games to unlock more resources.', 'danger');
    renderFranchise();
    saveFranchise();
    return;
  }

  franchise.budget -= spend;
  franchise.overall = Math.min(99, franchise.overall + 1);
  franchise.prestige = Math.min(99, franchise.prestige + 1);
  franchise.morale = Math.min(99, franchise.morale + 2);
  logFranchise(
    `Recruiting trip success: you landed a highly rated class, spending ${formatMoney(spend)} and boosting your long-term roster outlook.`,
    'info',
  );
  renderFranchise();
  saveFranchise();
}

function resetFranchise() {
  state.franchise = null;
  saveFranchise();
  renderFranchise();
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    elements.installStatus.textContent = 'Service workers unavailable in this browser';
    return;
  }

  try {
    await navigator.serviceWorker.register('./service-worker.js');
    elements.installStatus.textContent = 'Offline support ready after first load';
  } catch (error) {
    elements.installStatus.textContent = 'Offline install unavailable right now';
  }
}

function initializeInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    elements.installButton.classList.remove('hidden');
    elements.installStatus.textContent = 'Ready to install on this device';
  });

  window.addEventListener('appinstalled', () => {
    elements.installButton.classList.add('hidden');
    elements.installStatus.textContent = 'Game installed successfully';
    state.deferredInstallPrompt = null;
  });

  elements.installButton.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) {
      elements.installStatus.textContent = 'Use your browser menu to install this game';
      return;
    }

    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    elements.installButton.classList.add('hidden');
  });
}

function initialize() {
  populateTeamSelect(elements.homeTeamSelect, state.quickPlay.homeTeam);
  populateTeamSelect(elements.awayTeamSelect, state.quickPlay.awayTeam);
  populateTeamSelect(elements.franchiseTeamSelect, teams[0].name);

  state.franchise = loadFranchise();
  if (state.franchise) {
    elements.franchiseTeamSelect.value = state.franchise.teamName;
    elements.saveBadge.textContent = 'Loaded local franchise save';
  }

  elements.modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const mode = button.dataset.mode;
      elements.modeButtons.forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-selected', String(item === button));
      });
      elements.panels.forEach((panel) => {
        const active = panel.id === mode;
        panel.classList.toggle('active', active);
        panel.setAttribute('aria-hidden', String(!active));
      });
    });
  });

  elements.homeTeamSelect.addEventListener('change', (event) => {
    state.quickPlay.homeTeam = event.target.value;
  });

  elements.awayTeamSelect.addEventListener('change', (event) => {
    state.quickPlay.awayTeam = event.target.value;
  });

  elements.simulateGameButton.addEventListener('click', () => {
    if (state.quickPlay.homeTeam === state.quickPlay.awayTeam) {
      elements.quickPlaySummary.textContent = 'Choose two different programs for Quick Play.';
      elements.quickPlayHighlights.innerHTML = '';
      return;
    }

    const homeTeam = getTeam(state.quickPlay.homeTeam);
    const awayTeam = getTeam(state.quickPlay.awayTeam);
    const game = simulateGame(homeTeam, awayTeam);
    game.highlights = buildHighlights(game);
    state.quickPlay.lastGame = game;
    renderQuickPlay();
  });

  elements.startFranchiseButton.addEventListener('click', () => {
    state.franchise = createFranchise(elements.franchiseTeamSelect.value);
    renderFranchise();
    saveFranchise();
  });

  elements.playWeekButton.addEventListener('click', playFranchiseWeek);
  elements.recruitButton.addEventListener('click', recruitProspects);
  elements.resetFranchiseButton.addEventListener('click', resetFranchise);

  initializeInstallPrompt();
  registerServiceWorker();
  renderFranchise();
}

initialize();

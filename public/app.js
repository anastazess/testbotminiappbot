const players = [
  { id: 'zywoo', nickname: 'ZywOo', realName: 'Mathieu Herbaut', country: 'Франция', countryCode: 'FR', team: 'Vitality', role: 'AWP', rating: '1.31', initials: 'Zy', description: 'Французский снайпер, известный точной стрельбой и стабильной игрой на высшем уровне.' },
  { id: 'donk', nickname: 'donk', realName: 'Danil Kryshkovets', country: 'Россия', countryCode: 'RU', team: 'Team Spirit', role: 'Rifler', rating: '1.28', initials: 'dk', description: 'Агрессивный рифлер, прославившийся яркими индивидуальными выступлениями.' },
  { id: 'm0nesy', nickname: 'm0NESY', realName: 'Ilya Osipov', country: 'Россия', countryCode: 'RU', team: 'Team Falcons', role: 'AWP', rating: '1.23', initials: 'm0', description: 'Молодой снайпер с быстрыми реакциями и уверенной игрой с AWP.' },
  { id: 'niko', nickname: 'NiKo', realName: 'Nikola Kovač', country: 'Босния и Герцеговина', countryCode: 'BA', team: 'Team Falcons', role: 'Rifler', rating: '1.18', initials: 'Nk', description: 'Опытный рифлер с сильной стрельбой и большим опытом на международной сцене.' },
  { id: 'simple', nickname: 's1mple', realName: 'Oleksandr Kostyliev', country: 'Украина', countryCode: 'UA', team: 'NAVI', role: 'AWP', rating: '1.20', initials: 's1', description: 'Один из самых известных игроков в истории Counter-Strike, выступающий с AWP и винтовками.' },
  { id: 'apex', nickname: 'apEX', realName: 'Dan Madesclaire', country: 'Франция', countryCode: 'FR', team: 'Vitality', role: 'IGL', rating: '1.02', initials: 'aP', description: 'Капитан и внутриигровой лидер, направляющий команду во время раундов.' },
];

const teams = [
  { id: 'vitality', name: 'Team Vitality', short: 'V', region: 'Европа · Франция', roster: ['ZywOo', 'apEX', 'Spinx', 'mezii', 'ropz'], description: 'Европейская киберспортивная организация с сильным составом по Counter-Strike.' },
  { id: 'spirit', name: 'Team Spirit', short: 'TS', region: 'Европа · СНГ', roster: ['donk', 'sh1ro', 'zont1x', 'magixx', 'chopper'], description: 'Команда, известная молодыми талантами и быстрым, агрессивным стилем игры.' },
  { id: 'falcons', name: 'Team Falcons', short: 'F', region: 'Европа · Саудовская Аравия', roster: ['NiKo', 'm0NESY', 'TeSeS', 'kyxsan', 'kyousuke'], description: 'Международная организация, собравшая игроков с большим опытом на топ-уровне.' },
  { id: 'navi', name: 'NAVI', short: 'N', region: 'Европа · Украина', roster: ['b1t', 'iM', 'w0nderful', 'jL', 'Aleksib'], description: 'Одна из наиболее узнаваемых организаций в истории Counter-Strike.' },
];

const grid = document.querySelector('#card-grid');
const searchInput = document.querySelector('#search-input');
const filterRow = document.querySelector('#filter-row');
const emptyState = document.querySelector('#empty-state');
const resultCount = document.querySelector('#result-count');
const dialog = document.querySelector('#profile-dialog');
const profileContent = document.querySelector('#profile-content');
let currentView = 'players';
let currentFilter = 'Все';
let favorites = readFavorites();

function readFavorites() {
  try {
    return new Set(JSON.parse(localStorage.getItem('cs2-scout-favorites') || '[]'));
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem('cs2-scout-favorites', JSON.stringify([...favorites]));
}

function renderPlayers() {
  const query = searchInput.value.trim().toLowerCase();
  const shown = players.filter((player) => {
    const matchesQuery = [player.nickname, player.realName, player.team, player.role, player.country]
      .some((value) => value.toLowerCase().includes(query));
    return matchesQuery && (currentFilter === 'Все' || player.role === currentFilter);
  });
  resultCount.textContent = `${String(shown.length).padStart(2, '0')} PLAYERS`;
  grid.innerHTML = shown.map((player) => `
    <article class="player-card" data-profile="${player.id}" tabindex="0" role="button" aria-label="Профиль ${player.nickname}">
      <div class="player-visual">
        <span class="player-initials">${player.initials}</span>
        <span class="player-flag"><span class="flag-square">${player.countryCode}</span>${player.country}</span>
        <button class="favorite-button ${favorites.has(player.id) ? 'saved' : ''}" data-favorite="${player.id}" aria-label="${favorites.has(player.id) ? 'Убрать из' : 'Добавить в'} избранное">${favorites.has(player.id) ? '♥' : '♡'}</button>
      </div>
      <div class="player-info">
        <div class="card-topline"><h3 class="player-name">${player.nickname}</h3><span class="rating">${player.rating}</span></div>
        <span class="real-name">${player.realName}</span>
        <div class="card-bottom"><span class="role-tag">${player.role}</span><span class="team-label"><span class="team-monogram">${teamShort(player.team)}</span>${player.team}</span><span class="card-arrow">↗</span></div>
      </div>
    </article>
  `).join('');
  emptyState.hidden = shown.length > 0;
  grid.hidden = shown.length === 0;
}

function renderTeams() {
  const query = searchInput.value.trim().toLowerCase();
  const shown = teams.filter((team) => [team.name, team.region, ...team.roster]
    .some((value) => value.toLowerCase().includes(query)));
  resultCount.textContent = `${String(shown.length).padStart(2, '0')} TEAMS`;
  grid.innerHTML = shown.map((team) => `
    <article class="team-card" data-team="${team.id}" tabindex="0" role="button" aria-label="Состав ${team.name}">
      <div class="card-topline"><span class="team-monogram">${team.short}</span><span class="roster-count">${team.roster.length} ИГРОКОВ</span></div>
      <h3 class="team-name">${team.name}</h3>
      <div class="team-region">${team.region}</div>
      <div class="roster-preview">${team.roster.slice(0, 3).map((player) => `<span>${player}</span>`).join('')}<span>+${team.roster.length - 3}</span></div>
      <div class="card-bottom"><span class="role-tag">СОСТАВ</span><span class="card-arrow">↗</span></div>
    </article>
  `).join('');
  emptyState.hidden = shown.length > 0;
  grid.hidden = shown.length === 0;
}

function render() {
  if (currentView === 'players') renderPlayers();
  else renderTeams();
}

function teamShort(name) {
  if (name === 'Team Spirit') return 'TS';
  if (name === 'Team Falcons') return 'F';
  return name === 'Vitality' ? 'V' : 'N';
}

function showProfile(player) {
  profileContent.innerHTML = `
    <div class="dialog-visual">${player.initials}</div>
    <h2 class="dialog-title">${player.nickname}</h2>
    <div class="dialog-subtitle">${player.realName} · ${player.country}</div>
    <p class="dialog-description">${player.description}</p>
    <div class="card-bottom"><span class="role-tag">${player.role}</span><span class="team-label">${player.team}</span><span class="rating">Рейтинг ${player.rating}</span></div>
  `;
  openDialog();
}

function showTeam(team) {
  profileContent.innerHTML = `
    <div class="dialog-visual">${team.short}</div>
    <h2 class="dialog-title">${team.name}</h2>
    <div class="dialog-subtitle">${team.region}</div>
    <p class="dialog-description">${team.description}</p>
    <strong>ИГРОКИ СОСТАВА</strong>
    <div class="dialog-roster">${team.roster.map((nickname) => `<span>${nickname}</span>`).join('')}</div>
  `;
  openDialog();
}

function openDialog() {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    currentView = tab.dataset.view;
    currentFilter = 'Все';
    document.querySelectorAll('.tab').forEach((item) => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    filterRow.hidden = currentView !== 'players';
    render();
  });
});

filterRow.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-filter]');
  if (!chip) return;
  currentFilter = chip.dataset.filter;
  filterRow.querySelectorAll('.filter-chip').forEach((item) => item.classList.toggle('selected', item === chip));
  render();
});

searchInput.addEventListener('input', render);

grid.addEventListener('click', (event) => {
  const favoriteButton = event.target.closest('[data-favorite]');
  if (favoriteButton) {
    const id = favoriteButton.dataset.favorite;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    saveFavorites();
    render();
    return;
  }
  const playerCard = event.target.closest('[data-profile]');
  if (playerCard) {
    const player = players.find((item) => item.id === playerCard.dataset.profile);
    if (player) showProfile(player);
    return;
  }
  const teamCard = event.target.closest('[data-team]');
  if (teamCard) {
    const team = teams.find((item) => item.id === teamCard.dataset.team);
    if (team) showTeam(team);
  }
});

grid.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-profile], [data-team]')) {
    event.preventDefault();
    event.target.click();
  }
});

document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
document.querySelector('#favorites-shortcut').addEventListener('click', () => {
  currentView = 'players';
  currentFilter = 'Все';
  searchInput.value = '';
  document.querySelectorAll('.tab').forEach((tab) => {
    const active = tab.dataset.view === 'players';
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  filterRow.hidden = false;
  grid.innerHTML = '';
  const shownFavorites = players.filter((player) => favorites.has(player.id));
  resultCount.textContent = `${String(shownFavorites.length).padStart(2, '0')} FAVORITES`;
  grid.innerHTML = shownFavorites.map((player) => `
    <article class="player-card" data-profile="${player.id}" tabindex="0" role="button" aria-label="Профиль ${player.nickname}">
      <div class="player-visual"><span class="player-initials">${player.initials}</span><span class="player-flag"><span class="flag-square">${player.countryCode}</span>${player.country}</span><button class="favorite-button saved" data-favorite="${player.id}" aria-label="Убрать из избранного">♥</button></div>
      <div class="player-info"><div class="card-topline"><h3 class="player-name">${player.nickname}</h3><span class="rating">${player.rating}</span></div><span class="real-name">${player.realName}</span><div class="card-bottom"><span class="role-tag">${player.role}</span><span class="team-label"><span class="team-monogram">${teamShort(player.team)}</span>${player.team}</span><span class="card-arrow">↗</span></div></div>
    </article>
  `).join('');
  emptyState.hidden = shownFavorites.length > 0;
  grid.hidden = shownFavorites.length === 0;
  document.querySelector('#catalog').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('#share-button').addEventListener('click', async () => {
  const shareUrl = window.location.href;
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.openTelegramLink) {
    window.Telegram.WebApp.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent('CS2 Scout — игроки и команды CS2')}`);
    return;
  }
  if (navigator.share) await navigator.share({ title: 'CS2 Scout', text: 'Игроки и команды CS2', url: shareUrl });
  else if (navigator.clipboard) await navigator.clipboard.writeText(shareUrl);
});

if (window.Telegram && window.Telegram.WebApp) {
  const telegram = window.Telegram.WebApp;
  telegram.ready();
  telegram.expand();
  if (telegram.themeParams.bg_color) document.documentElement.style.setProperty('--telegram-bg', telegram.themeParams.bg_color);
  if (telegram.themeParams.text_color) document.documentElement.style.setProperty('--text', telegram.themeParams.text_color);
}

filterRow.hidden = false;
render();

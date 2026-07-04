document.addEventListener('DOMContentLoaded', function () {
  const API_BASE = 'https://valorant-api.com/v1';

  const state = {
    agents: [],
    themes: [],
    ranks: [],
    selectedAgent: null,
    selectedTheme: null,
    selectedRank: null,
  };

  const $ = (selector) => document.querySelector(selector);

  const dom = {
    userName: $('#userName'),
    submitBtn: $('#submitBtn'),
    randomizeBtn: $('#randomizeBtn'),
    profileCard: $('#profileCard'),
    profileStatus: $('#profileStatus'),
    themeBackground: $('#themeBackground'),
    agentPortrait: $('#agentPortrait'),
    rankIcon: $('#rankIcon'),
    ingameName: $('#ingameName'),
    agentNameLabel: $('#agentNameLabel'),
    agentList: $('.AgentList'),
    agentBtn: $('.agentBtn'),
    agentSearch: $('#agentSearch'),
    themeList: $('.ThemeList'),
    themeBtn: $('.themeBtn'),
    themeSearch: $('#themeSearch'),
    rankList: $('.RankList'),
    rankBtn: $('.rankBtn'),
    rankSearch: $('#rankSearch'),
    agentBadge: $('#selectedAgentBadge'),
    themeBadge: $('#selectedThemeBadge'),
    rankBadge: $('#selectedRankBadge'),
  };

  function setStatus(message, type = 'neutral') {
    if (!dom.profileStatus) return;
    dom.profileStatus.textContent = message;
    dom.profileStatus.classList.remove('status-error', 'status-success');
    if (type === 'error') dom.profileStatus.classList.add('status-error');
    if (type === 'success') dom.profileStatus.classList.add('status-success');
  }

  function fetchJSON(url) {
    return fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      return response.json();
    });
  }

  function setButtonText(button, text) {
    if (!button) return;
    const label = button.querySelector('.btn-label');
    if (label) {
      label.textContent = text;
    } else {
      button.textContent = text;
    }
    button.setAttribute('title', text);
  }

  function cleanText(value) {
    return String(value || '').trim();
  }

  function getThemeImage(bundle) {
    return bundle?.displayIcon || bundle?.verticalPromoImage || '';
  }

  function getAgentImage(agent) {
    return agent?.fullPortraitV2 || agent?.fullPortrait || agent?.bustPortrait || agent?.displayIcon || '';
  }

  function getRankImage(rank) {
    return rank?.smallIcon || rank?.largeIcon || rank?.rankTriangleDownIcon || '';
  }

  function setBackgroundImage(element, url) {
    if (!element) return;
    element.style.backgroundImage = url ? `url("${url}")` : '';
  }

  function updateBadges() {
    if (dom.agentBadge) dom.agentBadge.textContent = `Agent: ${state.selectedAgent?.displayName || '—'}`;
    if (dom.themeBadge) dom.themeBadge.textContent = `Theme: ${state.selectedTheme?.displayName || '—'}`;
    if (dom.rankBadge) dom.rankBadge.textContent = `Rank: ${state.selectedRank?.divisionName || '—'}`;
  }

  function updateProfileDisplay() {
    const playerName = cleanText(dom.userName?.value) || 'PLAYER';
    const hasContent = Boolean(
      cleanText(dom.userName?.value) || state.selectedAgent || state.selectedTheme || state.selectedRank
    );

    if (dom.profileCard) {
      dom.profileCard.classList.toggle('is-empty', !hasContent);
    }

    setBackgroundImage(dom.themeBackground, getThemeImage(state.selectedTheme));
    setBackgroundImage(dom.agentPortrait, getAgentImage(state.selectedAgent));
    setBackgroundImage(dom.rankIcon, getRankImage(state.selectedRank));

    if (dom.ingameName) dom.ingameName.textContent = playerName;
    if (dom.agentNameLabel) {
      dom.agentNameLabel.textContent = state.selectedAgent
        ? `Agent locked: ${state.selectedAgent.displayName}`
        : 'Agent locked: —';
    }

    updateBadges();
  }

  function playGenerateAnimation() {
    if (!dom.profileCard) return;
    dom.profileCard.classList.remove('is-generated');
    void dom.profileCard.offsetWidth;
    dom.profileCard.classList.add('is-generated');
  }

  function flashPanel() {
    const panel = document.querySelector('.control-panel');
    if (!panel) return;
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
  }

  function validateProfile() {
    const missing = [];
    if (!cleanText(dom.userName?.value)) missing.push('name');
    if (!state.selectedAgent) missing.push('agent');
    if (!state.selectedTheme) missing.push('theme');
    if (!state.selectedRank) missing.push('rank');
    return missing;
  }

  function renderDropdown({ list, search, button, items, getName, getIcon, onSelect }) {
    if (!list || !search || !button) return;

    list.querySelectorAll('.dynamic-option').forEach((element) => element.remove());
    const optionRefs = [];

    items.forEach((item) => {
      const name = getName(item);
      const li = document.createElement('li');
      li.className = 'dynamic-option';

      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'dropdown-item';

      const iconUrl = getIcon(item);
      if (iconUrl) {
        const img = document.createElement('img');
        img.src = iconUrl;
        img.alt = '';
        img.className = 'dropdown-thumb';
        img.loading = 'lazy';
        option.appendChild(img);
      }

      const label = document.createElement('span');
      label.textContent = name;
      option.appendChild(label);

      option.addEventListener('click', () => {
        setButtonText(button, name);
        onSelect(item);
        updateProfileDisplay();
        setStatus('Preview updated. Press Generate Card when ready.', 'success');
      });

      li.appendChild(option);
      list.appendChild(li);
      optionRefs.push({ li, name: name.toLowerCase() });
    });

    search.addEventListener('click', (event) => event.stopPropagation());
    search.addEventListener('input', function () {
      const query = this.value.toLowerCase();
      optionRefs.forEach((item) => {
        item.li.style.display = item.name.includes(query) ? '' : 'none';
      });
    });
  }

  function sortByName(items, key = 'displayName') {
    return items.slice().sort((a, b) => String(a[key] || '').localeCompare(String(b[key] || '')));
  }

  function chooseDefaultSelections() {
    const yoru = state.agents.find((agent) => agent.displayName?.toLowerCase() === 'yoru');
    const rupture = state.themes.find((theme) => theme.displayName?.toLowerCase().includes('rupture'));
    const diamond = state.ranks.find((rank) => rank.divisionName?.toLowerCase().includes('diamond 1'))
      || state.ranks.find((rank) => rank.divisionName?.toLowerCase().includes('diamond'));

    if (yoru) {
      state.selectedAgent = yoru;
      setButtonText(dom.agentBtn, yoru.displayName);
    }
    if (rupture) {
      state.selectedTheme = rupture;
      setButtonText(dom.themeBtn, rupture.displayName);
    }
    if (diamond) {
      state.selectedRank = diamond;
      setButtonText(dom.rankBtn, diamond.divisionName);
    }

    if (dom.userName && !cleanText(dom.userName.value)) dom.userName.value = 'Kreme';
    updateProfileDisplay();
  }

  function pickRandom(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function randomizeProfile() {
    if (!state.agents.length || !state.themes.length || !state.ranks.length) {
      setStatus('Data is still loading. Try again in a moment.', 'error');
      return;
    }

    state.selectedAgent = pickRandom(state.agents);
    state.selectedTheme = pickRandom(state.themes);
    state.selectedRank = pickRandom(state.ranks);

    if (dom.userName && !cleanText(dom.userName.value)) dom.userName.value = 'PLAYER';

    setButtonText(dom.agentBtn, state.selectedAgent.displayName);
    setButtonText(dom.themeBtn, state.selectedTheme.displayName);
    setButtonText(dom.rankBtn, state.selectedRank.divisionName);

    updateProfileDisplay();
    playGenerateAnimation();
    setStatus('Random profile generated.', 'success');
  }

  async function loadValorantData() {
    try {
      setStatus('Syncing Valorant API data...');

      const [agentsResult, bundlesResult, ranksResult] = await Promise.all([
        fetchJSON(`${API_BASE}/agents`),
        fetchJSON(`${API_BASE}/bundles`),
        fetchJSON(`${API_BASE}/competitivetiers`),
      ]);

      state.agents = sortByName(
        (agentsResult.data || []).filter((agent) => agent.isPlayableCharacter && getAgentImage(agent))
      );

      state.themes = sortByName(
        (bundlesResult.data || []).filter((bundle) => bundle.displayName)
      );

      const latestTierSet = (ranksResult.data || [])
        .slice()
        .reverse()
        .find((tierSet) => Array.isArray(tierSet.tiers) && tierSet.tiers.length);

      state.ranks = (latestTierSet?.tiers || [])
        .filter((tier) => {
          const name = tier.divisionName || '';
          return name && !name.toLowerCase().includes('unused') && getRankImage(tier);
        })
        .sort((a, b) => a.tier - b.tier);

      renderDropdown({
        list: dom.agentList,
        search: dom.agentSearch,
        button: dom.agentBtn,
        items: state.agents,
        getName: (agent) => agent.displayName,
        getIcon: (agent) => agent.displayIcon,
        onSelect: (agent) => { state.selectedAgent = agent; },
      });

      renderDropdown({
        list: dom.themeList,
        search: dom.themeSearch,
        button: dom.themeBtn,
        items: state.themes,
        getName: (theme) => theme.displayName,
        getIcon: (theme) => getThemeImage(theme),
        onSelect: (theme) => { state.selectedTheme = theme; },
      });

      renderDropdown({
        list: dom.rankList,
        search: dom.rankSearch,
        button: dom.rankBtn,
        items: state.ranks,
        getName: (rank) => rank.divisionName,
        getIcon: (rank) => getRankImage(rank),
        onSelect: (rank) => { state.selectedRank = rank; },
      });

      chooseDefaultSelections();
      setStatus('Data synced. Customize your card or press Generate.', 'success');
    } catch (error) {
      console.error(error);
      setStatus('Unable to load Valorant API data. Check connection or API availability.', 'error');
    }
  }

  if (dom.userName) {
    dom.userName.addEventListener('input', updateProfileDisplay);
  }

  if (dom.submitBtn) {
    dom.submitBtn.addEventListener('click', () => {
      const missing = validateProfile();
      if (missing.length) {
        setStatus(`Missing ${missing.join(', ')}. Complete all fields first.`, 'error');
        flashPanel();
        return;
      }

      updateProfileDisplay();
      playGenerateAnimation();
      setStatus('Profile card generated. Take a screenshot or continue customizing.', 'success');
    });
  }

  if (dom.randomizeBtn) {
    dom.randomizeBtn.addEventListener('click', randomizeProfile);
  }

  updateProfileDisplay();
  loadValorantData();
});

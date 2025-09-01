document.addEventListener('DOMContentLoaded', function() {
  // Store selected data for display
  let selectedAgent = null;
  let selectedTheme = null;
  let selectedRank = null;

  // Function to update the profile display
  function updateProfileDisplay() {
    const themeBackground = document.getElementById('themeBackground');
    const agentPortrait = document.getElementById('agentPortrait');
    const rankIcon = document.getElementById('rankIcon');
    const ingameName = document.getElementById('ingameName');
    const userNameInput = document.getElementById('userName');

    if (selectedTheme && themeBackground) {
      themeBackground.style.backgroundImage = `url(${selectedTheme.displayIcon})`;
    }
    
    if (selectedAgent && agentPortrait) {
      agentPortrait.style.backgroundImage = `url(${selectedAgent.fullPortrait})`;
    }
    
    if (selectedRank && rankIcon) {
      rankIcon.style.backgroundImage = `url(${selectedRank.smallIcon})`;
    }

    if (userNameInput && ingameName) {
      ingameName.textContent = userNameInput.value || '';
    }
  }

  function showProfile() {
    updateProfileDisplay();
    const profileContainer = document.querySelector('.profile-display-container');
    if (profileContainer) {
      profileContainer.style.opacity = '1';
      profileContainer.style.visibility = 'visible';
    }
  }

  const profileContainer = document.querySelector('.profile-display-container');
  if (profileContainer) {
    profileContainer.style.opacity = '0';
    profileContainer.style.visibility = 'hidden';
    profileContainer.style.transition = 'opacity 0.3s ease-in-out';
  }

  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', function() {
      showProfile();
    });
  }

  fetch("https://valorant-api.com/v1/agents")
    .then(response => response.json())
    .then(result => {
      const agentList = document.querySelector('.AgentList');
      const agentBtn = document.querySelector('.agentBtn');
      const agentSearch = document.getElementById('agentSearch');
      if (!agentList || !agentBtn || !agentSearch) {
        console.error('Required elements not found.');
        return;
      }
      const items = [];
      const uniqueAgents = new Set();
      result['data'].forEach(agent => {
        if (!uniqueAgents.has(agent.displayName)) {
          uniqueAgents.add(agent.displayName);
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'dropdown-item';
          a.textContent = agent.displayName;
          a.addEventListener('click', function() {
            agentBtn.innerHTML = agent.displayName;
            selectedAgent = agent;
          });
          li.appendChild(a);
          agentList.appendChild(li);
          items.push({ li, name: agent.displayName.toLowerCase() });
        }
      });

      
      agentSearch.addEventListener('input', function() {
        const query = this.value.toLowerCase();
        items.forEach(item => {
          if (item.name.includes(query)) {
            item.li.style.display = '';
          } else {
            item.li.style.display = 'none';
          }
        });
      });

//THEME
      fetch("https://valorant-api.com/v1/bundles")
        .then(response => response.json())
        .then(result => {
          const themeList = document.querySelector('.ThemeList');
          const themeBtn = document.querySelector('.themeBtn');
          const themeSearch = document.getElementById('themeSearch');
          if (!themeList || !themeBtn || !themeSearch) {
            console.error('Theme elements not found.');
            return;
          }
          const themeItems = [];
          const uniqueThemes = new Set();
          result['data'].forEach(bundle => {
            if (!uniqueThemes.has(bundle.displayName)) {
              uniqueThemes.add(bundle.displayName);
              const li = document.createElement('li');
              const a = document.createElement('a');
              a.className = 'dropdown-item';
              a.textContent = bundle.displayName;
              a.addEventListener('click', function() {
                themeBtn.innerHTML = bundle.displayName;
                selectedTheme = bundle;
              });
              li.appendChild(a);
              themeList.appendChild(li);
              themeItems.push({ li, name: bundle.displayName.toLowerCase() });
            }
          });

          themeSearch.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            themeItems.forEach(item => {
              if (item.name.includes(query)) {
                item.li.style.display = '';
              } else {
                item.li.style.display = 'none';
              }
            });
          });
        });

//RANK
      fetch("https://valorant-api.com/v1/competitivetiers")
        .then(response => response.json())
        .then(result => {
          const rankList = document.querySelector('.RankList');
          const rankBtn = document.querySelector('.rankBtn');
          const rankSearch = document.getElementById('rankSearch');
          if (!rankList || !rankBtn || !rankSearch) {
            console.error('Rank elements not found.');
            return;
          }
          const rankItems = [];
          const uniqueRanks = new Set();
          result['data'][0]['tiers'].forEach(tier => {
            if (!uniqueRanks.has(tier.divisionName) && 
                !tier.divisionName.toLowerCase().includes('unused')) {
              uniqueRanks.add(tier.divisionName);
              const li = document.createElement('li');
              const a = document.createElement('a');
              a.className = 'dropdown-item';
              a.textContent = tier.divisionName;
              a.addEventListener('click', function() {
                rankBtn.innerHTML = tier.divisionName;
                selectedRank = tier;
              });
              li.appendChild(a);
              rankList.appendChild(li);
              rankItems.push({ li, name: tier.divisionName.toLowerCase() });
            }
          });

          rankSearch.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            rankItems.forEach(item => {
              if (item.name.includes(query)) {
                item.li.style.display = '';
              } else {
                item.li.style.display = 'none';
              }
            });
          });
        });
    });
});
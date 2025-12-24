document.addEventListener('DOMContentLoaded', () => {
  const scheduleContainer = document.getElementById('schedule');
  const searchInput = document.getElementById('searchInput');
  let allTalks = [];
  let processedTalks = [];

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const createScheduleItemHTML = (item) => {
    let itemClass = 'schedule-item';
    let detailsHTML = '';

    if (item.isBreak) {
      itemClass += ' break';
      detailsHTML = `<div class="details"><h2>${item.title}</h2></div>`;
    } else {
      detailsHTML = `
        <div class="details">
          <h2>${item.title}</h2>
          <p class="speakers">By: ${item.speakers.join(', ')}</p>
          <p class="description">${item.description}</p>
          <div class="category">
            ${item.category.map(cat => `<span>${cat}</span>`).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="${itemClass}">
        <div class="time">${item.startTime} - ${item.endTime}</div>
        ${detailsHTML}
      </div>
    `;
  };

  const renderSchedule = (filter = '') => {
    scheduleContainer.innerHTML = '';

    if (processedTalks.length === 0) {
      scheduleContainer.innerHTML = '<p class="loading">Loading schedule...</p>';
      return;
    }

    const lowerCaseFilter = filter.toLowerCase();
    const filteredTalks = processedTalks.filter(item => {
      if (filter === '') return true;
      if (item.isBreak) {
        return item.title.toLowerCase().includes(lowerCaseFilter);
      }
      const matchesTitle = item.title.toLowerCase().includes(lowerCaseFilter);
      const matchesSpeakers = item.speakers.some(speaker => speaker.toLowerCase().includes(lowerCaseFilter));
      const matchesCategory = item.category.some(cat => cat.toLowerCase().includes(lowerCaseFilter));
      return matchesTitle || matchesSpeakers || matchesCategory;
    });

    if (filteredTalks.length === 0) {
      scheduleContainer.innerHTML = '<p class="no-results">No talks found matching your filter.</p>';
      return;
    }

    let scheduleHTML = '';
    filteredTalks.forEach(item => {
      scheduleHTML += createScheduleItemHTML(item);
    });
    scheduleContainer.innerHTML = scheduleHTML;
  };

  const clearSearchBtn = document.getElementById('clearSearchBtn');

  // Initial render to show loading message
  renderSchedule();

  fetch('/api/schedule')
    .then(response => response.json())
    .then(data => {
      allTalks = data;
      let currentTime = new Date();
      currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

      let lunchInserted = false;
      allTalks.forEach((talk, index) => {
        if (index === 3 && !lunchInserted) {
          const lunchStartTime = new Date(currentTime.getTime());
          currentTime.setMinutes(currentTime.getMinutes() + 60); // 1-hour lunch
          const lunchEndTime = new Date(currentTime.getTime());

          processedTalks.push({
            isBreak: true,
            title: 'Lunch Break',
            startTime: formatTime(lunchStartTime),
            endTime: formatTime(lunchEndTime)
          });
          lunchInserted = true;
        }
        
        const talkStartTime = new Date(currentTime.getTime());
        currentTime.setMinutes(currentTime.getMinutes() + talk.duration);
        const talkEndTime = new Date(currentTime.getTime());

        processedTalks.push({
          ...talk,
          startTime: formatTime(talkStartTime),
          endTime: formatTime(talkEndTime)
        });

        if (index < allTalks.length - 1) {
            currentTime.setMinutes(currentTime.getMinutes() + 10); // 10 min transition
        }
      });
      // Re-render with the processed data
      renderSchedule();
    })
    .catch(error => {
      console.error('Error fetching schedule:', error);
      scheduleContainer.innerHTML = '<p class="error">Could not load schedule. Please try again later.</p>';
    });

  searchInput.addEventListener('input', (e) => {
    const filter = e.target.value;
    renderSchedule(filter);
    if (filter) {
      clearSearchBtn.classList.add('show');
    } else {
      clearSearchBtn.classList.remove('show');
    }
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderSchedule('');
    clearSearchBtn.classList.remove('show');
    searchInput.focus(); // Keep focus on the input for better UX
  });
});

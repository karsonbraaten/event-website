document.addEventListener('DOMContentLoaded', () => {
  const scheduleContainer = document.getElementById('schedule');
  const searchInput = document.getElementById('searchInput');
  let allTalks = [];

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const renderSchedule = (filter = '') => {
    scheduleContainer.innerHTML = ''; // Clear existing schedule
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

    const createScheduleItem = (item) => {
      const itemDiv = document.createElement('div');
      itemDiv.classList.add('schedule-item');

      // Check if it's a break
      if (item.isBreak) {
        itemDiv.classList.add('break');
        itemDiv.innerHTML = `
          <div class="time">${item.startTime} - ${item.endTime}</div>
          <div class="details"><h2>${item.title}</h2></div>
        `;
        scheduleContainer.appendChild(itemDiv);
        return;
      }

      // Check for search filter
      const lowerCaseFilter = filter.toLowerCase();
      const matchesCategory = item.category.some(cat => cat.toLowerCase().includes(lowerCaseFilter));

      if (filter && !matchesCategory) {
        itemDiv.classList.add('hidden');
      }

      itemDiv.innerHTML = `
        <div class="time">${item.startTime} - ${item.endTime}</div>
        <div class="details">
          <h2>${item.title}</h2>
          <p class="speakers">By: ${item.speakers.join(', ')}</p>
          <p class="description">${item.description}</p>
          <div class="category">
            ${item.category.map(cat => `<span>${cat}</span>`).join('')}
          </div>
        </div>
      `;
      scheduleContainer.appendChild(itemDiv);
    };

    let lunchInserted = false;
    allTalks.forEach((talk, index) => {
      // Insert lunch break after the 3rd talk
      if (index === 3 && !lunchInserted) {
        const lunchStartTime = new Date(currentTime.getTime());
        currentTime.setMinutes(currentTime.getMinutes() + 60); // 1-hour lunch
        const lunchEndTime = new Date(currentTime.getTime());

        createScheduleItem({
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

      createScheduleItem({
        ...talk,
        startTime: formatTime(talkStartTime),
        endTime: formatTime(talkEndTime)
      });

      // Add transition time if it's not the last talk
      if (index < allTalks.length - 1) {
          currentTime.setMinutes(currentTime.getMinutes() + 10); // 10 min transition
      }
    });
  };

  fetch('/api/schedule')
    .then(response => response.json())
    .then(data => {
      allTalks = data;
      renderSchedule();
    })
    .catch(error => {
      console.error('Error fetching schedule:', error);
      scheduleContainer.innerHTML = '<p class="error">Could not load schedule. Please try again later.</p>';
    });

  searchInput.addEventListener('input', (e) => {
    renderSchedule(e.target.value);
  });
});

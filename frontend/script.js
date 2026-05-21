const teamList = document.getElementById('team-list');
const addMemberForm = document.getElementById('add-member-form');

// Build a list item element for each team member.
function createMemberRow(member) {
  const item = document.createElement('li');
  item.className = 'team-item';
  item.dataset.memberId = member.id;

  const info = document.createElement('div');
  info.className = 'member-info';

  const name = document.createElement('p');
  name.className = 'member-name';
  name.textContent = member.name;

  const role = document.createElement('p');
  role.className = 'member-role';
  role.textContent = member.role;

  info.appendChild(name);
  info.appendChild(role);

  const badge = document.createElement('button');
  badge.className = 'status-badge';
  badge.type = 'button';
  badge.dataset.memberId = member.id;
  badge.textContent = member.is_available ? 'AVAILABLE' : 'BUSY';
  badge.classList.add(member.is_available ? 'available' : 'busy');

  const removeButton = document.createElement('button');
  removeButton.className = 'remove-button';
  removeButton.type = 'button';
  removeButton.dataset.memberId = member.id;
  removeButton.textContent = 'Remove';

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.appendChild(badge);
  actions.appendChild(removeButton);

  item.appendChild(info);
  item.appendChild(actions);

  return item;
}

// Refresh the badge style and text after a state change.
function updateBadge(badge, isAvailable) {
  badge.textContent = isAvailable ? 'AVAILABLE' : 'BUSY';
  badge.classList.toggle('available', isAvailable);
  badge.classList.toggle('busy', !isAvailable);
}

// Load the team from the backend and display it.
async function loadTeam() {
  try {
    const response = await fetch('/api/team');
    const team = await response.json();

    teamList.innerHTML = '';
    team.forEach(member => {
      const memberRow = createMemberRow(member);
      teamList.appendChild(memberRow);
    });
  } catch (error) {
    console.error('Unable to load team data:', error);
    teamList.innerHTML = '<li class="team-item">Unable to load team members.</li>';
  }
}

// Add a new team member through the backend.
async function addMember(memberData) {
  try {
    const response = await fetch('/api/team', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(memberData)
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Unable to add member');
    }

    const memberRow = createMemberRow(result.member);
    teamList.appendChild(memberRow);
  } catch (error) {
    console.error('Error adding member:', error);
    alert('Unable to add employee. Please check the inputs and try again.');
  }
}

async function removeMember(memberId, item) {
  try {
    const response = await fetch(`/api/team/${memberId}`, {
      method: 'DELETE'
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Unable to remove member');
    }

    item.remove();
  } catch (error) {
    console.error('Error removing member:', error);
    alert('Unable to remove employee. Please try again.');
  }
}

// Toggle the status locally and send an update to the backend.
async function toggleMemberStatus(memberId, badge) {
  const isCurrentlyAvailable = badge.classList.contains('available');
  const newValue = !isCurrentlyAvailable;

  // Update the UI immediately for fast feedback.
  updateBadge(badge, newValue);

  try {
    const response = await fetch('/api/toggle-status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: memberId })
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to save status');
    }

    updateBadge(badge, result.is_available);
  } catch (error) {
    console.error('Error updating status:', error);
    updateBadge(badge, isCurrentlyAvailable);
    alert('Could not update status. Please try again.');
  }
}

// Handle clicks on status badges and remove buttons using event delegation.
teamList.addEventListener('click', event => {
  const removeButton = event.target.closest('.remove-button');
  if (removeButton) {
    const memberId = removeButton.dataset.memberId;
    const item = removeButton.closest('.team-item');
    if (memberId && item) {
      removeMember(memberId, item);
    }
    return;
  }

  const badge = event.target.closest('.status-badge');
  if (!badge) {
    return;
  }

  const memberId = badge.dataset.memberId;
  if (!memberId) {
    return;
  }

  toggleMemberStatus(memberId, badge);
});

addMemberForm.addEventListener('submit', event => {
  event.preventDefault();

  const formData = new FormData(addMemberForm);
  const name = formData.get('name')?.trim();
  const role = formData.get('role')?.trim();
  const isAvailable = formData.get('is_available') === 'true';

  if (!name || !role) {
    alert('Please enter both name and role.');
    return;
  }

  addMember({ name, role, is_available: isAvailable });
  addMemberForm.reset();
});

window.addEventListener('DOMContentLoaded', loadTeam);

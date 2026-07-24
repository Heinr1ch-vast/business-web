const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const leadForm = document.getElementById('leadForm');
const leadResponse = document.getElementById('leadResponse');
const leadCount = document.getElementById('leadCount');
const dashboardTotal = document.getElementById('dashboardTotal');
const leadList = document.getElementById('leadList');
const STORAGE_KEYS = {
  leads: 'revenueLaunchLeads',
  contacts: 'revenueLaunchContacts'
};

const readDatabase = key => {
  try {
    const storedValue = window.localStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : [];
  } catch {
    return [];
  }
};

const writeDatabase = (key, records) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(records));
  } catch {
    console.warn('Unable to persist browser database records.');
  }
};

const saveRecord = (key, record) => {
  const records = readDatabase(key);
  records.unshift(record);
  writeDatabase(key, records);
  return records.length;
};

const updateLeadCount = () => {
  const total = readDatabase(STORAGE_KEYS.leads).length;
  if (leadCount) {
    leadCount.textContent = `${total} active ${total === 1 ? 'inquiry' : 'inquiries'}`;
  }
  if (dashboardTotal) {
    dashboardTotal.textContent = `${total} saved ${total === 1 ? 'inquiry' : 'inquiries'}`;
  }
  if (leadList) {
    const items = readDatabase(STORAGE_KEYS.leads);
    if (items.length === 0) {
      leadList.innerHTML = '<div class="lead-item"><strong>No inquiries yet</strong><span>Submit the lead form to begin tracking buyers.</span></div>';
      return;
    }

    leadList.innerHTML = items.map(item => `
      <div class="lead-item">
        <strong>${item.businessName}</strong>
        <div>${item.email}</div>
        <div>${item.offerGoal} • ${item.budget}</div>
        <div>${new Date(item.createdAt).toLocaleString()}</div>
      </div>
    `).join('');
  }
};

const setFieldError = (field, message) => {
  field.classList.add('input-error');
  field.setAttribute('aria-invalid', 'true');
  field.setCustomValidity(message);
};

const clearFieldError = field => {
  field.classList.remove('input-error');
  field.removeAttribute('aria-invalid');
  field.setCustomValidity('');
};

const setFormMessage = (responseNode, message, isError = false) => {
  if (!responseNode) return;
  responseNode.textContent = message;
  responseNode.classList.toggle('error', isError);
};

const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validateLeadForm = form => {
  const formData = new FormData(form);
  const businessName = String(formData.get('businessName') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const offerGoal = String(formData.get('offerGoal') || '').trim();
  const budget = String(formData.get('budget') || '').trim();
  let valid = true;

  form.querySelectorAll('input, select').forEach(clearFieldError);

  if (businessName.length < 2) {
    setFieldError(form.elements.businessName, 'Please enter your business name.');
    valid = false;
  }

  if (!isValidEmail(email)) {
    setFieldError(form.elements.email, 'Please enter a valid email address.');
    valid = false;
  }

  if (!offerGoal) {
    setFieldError(form.elements.offerGoal, 'Please choose a goal for your offer.');
    valid = false;
  }

  if (budget.length < 2) {
    setFieldError(form.elements.budget, 'Please tell us your budget or monthly target.');
    valid = false;
  }

  return { valid, businessName, email, offerGoal, budget };
};

const submitLeadToApi = async payload => {
  const endpoint = '/api/submit-lead';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Submission failed');
    }

    return true;
  } catch {
    return false;
  }
};

navToggle?.addEventListener('click', () => {
  siteNav?.classList.toggle('open');
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    siteNav?.classList.remove('open');
  });
});

leadForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const { valid, businessName, email, offerGoal, budget } = validateLeadForm(leadForm);

  if (!valid) {
    setFormMessage(leadResponse, 'Please correct the highlighted fields to request your audit.', true);
    return;
  }

  const payload = {
    businessName,
    email,
    offerGoal,
    budget,
    createdAt: new Date().toISOString()
  };

  const submitted = await submitLeadToApi(payload);

  if (submitted) {
    saveRecord(STORAGE_KEYS.leads, payload);
    updateLeadCount();
    setFormMessage(leadResponse, `Thanks, ${businessName}! Your request for a ${offerGoal.toLowerCase()} audit is ready for follow-up.`);
    leadForm.reset();
    return;
  }

  saveRecord(STORAGE_KEYS.leads, payload);
  updateLeadCount();
  setFormMessage(leadResponse, `Thanks, ${businessName}! Your request has been saved locally and is ready for follow-up.`, false);
  leadForm.reset();
});

updateLeadCount();

const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');

const addChatMessage = (text, type = 'user') => {
  if (!chatMessages) return;
  const messageElement = document.createElement('div');
  messageElement.className = `chat-message ${type}`;
  messageElement.textContent = text;
  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

chatForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!chatInput) return;
  const message = chatInput.value.trim();
  if (!message) return;

  addChatMessage(message, 'user');
  chatInput.value = '';
  chatInput.focus();

  window.setTimeout(() => {
    addChatMessage('That is a strong offer idea. You can turn it into a premium landing page with a clear price and CTA.', 'system');
  }, 500);
});

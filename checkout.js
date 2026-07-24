const checkoutPlan = document.getElementById('checkoutPlan');
const planName = document.getElementById('planName');
const planPrice = document.getElementById('planPrice');
const checkoutButton = document.getElementById('checkoutButton');
const paymentMethodForm = document.getElementById('paymentMethodForm');
const paymentMethodResponse = document.getElementById('paymentMethodResponse');
const bankAccountForm = document.getElementById('bankAccountForm');
const bankAccountResponse = document.getElementById('bankAccountResponse');

const plans = {
  Starter: {
    label: 'Starter Plan',
    price: '$49/mo',
    url: 'https://buy.stripe.com/your-starter-link'
  },
  Growth: {
    label: 'Growth Plan',
    price: '$149/mo',
    url: 'https://buy.stripe.com/your-growth-link'
  },
  Authority: {
    label: 'Authority Plan',
    price: '$299/mo',
    url: 'https://buy.stripe.com/your-authority-link'
  }
};

const BANK_ACCOUNT_STORAGE_KEY = 'revenueLaunchBankAccounts';
const PAYMENT_METHOD_STORAGE_KEY = 'revenueLaunchPaymentMethods';

const updateCheckoutPlan = () => {
  const selected = checkoutPlan?.value || 'Growth';
  const plan = plans[selected] || plans.Growth;

  if (planName) planName.textContent = plan.label;
  if (planPrice) planPrice.innerHTML = `${plan.price.replace('/mo', '')}<span>/mo</span>`;
  if (checkoutButton) {
    checkoutButton.href = plan.url;
    checkoutButton.dataset.plan = selected;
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

const readStoredBankAccounts = () => {
  try {
    const storedValue = window.localStorage.getItem(BANK_ACCOUNT_STORAGE_KEY);
    return storedValue ? JSON.parse(storedValue) : [];
  } catch {
    return [];
  }
};

const readStoredPaymentMethods = () => {
  try {
    const storedValue = window.localStorage.getItem(PAYMENT_METHOD_STORAGE_KEY);
    return storedValue ? JSON.parse(storedValue) : [];
  } catch {
    return [];
  }
};

const saveStoredBankAccount = record => {
  const accounts = readStoredBankAccounts();
  accounts.unshift(record);
  window.localStorage.setItem(BANK_ACCOUNT_STORAGE_KEY, JSON.stringify(accounts));
};

const saveStoredPaymentMethod = record => {
  const methods = readStoredPaymentMethods();
  methods.unshift(record);
  window.localStorage.setItem(PAYMENT_METHOD_STORAGE_KEY, JSON.stringify(methods));
};

const validatePaymentMethodForm = form => {
  const formData = new FormData(form);
  const paymentMethod = String(formData.get('paymentMethod') || '').trim();
  const cardholderName = String(formData.get('cardholderName') || '').trim();
  const cardNumber = String(formData.get('cardNumber') || '').trim();
  const expiryDate = String(formData.get('expiryDate') || '').trim();
  const cvv = String(formData.get('cvv') || '').trim();
  let valid = true;

  form.querySelectorAll('input, select').forEach(clearFieldError);

  if (!paymentMethod) {
    setFieldError(form.elements.paymentMethod, 'Choose a payment method.');
    valid = false;
  }

  if (cardholderName.length < 2) {
    setFieldError(form.elements.cardholderName, 'Enter the cardholder name.');
    valid = false;
  }

  if (cardNumber.replace(/\D/g, '').length < 12) {
    setFieldError(form.elements.cardNumber, 'Enter a valid card number.');
    valid = false;
  }

  if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
    setFieldError(form.elements.expiryDate, 'Enter the expiry date as MM/YY.');
    valid = false;
  }

  if (cvv.replace(/\D/g, '').length < 3) {
    setFieldError(form.elements.cvv, 'Enter a valid CVV.');
    valid = false;
  }

  return { valid, paymentMethod, cardholderName, cardNumber, expiryDate, cvv };
};

const showPaymentMethodMessage = (message, isError = false) => {
  if (!paymentMethodResponse) return;
  paymentMethodResponse.textContent = message;
  paymentMethodResponse.classList.toggle('error', isError);
};

const createCheckoutSession = async (plan, paymentMethod) => {
  const response = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ plan, paymentMethod })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to create checkout session');
  }

  return data.url;
};

const validateBankAccountForm = form => {
  const formData = new FormData(form);
  const accountHolderName = String(formData.get('accountHolderName') || '').trim();
  const bankName = String(formData.get('bankName') || '').trim();
  const accountNumber = String(formData.get('accountNumber') || '').trim();
  const routingNumber = String(formData.get('routingNumber') || '').trim();
  const accountType = String(formData.get('accountType') || '').trim();
  const country = String(formData.get('country') || '').trim();
  let valid = true;

  form.querySelectorAll('input, select').forEach(clearFieldError);

  if (accountHolderName.length < 2) {
    setFieldError(form.elements.accountHolderName, 'Enter the account holder name.');
    valid = false;
  }

  if (bankName.length < 2) {
    setFieldError(form.elements.bankName, 'Enter the bank name.');
    valid = false;
  }

  if (accountNumber.replace(/\D/g, '').length < 5) {
    setFieldError(form.elements.accountNumber, 'Enter a valid account number.');
    valid = false;
  }

  if (routingNumber.replace(/\D/g, '').length < 5) {
    setFieldError(form.elements.routingNumber, 'Enter a valid routing number.');
    valid = false;
  }

  if (!accountType) {
    setFieldError(form.elements.accountType, 'Choose the account type.');
    valid = false;
  }

  if (country.length < 2) {
    setFieldError(form.elements.country, 'Enter the country.');
    valid = false;
  }

  return { valid, accountHolderName, bankName, accountNumber, routingNumber, accountType, country };
};

const submitBankAccountToApi = async payload => {
  const response = await fetch('/api/submit-bank-account', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to save bank account details');
  }

  return data;
};

const showBankAccountMessage = (message, isError = false) => {
  if (!bankAccountResponse) return;
  bankAccountResponse.textContent = message;
  bankAccountResponse.classList.toggle('error', isError);
};

checkoutPlan?.addEventListener('change', updateCheckoutPlan);
updateCheckoutPlan();

paymentMethodForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const { valid, paymentMethod, cardholderName, cardNumber, expiryDate, cvv } = validatePaymentMethodForm(paymentMethodForm);

  if (!valid) {
    showPaymentMethodMessage('Please correct the highlighted card fields.', true);
    return;
  }

  const payload = {
    paymentMethod,
    cardholderName,
    cardNumber: cardNumber.replace(/\D/g, ''),
    expiryDate,
    cvv: cvv.replace(/\D/g, ''),
    createdAt: new Date().toISOString()
  };

  saveStoredPaymentMethod(payload);

  try {
    const selectedPlan = checkoutPlan?.value || 'Growth';
    const checkoutUrl = await createCheckoutSession(selectedPlan, paymentMethod);
    checkoutButton.href = checkoutUrl;
    showPaymentMethodMessage(`${paymentMethod} payment method saved for ${cardholderName}. Redirecting to Stripe...`);
    window.location.href = checkoutUrl;
  } catch (error) {
    showPaymentMethodMessage(`${paymentMethod} payment method saved locally only: ${error.message}`, true);
  }

  paymentMethodForm.reset();
});

bankAccountForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const { valid, accountHolderName, bankName, accountNumber, routingNumber, accountType, country } = validateBankAccountForm(bankAccountForm);

  if (!valid) {
    showBankAccountMessage('Please correct the highlighted bank account fields.', true);
    return;
  }

  const payload = {
    accountHolderName,
    bankName,
    accountNumber,
    routingNumber,
    accountType,
    country,
    createdAt: new Date().toISOString()
  };

  try {
    const result = await submitBankAccountToApi(payload);
    saveStoredBankAccount(result.bankAccount || payload);
    showBankAccountMessage('Bank account details were saved successfully to the configured database.');
    bankAccountForm.reset();
  } catch (error) {
    saveStoredBankAccount(payload);
    showBankAccountMessage(`Bank account saved locally only: ${error.message}`, true);
    bankAccountForm.reset();
  }
});

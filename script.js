document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('transaction-form');
  const descriptionInput = document.getElementById('description');
  const amountInput = document.getElementById('amount');
  const typeInput = document.getElementById('type');
  const categoryInput = document.getElementById('category');
  const submitBtn = document.getElementById('submit-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const transactionList = document.getElementById('transaction-list');
  const incomeDisplay = document.getElementById('income');
  const expensesDisplay = document.getElementById('expenses');
  const balanceDisplay = document.getElementById('balance');

  let editingId = null;

  // Load transactions safely — no crash if storage is corrupted
  let transactions = [];
  try {
    transactions = JSON.parse(localStorage.getItem('transactions')) || [];
  } catch (e) {
    transactions = [];
    showToast('Could not load saved data.', 'error');
  }

  function saveTransactions() {
    try {
      localStorage.setItem('transactions', JSON.stringify(transactions));
    } catch (e) {
      showToast('Storage full — changes could not be saved.', 'error');
    }
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  // Build transaction list items using DOM nodes (not innerHTML) to prevent XSS
  function renderTransactions() {
    transactionList.innerHTML = '';

    if (transactions.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = 'No transactions yet. Add one above!';
      transactionList.appendChild(li);
      return;
    }

    // Show newest first
    [...transactions].reverse().forEach((t) => {
      const li = document.createElement('li');
      li.className = 'transaction-item';

      const info = document.createElement('div');
      info.className = 'transaction-info';

      const desc = document.createElement('span');
      desc.className = `transaction-desc ${t.type}`;
      desc.textContent = t.description;

      const meta = document.createElement('span');
      meta.className = 'transaction-meta';
      const parts = [];
      if (t.category) parts.push(t.category);
      parts.push(`$${parseFloat(t.amount).toFixed(2)}`);
      parts.push(t.date);
      meta.textContent = parts.join(' · ');

      info.appendChild(desc);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'transaction-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'edit-btn';
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', `Edit transaction: ${t.description}`);
      editBtn.addEventListener('click', () => startEdit(t.id));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete transaction: ${t.description}`);
      deleteBtn.addEventListener('click', () => confirmDelete(t.id));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      li.appendChild(info);
      li.appendChild(actions);
      transactionList.appendChild(li);
    });
  }

  function updateSummary() {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = `$${totalIncome.toFixed(2)}`;
    expensesDisplay.textContent = `$${totalExpenses.toFixed(2)}`;
    balanceDisplay.textContent = `$${balance.toFixed(2)}`;
    balanceDisplay.style.color = balance >= 0 ? 'var(--income-color)' : 'var(--expense-color)';
    balanceDisplay.style.fontWeight = '600';

    renderChart(totalIncome, totalExpenses);
  }

  function confirmDelete(id) {
    const t = transactions.find(t => t.id === id);
    if (!t) return;
    if (!confirm(`Delete "${t.description}"?`)) return;
    transactions = transactions.filter(t => t.id !== id);
    saveTransactions();
    renderTransactions();
    updateSummary();
    showToast('Transaction deleted.');
  }

  function startEdit(id) {
    const t = transactions.find(t => t.id === id);
    if (!t) return;
    editingId = id;
    descriptionInput.value = t.description;
    amountInput.value = t.amount;
    typeInput.value = t.type;
    categoryInput.value = t.category || '';
    submitBtn.textContent = 'Update Transaction';
    cancelEditBtn.classList.remove('hidden');
    descriptionInput.focus();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cancelEdit() {
    editingId = null;
    form.reset();
    submitBtn.textContent = 'Save Transaction';
    cancelEditBtn.classList.add('hidden');
  }

  cancelEditBtn.addEventListener('click', cancelEdit);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;

    if (!description) {
      showToast('Please enter a description.', 'error');
      descriptionInput.focus();
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid amount greater than 0.', 'error');
      amountInput.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];

    if (editingId) {
      const idx = transactions.findIndex(t => t.id === editingId);
      if (idx !== -1) {
        transactions[idx] = { ...transactions[idx], description, amount, type, category };
      }
      showToast('Transaction updated.');
      cancelEdit();
    } else {
      transactions.push({ id: generateId(), description, amount, type, category, date: today });
      showToast('Transaction added.');
      form.reset();
    }

    saveTransactions();
    renderTransactions();
    updateSummary();
  });

  // === Toast notifications ===
  let toastTimer;
  function showToast(message, type = 'default') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show${type === 'error' ? ' error' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  renderTransactions();
  updateSummary();
});

// === Chart (outside DOMContentLoaded so renderChart is accessible from updateSummary) ===
let chart;

function renderChart(income, expense) {
  const canvas = document.getElementById('budgetChart');
  const chartEmpty = document.getElementById('chart-empty');

  if (income === 0 && expense === 0) {
    canvas.classList.add('hidden');
    chartEmpty.classList.remove('hidden');
    if (chart) { chart.destroy(); chart = null; }
    return;
  }

  canvas.classList.remove('hidden');
  chartEmpty.classList.add('hidden');

  if (chart) chart.destroy();

  chart = new Chart(canvas.getContext('2d'), {
    type: 'pie',
    data: {
      labels: ['Income', 'Expenses'],
      datasets: [{
        data: [income, expense],
        backgroundColor: ['#4CAF50', '#F44336'],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = income + expense;
              const pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
              return ` $${ctx.parsed.toFixed(2)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

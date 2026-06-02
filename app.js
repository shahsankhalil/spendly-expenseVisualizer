// ============================================
// ⚠️ REPLACE WITH YOUR FIREBASE CONFIG
// ============================================
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCn6vVmDzeK-Pr6P7ScVG0lo5TkGrC2eEc",
  authDomain: "spendly-ff5c5.firebaseapp.com",
  projectId: "spendly-ff5c5",
  storageBucket: "spendly-ff5c5.firebasestorage.app",
  messagingSenderId: "223727509338",
  appId: "1:223727509338:web:31556dc5d10ee3050c9d63",
  measurementId: "G-1LPYX51109"
};
// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get references
const auth = firebase.auth();
const db = firebase.firestore();

console.log("✅ Firebase initialized successfully");

// ── Config ──
const CATEGORY_COLORS = {
  Food:          '#c8f04a',
  Rent:          '#4af0c8',
  Transport:     '#f04a8c',
  Education:     '#4a8cf0',
  Shopping:      '#f0a24a',
  Entertainment: '#c44af0',
  Health:        '#4af05c',
  Utilities:     '#f0e84a',
  Other:         '#f07a4a',
};

const CATEGORY_EMOJI = {
  Food:'🍜', Rent:'🏠', Transport:'🚌', Education:'📚',
  Shopping:'🛍️', Entertainment:'🎮', Health:'💊', Utilities:'💡', Other:'📦',
};

// ── State ──
let currentMonth = new Date().getMonth();
let currentYear  = new Date().getFullYear();
let currentUser  = null;
let donutChart   = null;
let barChart     = null;
let expensesData = [];
let budgetData   = '';

// ── UI Elements ──
const loginPage = document.getElementById('loginPage');
const appPage   = document.getElementById('appPage');
const googleLoginBtn = document.getElementById('googleLoginBtn');
const logoutBtn = document.getElementById('logoutBtn');

// ── Auth State Listener ──
auth.onAuthStateChanged(user => {
  console.log("Auth state changed:", user ? "Logged in" : "Logged out");
  if (user) {
    currentUser = user;
    showApp(user);
  } else {
    showLogin();
  }
});

function showLogin() {
  console.log("Showing login page");
  loginPage.style.display = 'flex';
  appPage.style.display = 'none';
}

function showApp(user) {
  console.log("Showing app, user:", user.displayName);
  loginPage.style.display = 'none';
  appPage.style.display = 'grid';
  
  document.getElementById('userName').textContent = user.displayName || 'User';
  document.getElementById('userEmail').textContent = user.email || '';
  
  if (user.photoURL) {
    document.getElementById('userPhoto').src = user.photoURL;
  }
  
  updateMonthLabel();
  loadMonthData();
}

// ── Google Login Button ──
googleLoginBtn.addEventListener('click', () => {
  console.log("Google login button clicked");
  googleLoginBtn.disabled = true;
  googleLoginBtn.textContent = 'Signing in...';
  
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider)
    .then(result => {
      console.log("✅ Sign in successful", result.user.email);
    })
    .catch(error => {
      console.error("❌ Login error:", error);
      googleLoginBtn.disabled = false;
      googleLoginBtn.textContent = 'Sign in with Google';
      alert('Login failed: ' + error.message);
    });
});

// ── Logout ──
logoutBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to logout?')) {
    auth.signOut().then(() => {
      console.log("✅ Logged out");
    }).catch(err => console.error('Logout error:', err));
  }
});

// ── Month Navigation ──
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

function updateMonthLabel() {
  document.getElementById('monthLabel').textContent =
    `${MONTHS[currentMonth]} ${currentYear}`;
}

document.getElementById('prevMonth').addEventListener('click', () => {
  currentMonth--;
  if (currentMonth < 0) { currentMonth = 11; currentYear--; }
  updateMonthLabel();
  loadMonthData();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  currentMonth++;
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  updateMonthLabel();
  loadMonthData();
});

// ── Firestore Operations ──
function getMonthDoc() {
  if (!currentUser) return null;
  const monthStr = String(currentMonth).padStart(2, '0');
  return db.collection('users').doc(currentUser.uid)
    .collection('months').doc(`${currentYear}-${monthStr}`);
}

async function loadMonthData() {
  showLoading(true);
  try {
    const doc = await getMonthDoc().get();
    if (doc.exists) {
      const data = doc.data();
      budgetData = data.budget || '';
      expensesData = data.expenses || [];
      console.log("✅ Loaded data from Firestore:", data);
    } else {
      budgetData = '';
      expensesData = [];
      console.log("No data found for this month");
    }
    document.getElementById('budgetInput').value = budgetData;
    renderAll();
  } catch (error) {
    console.error('Load error:', error);
    alert('Error loading data: ' + error.message);
  } finally {
    showLoading(false);
  }
}

async function saveMonthData() {
  try {
    await getMonthDoc().set({
      budget: budgetData,
      expenses: expensesData,
      lastUpdated: new Date(),
    });
    console.log("✅ Data saved to Firestore");
  } catch (error) {
    console.error('Save error:', error);
    alert('Error saving data: ' + error.message);
  }
}

function showLoading(show) {
  document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
}

// ── Budget ──
document.getElementById('budgetInput').addEventListener('input', () => {
  budgetData = document.getElementById('budgetInput').value;
  saveMonthData();
  renderAll();
});

// ── Add Expense ──
document.getElementById('addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const cat    = document.getElementById('categorySelect').value;
  const desc   = document.getElementById('descInput').value.trim();
  const amount = parseFloat(document.getElementById('amountInput').value);

  if (!cat || !amount || amount <= 0) {
    shake(e.submitter);
    return;
  }

  expensesData.push({
    id: Date.now(),
    category: cat,
    description: desc || cat,
    amount,
    date: new Date().toISOString(),
  });

  saveMonthData();

  document.getElementById('categorySelect').value = '';
  document.getElementById('descInput').value = '';
  document.getElementById('amountInput').value = '';

  renderAll();
});

function shake(el) {
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake 0.3s ease';
  setTimeout(() => el.style.animation = '', 400);
}

// Shake keyframe
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake {
  0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)}
}`;
document.head.appendChild(shakeStyle);

// ── Delete ──
function deleteExpense(id) {
  expensesData = expensesData.filter(e => e.id !== id);
  saveMonthData();
  renderAll();
}

// ── Clear All ──
document.getElementById('clearBtn').addEventListener('click', () => {
  if (!confirm('Clear all expenses for this month?')) return;
  expensesData = [];
  saveMonthData();
  renderAll();
});

// ── Search ──
document.getElementById('searchInput').addEventListener('input', renderList);

// ── Theme Toggle ──
const root = document.documentElement;
let dark = localStorage.getItem('spendly_theme') === 'dark';
applyTheme();

document.getElementById('themeToggle').addEventListener('click', () => {
  dark = !dark;
  localStorage.setItem('spendly_theme', dark ? 'dark' : 'light');
  applyTheme();
  renderCharts();
});

function applyTheme() {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  document.getElementById('themeToggle').textContent = dark ? '☀' : '☽';
}

// ── Export PNG ──
document.getElementById('exportBtn').addEventListener('click', () => {
  html2canvas(document.querySelector('.main'), {
    backgroundColor: getComputedStyle(root).getPropertyValue('--bg').trim(),
    scale: 2,
  }).then(canvas => {
    const a = document.createElement('a');
    a.download = `spendly_${MONTHS[currentMonth]}_${currentYear}.png`;
    a.href = canvas.toDataURL();
    a.click();
  });
});

// ── Compute Totals ──
function computeTotals(expenses) {
  const totals = {};
  let grand = 0;
  for (const e of expenses) {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
    grand += e.amount;
  }
  return { totals, grand };
}

// ── Render All ──
function renderAll() {
  const { totals, grand } = computeTotals(expensesData);
  const budget = parseFloat(budgetData) || 0;

  renderStats(expensesData, totals, grand, budget);
  renderBudgetBar(grand, budget);
  renderCharts(totals, grand);
  renderInsights(totals, grand, budget);
  renderList();
}

// ── Stats ──
function renderStats(expenses, totals, grand, budget) {
  document.getElementById('totalSpent').textContent =
    'Rs. ' + Math.round(grand).toLocaleString();

  if (budget > 0) {
    const left = budget - grand;
    const el = document.getElementById('budgetLeft');
    el.textContent = 'Rs. ' + Math.round(Math.abs(left)).toLocaleString();
    el.style.color = left < 0 ? '#ff5c5c' : 'var(--text)';
    if (left < 0) el.textContent = '−' + el.textContent;
  } else {
    document.getElementById('budgetLeft').textContent = '—';
    document.getElementById('budgetLeft').style.color = 'var(--text)';
  }

  const sorted = Object.entries(totals).sort((a,b) => b[1]-a[1]);
  document.getElementById('biggestCat').textContent =
    sorted.length ? sorted[0][0] : '—';

  document.getElementById('expenseCount').textContent = expenses.length;
}

// ── Budget Bar ──
function renderBudgetBar(grand, budget) {
  const wrap = document.getElementById('budgetProgressWrap');
  if (!budget) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';

  const pct = Math.min((grand / budget) * 100, 100);
  const fill = document.getElementById('progressFill');
  fill.style.width = pct.toFixed(1) + '%';
  fill.classList.toggle('danger', pct >= 90);

  document.getElementById('progressPct').textContent = pct.toFixed(1) + '%';

  const left = budget - grand;
  const tip = document.getElementById('progressTip');
  if (left > 0) {
    tip.textContent = `Rs. ${Math.round(left).toLocaleString()} remaining of Rs. ${Math.round(budget).toLocaleString()} budget`;
  } else {
    tip.textContent = `Over budget by Rs. ${Math.round(Math.abs(left)).toLocaleString()}!`;
    tip.style.color = '#ff5c5c';
  }
}

// ── Charts ──
function getChartTextColor() {
  return dark ? '#9a9890' : '#6b6860';
}
function getGridColor() {
  return dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
}

function renderCharts(totals, grand) {
  if (!totals) {
    const computed = computeTotals(expensesData);
    totals = computed.totals;
    grand = computed.grand;
  }

  const labels = Object.keys(totals);
  const values = Object.values(totals);
  const colors = labels.map(l => CATEGORY_COLORS[l] || '#888');

  // Donut
  const dCtx = document.getElementById('donutChart').getContext('2d');
  if (donutChart) donutChart.destroy();

  donutChart = new Chart(dCtx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data: values, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }]
    },
    options: {
      cutout: '72%',
      plugins: { legend: { display: false }, tooltip: {
        callbacks: {
          label: ctx => ` Rs. ${Math.round(ctx.raw).toLocaleString()} (${((ctx.raw/grand)*100).toFixed(1)}%)`
        }
      }},
      animation: { animateRotate: true, duration: 700 },
    }
  });

  document.getElementById('donutTotal').textContent =
    'Rs. ' + (grand >= 1000 ? (grand/1000).toFixed(1)+'k' : Math.round(grand));

  // Legend
  const legend = document.getElementById('legend');
  legend.innerHTML = '';
  labels.forEach((l, i) => {
    const pct = grand > 0 ? ((values[i]/grand)*100).toFixed(1) : 0;
    legend.innerHTML += `
      <div class="legend-item">
        <div class="legend-dot" style="background:${colors[i]}"></div>
        <span>${CATEGORY_EMOJI[l] || ''} ${l}</span>
        <span class="legend-pct">${pct}%</span>
      </div>`;
  });

  // Bar
  const bCtx = document.getElementById('barChart').getContext('2d');
  if (barChart) barChart.destroy();

  barChart = new Chart(bCtx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors,
        borderRadius: 6,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false }, tooltip: {
        callbacks: { label: ctx => ` Rs. ${Math.round(ctx.raw).toLocaleString()}` }
      }},
      scales: {
        x: { ticks: { color: getChartTextColor(), font: { size: 11 } }, grid: { display: false } },
        y: {
          ticks: {
            color: getChartTextColor(),
            font: { size: 11 },
            callback: v => v >= 1000 ? (v/1000).toFixed(0)+'k' : v,
          },
          grid: { color: getGridColor() },
          border: { display: false },
        }
      },
      animation: { duration: 600 },
    }
  });
}

// ── Insights ──
function renderInsights(totals, grand, budget) {
  const box = document.getElementById('insightsBox');
  const list = document.getElementById('insightsList');
  list.innerHTML = '';

  if (grand === 0) { box.style.display = 'none'; return; }
  box.style.display = 'block';

  const insights = [];
  const sorted = Object.entries(totals).sort((a,b) => b[1]-a[1]);
  const top = sorted[0];

  if (top) {
    const pct = ((top[1]/grand)*100).toFixed(0);
    insights.push(`${CATEGORY_EMOJI[top[0]] || ''} <strong>${top[0]}</strong> is your biggest spend at ${pct}% (Rs. ${Math.round(top[1]).toLocaleString()}).`);
  }

  if (budget > 0) {
    const used = (grand/budget)*100;
    if (used > 90) {
      insights.push(`⚠️ You've used ${used.toFixed(0)}% of your budget. Spending has nearly hit the limit!`);
    } else if (used > 60) {
      const daysLeft = new Date(currentYear, currentMonth+1, 0).getDate() - new Date().getDate();
      const dailyBudget = Math.round((budget - grand) / Math.max(daysLeft, 1));
      insights.push(`📅 ${daysLeft} days left in the month. You can spend about Rs. ${dailyBudget.toLocaleString()} per day to stay on budget.`);
    } else {
      insights.push(`✅ Great job! You're well within your budget. Rs. ${Math.round(budget - grand).toLocaleString()} still available.`);
    }
  }

  if (totals['Food'] && (totals['Food']/grand) > 0.35) {
    const saving = Math.round(totals['Food'] * 0.2);
    insights.push(`🍜 Cutting Food spending by 20% could save you Rs. ${saving.toLocaleString()} — try meal prepping!`);
  }

  if (insights.length === 0) {
    insights.push('Keep tracking your expenses to get personalized insights!');
  }

  insights.forEach(i => {
    list.innerHTML += `<div class="insight-item">${i}</div>`;
  });
}

// ── Expense List ──
function renderList() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const filtered = expensesData.filter(e =>
    e.description.toLowerCase().includes(query) ||
    e.category.toLowerCase().includes(query)
  ).reverse();

  const list   = document.getElementById('expenseList');
  const empty  = document.getElementById('emptyState');

  if (filtered.length === 0) {
    list.innerHTML = '';
    list.appendChild(empty);
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = filtered.map(e => {
    const color = CATEGORY_COLORS[e.category] || '#888';
    const date  = new Date(e.date).toLocaleDateString('en-PK', { day:'numeric', month:'short' });
    return `
      <div class="expense-item">
        <div class="expense-cat-dot" style="background:${color}"></div>
        <span class="expense-emoji">${CATEGORY_EMOJI[e.category] || '📦'}</span>
        <div class="expense-info">
          <div class="expense-name">${e.description}</div>
          <div class="expense-meta">${e.category} · ${date}</div>
        </div>
        <div class="expense-amount">Rs. ${e.amount.toLocaleString()}</div>
        <button class="expense-delete" onclick="deleteExpense(${e.id})" title="Delete">✕</button>
      </div>`;
  }).join('');
}

console.log("✅ App loaded successfully");

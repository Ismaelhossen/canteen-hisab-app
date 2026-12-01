// ===== মেনু =====
const menu = {
    'সকাল': [
        { name: 'ভাত (১ প্লেট)', price: 15 },
        { name: 'খিচুড়ি', price: 20 },
        { name: 'ডিম ভাজি', price: 18 },
        { name: 'ভর্তা', price: 6 }
    ],
    'দুপুর': [
        { name: 'ভাত (১ প্লেট)', price: 15 },
        { name: 'ভাত (হাফ প্লেট)', price: 8 },
        { name: 'ডিম ভাজি', price: 18 },
        { name: 'ভাজি (সবজি)', price: 18 },
        { name: 'আলু ভর্তা', price: 6 },
        { name: 'মাছ ভর্তা', price: 10 },
        { name: 'বিরিয়ানি', price: 100 },
        { name: 'মাছ', price: 50 },
        { name: 'মুরগি', price: 50 },
        { name: 'গরুর মাংস', price: 60 },
        { name: 'রোস্ট', price: 90 },
        { name: 'ডিম আলুর ঘাটি', price: 25 },
        { name: 'বুটের ডাল', price: 18 }
    ],
    'রাত': [
        { name: 'ভাত (১ প্লেট)', price: 15 },
        { name: 'ভাত (হাফ প্লেট)', price: 8 },
        { name: 'মাছ', price: 50 },
        { name: 'মুসগি', price: 50 },
        { name: 'ডিম আলুর ঘাটি', price: 25 },
        { name: 'মাছ চরচরি', price: 30 },
        { name: 'বুটের ডাল', price: 18 }
    ]
};

let items = [];
let currentFilter = 'সব';
let theme = 'light';
let dailyBudget = parseInt(localStorage.getItem('dailyBudget')) || 0;
let monthlyGoal = parseInt(localStorage.getItem('monthlyGoal')) || 0;

// ===== টোস্ট =====
function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    const icon = document.getElementById('toastIcon');
    const txt = document.getElementById('toastMsg');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    icon.textContent = icons[type] || '✅';
    txt.textContent = msg;
    toast.className = 'toast ' + type;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===== থিম =====
function toggleTheme() {
    theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.querySelector('.theme-btn i');
    btn.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    localStorage.setItem('theme', theme);
}
if (localStorage.getItem('theme') === 'dark') {
    theme = 'dark';
    document.documentElement.setAttribute('data-theme', 'dark');
    document.querySelector('.theme-btn i').className = 'fas fa-sun';
}

// ===== ট্যাব =====
function switchTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-' + tab).classList.add('active');
    document.querySelector(`.tab-btn[onclick="switchTab('${tab}')"]`).classList.add('active');
    if (tab === 'list' || tab === 'stats' || tab === 'budget') render();
}

// ===== আইটেম লোড =====
function loadItemsByShift() {
    const shift = document.getElementById('itemShift').value;
    const container = document.getElementById('itemCheckboxes');
    container.innerHTML = '';
    menu[shift].forEach(item => {
        const div = document.createElement('div');
        div.className = 'item-card';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = item.name;
        cb.dataset.price = item.price;
        cb.onchange = function() {
            this.closest('.item-card').classList.toggle('checked', this.checked);
            updateSelectedCount();
        };

        const nameSpan = document.createElement('span');
        nameSpan.className = 'item-name';
        nameSpan.textContent = item.name;

        const priceSpan = document.createElement('span');
        priceSpan.className = 'item-price';
        priceSpan.textContent = item.price + 'ট';

        const qtyCtrl = document.createElement('div');
        qtyCtrl.className = 'qty-control';

        const minus = document.createElement('button');
        minus.className = 'qty-btn';
        minus.textContent = '−';
        minus.type = 'button';
        minus.onclick = function(e) {
            e.stopPropagation();
            changeQty(this, -1);
        };

        const qtyInput = document.createElement('input');
        qtyInput.type = 'number';
        qtyInput.className = 'qty-input';
        qtyInput.min = 1;
        qtyInput.max = 99;
        qtyInput.value = 1;
        qtyInput.onchange = updateSelectedCount;

        const plus = document.createElement('button');
        plus.className = 'qty-btn';
        plus.textContent = '+';
        plus.type = 'button';
        plus.onclick = function(e) {
            e.stopPropagation();
            changeQty(this, 1);
        };

        qtyCtrl.appendChild(minus);
        qtyCtrl.appendChild(qtyInput);
        qtyCtrl.appendChild(plus);

        div.appendChild(cb);
        div.appendChild(nameSpan);
        div.appendChild(priceSpan);
        div.appendChild(qtyCtrl);

        div.onclick = function(e) {
            if (e.target.tagName !== 'INPUT' && !e.target.closest('.qty-control')) {
                const cb2 = this.querySelector('input[type="checkbox"]');
                cb2.checked = !cb2.checked;
                this.classList.toggle('checked', cb2.checked);
                updateSelectedCount();
            }
        };

        container.appendChild(div);
    });
    updateSelectedCount();
}

function changeQty(btn, delta) {
    const row = btn.closest('.item-card');
    const qtyInput = row.querySelector('.qty-input');
    let val = parseInt(qtyInput.value) || 1;
    val = Math.max(1, val + delta);
    qtyInput.value = val;
    updateSelectedCount();
}

function updateSelectedCount() {
    const count = document.querySelectorAll('#itemCheckboxes input[type="checkbox"]:checked').length;
    document.getElementById('selectedCount').textContent = '✅ সিলেক্ট: ' + count;
}

// ===== সিলেক্টেড যোগ =====
function addSelectedItems() {
    const date = document.getElementById('itemDate').value;
    const shift = document.getElementById('itemShift').value;
    if (!date) { showToast('তারিখ সিলেক্ট করুন', 'error'); return; }

    const cards = document.querySelectorAll('#itemCheckboxes .item-card');
    let totalItems = 0;
    let totalPrice = 0;
    let names = [];
    let quantities = [];

    cards.forEach(card => {
        const cb = card.querySelector('input[type="checkbox"]');
        const qtyInput = card.querySelector('.qty-input');
        if (cb.checked) {
            const qty = parseInt(qtyInput.value) || 1;
            const price = parseFloat(cb.dataset.price) * qty;
            names.push(cb.value);
            quantities.push(qty);
            totalPrice += price;
            totalItems++;
        }
    });

    if (totalItems === 0) { showToast('কমপক্ষে একটি আইটেম সিলেক্ট করুন', 'error'); return; }

    items.push({
        name: names.join(', '),
        price: totalPrice,
        date: date,
        shift: shift,
        qty: quantities,
        totalQty: quantities.reduce((a, b) => a + b, 0)
    });

    render();

    cards.forEach(card => {
        const cb = card.querySelector('input[type="checkbox"]');
        const qtyInput = card.querySelector('.qty-input');
        cb.checked = false;
        card.classList.remove('checked');
        qtyInput.value = 1;
    });
    updateSelectedCount();
    showToast(totalItems + ' টি আইটেম যোগ হয়েছে! (মোট: ' + totalPrice + ' টাকা)', 'success');
}

// ===== রেন্ডার =====
function render() {
    const tbody = document.getElementById('itemList');
    tbody.innerHTML = '';

    const search = (document.getElementById('searchInput')?.value || '').toLowerCase();

    let filtered = items;
    if (currentFilter !== 'সব') filtered = filtered.filter(i => i.shift === currentFilter);
    if (search) filtered = filtered.filter(i => i.name.toLowerCase().includes(search));

    let filterTotal = 0;
    const reversed = [...filtered].reverse();

    reversed.forEach(item => {
        const realIdx = items.indexOf(item);
        filterTotal += item.price;
        const tr = document.createElement('tr');

        let qtyDisplay = '';
        if (item.qty && Array.isArray(item.qty)) {
            qtyDisplay = item.qty.map(q => q).join(', ');
        } else if (item.totalQty) {
            qtyDisplay = item.totalQty;
        } else if (item.qty) {
            qtyDisplay = item.qty;
        }

        tr.innerHTML = `
            <td>${item.date}</td>
            <td>${item.shift}</td>
            <td>${item.name}</td>
            <td>${qtyDisplay}</td>
            <td>${item.price} টাকা</td>
            <td style="text-align:center;">
                <div class="entry-actions">
                    <button class="edit-btn" onclick="editItem(${realIdx})"><i class="fas fa-edit"></i></button>
                    <button class="del-btn" onclick="deleteItem(${realIdx})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    const grand = items.reduce((s, i) => s + i.price, 0);
    document.getElementById('totalAmount').textContent = 'মোট: ' + grand + ' টাকা';
    document.getElementById('filterTotal').textContent = 'ফিল্টার: ' + filterTotal + ' টাকা';

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();

    document.getElementById('statToday').textContent = items.filter(i => i.date === today).reduce((s, i) => s + i.price, 0);
    document.getElementById('statMonth').textContent = items.filter(i => i.date.startsWith(y + '-' + m)).reduce((s, i) => s + i
        .price, 0);
    document.getElementById('statTotal').textContent = grand;
    document.getElementById('statEntries').textContent = items.length;

    const shifts = ['সকাল', 'দুপুর', 'রাত'];
    const shiftStatsDiv = document.getElementById('shiftStats');
    shiftStatsDiv.innerHTML = '';
    shifts.forEach(s => {
        const total = items.filter(i => i.shift === s).reduce((sum, i) => sum + i.price, 0);
        const count = items.filter(i => i.shift === s).length;
        const div = document.createElement('div');
        div.style.cssText =
            `background:var(--bg);padding:12px 20px;border-radius:14px;flex:1;min-width:100px;text-align:center;border:1px solid var(--border);`;
        div.innerHTML = `
            <div style="font-size:24px;font-weight:700;color:var(--primary);">${total} টাকা</div>
            <div style="font-size:13px;color:var(--text-light);">${s} (${count} টি)</div>
        `;
        shiftStatsDiv.appendChild(div);
    });

    // ===== মাস অনুযায়ী খরচ =====
    const monthData = {};
    items.forEach(item => {
        const monthKey = item.date.substring(0, 7); // "2026-08"
        monthData[monthKey] = (monthData[monthKey] || 0) + item.price;
    });

    const monthNames = {
        '01': 'জানু', '02': 'ফেব্রু', '03': 'মার্চ', '04': 'এপ্রিল',
        '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
        '09': 'সেপ্ট', '10': 'অক্টো', '11': 'নভে', '12': 'ডিসে'
    };

    const monthContainer = document.getElementById('monthlyBreakdown');
    monthContainer.innerHTML = '';
    const sortedMonths = Object.keys(monthData).sort();
    if (sortedMonths.length === 0) {
        monthContainer.innerHTML =
            '<div style="padding:10px;color:var(--text-light);text-align:center;width:100%;">কোনো খরচের ডেটা নেই</div>';
    } else {
        sortedMonths.forEach(monthKey => {
            const [year, month] = monthKey.split('-');
            const monthName = monthNames[month] || month;
            const total = monthData[monthKey];
            const div = document.createElement('div');
            div.className = 'month-item';
            div.innerHTML = `
                <div class="month-name">${monthName} ${year}</div>
                <div class="month-amount">${total} টাকা</div>
            `;
            monthContainer.appendChild(div);
        });
    }

    // ===== বাজেট =====
    updateBudget();

    localStorage.setItem('canteenItems', JSON.stringify(items));
}

// ===== বাজেট =====
function updateBudget() {
    const today = new Date().toISOString().split('T')[0];
    const todayTotal = items.filter(i => i.date === today).reduce((s, i) => s + i.price, 0);

    if (dailyBudget > 0) {
        document.getElementById('budgetDisplay').textContent = '🎯 দৈনিক বাজেট: ' + dailyBudget + ' টাকা | আজ খরচ: ' +
            todayTotal + ' টাকা';
        const pct = Math.min(100, (todayTotal / dailyBudget) * 100);
        const fill = document.getElementById('budgetProgressFill');
        fill.style.width = pct + '%';
        fill.className = 'fill' + (pct > 90 ? ' danger' : pct > 70 ? ' warning' : '');
        document.getElementById('budgetStatus').textContent = pct > 90 ? '⚠️ সীমা অতিক্রমের কাছাকাছি!' : pct > 70 ?
            '⚡ সতর্ক থাকুন!' : '✅ আপনি ভালো আছেন!';
    } else {
        document.getElementById('budgetDisplay').textContent = '📌 বাজেট সেট করা নেই';
        document.getElementById('budgetProgressFill').style.width = '0%';
        document.getElementById('budgetStatus').textContent = '';
    }

    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    const monthTotal = items.filter(i => i.date.startsWith(y + '-' + m)).reduce((s, i) => s + i.price, 0);

    if (monthlyGoal > 0) {
        document.getElementById('monthlyGoalDisplay').textContent = '🏁 মাসিক গোল: ' + monthlyGoal + ' টাকা | এ পর্যন্ত: ' +
            monthTotal + ' টাকা';
        const pct = Math.min(100, (monthTotal / monthlyGoal) * 100);
        const fill = document.getElementById('monthlyGoalFill');
        fill.style.width = pct + '%';
        fill.className = 'fill' + (pct > 90 ? ' danger' : pct > 70 ? ' warning' : '');
        document.getElementById('monthlyGoalStatus').textContent = pct > 90 ? '⚠️ গোল প্রায় পূর্ণ!' : pct > 70 ?
            '⚡ গোলের কাছাকাছি!' : '✅ চলতে থাকুন!';
    } else {
        document.getElementById('monthlyGoalDisplay').textContent = '📌 গোল সেট করা নেই';
        document.getElementById('monthlyGoalFill').style.width = '0%';
        document.getElementById('monthlyGoalStatus').textContent = '';
    }
}

function setDailyBudget() {
    const val = parseInt(document.getElementById('dailyBudgetInput').value);
    if (isNaN(val) || val <= 0) { showToast('সঠিক টাকার অঙ্ক লিখুন', 'error'); return; }
    dailyBudget = val;
    localStorage.setItem('dailyBudget', dailyBudget);
    render();
    showToast('✅ দৈনিক বাজেট ' + dailyBudget + ' টাকা সেট করা হয়েছে!', 'success');
}

function clearBudget() {
    dailyBudget = 0;
    localStorage.removeItem('dailyBudget');
    document.getElementById('dailyBudgetInput').value = '';
    render();
    showToast('বাজেট রিসেট করা হয়েছে', 'info');
}

function setMonthlyGoal() {
    const val = parseInt(document.getElementById('monthlyGoalInput').value);
    if (isNaN(val) || val <= 0) { showToast('সঠিক টাকার অঙ্ক লিখুন', 'error'); return; }
    monthlyGoal = val;
    localStorage.setItem('monthlyGoal', monthlyGoal);
    render();
    showToast('✅ মাসিক গোল ' + monthlyGoal + ' টাকা সেট করা হয়েছে!', 'success');
}

function clearMonthlyGoal() {
    monthlyGoal = 0;
    localStorage.removeItem('monthlyGoal');
    document.getElementById('monthlyGoalInput').value = '';
    render();
    showToast('গোল রিসেট করা হয়েছে', 'info');
}

// ===== ফিল্টার =====
function filterTable(shift) {
    currentFilter = shift;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.filter-btn[data-shift="${shift}"]`).classList.add('active');
    render();
}

// ===== ডিলিট / এডিট =====
function deleteItem(idx) {
    if (confirm('এই এন্ট্রি মুছবেন?')) {
        items.splice(idx, 1);
        render();
        showToast('এন্ট্রি মুছে ফেলা হয়েছে', 'info');
    }
}

function editItem(idx) {
    const item = items[idx];
    const n = prompt('নতুন নাম:', item.name);
    if (n === null) return;
    const p = prompt('নতুন দাম:', item.price);
    if (p === null) return;
    const d = prompt('তারিখ (YYYY-MM-DD):', item.date);
    if (d === null) return;
    const s = prompt('বেলা (সকাল/দুপুর/রাত):', item.shift);
    if (s === null) return;
    if (n.trim() && !isNaN(p) && parseFloat(p) > 0 && d && ['সকাল', 'দুপুর', 'রাত'].includes(s.trim())) {
        items[idx] = { name: n.trim(), price: parseFloat(p), date: d, shift: s.trim(), qty: item.qty,
            totalQty: item.totalQty };
        render();
        showToast('এন্ট্রি আপডেট করা হয়েছে', 'success');
    } else showToast('ভুল ইনপুট!', 'error');
}

// ===== ক্লিয়ার =====
function clearAll() {
    if (confirm('সব ডেটা মুছবেন? এই কাজ ফেরানো যাবে না।')) {
        items = [];
        render();
        showToast('সব ডেটা মুছে ফেলা হয়েছে', 'info');
    }
}

// ===== ব্যাকআপ =====
function backupData() {
    if (!items.length) { showToast('কোনো ডেটা নেই!', 'error'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }));
    a.download = 'canteen_backup_' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    showToast('✅ ব্যাকআপ ডাউনলোড হয়েছে!', 'success');
}

function restoreData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
        try {
            const data = JSON.parse(ev.target.result);
            if (!Array.isArray(data)) throw new Error();
            if (confirm('পুরনো ডেটা মুছে নতুন ডেটা লোড করবেন?')) {
                items = data;
                render();
                showToast('✅ ' + items.length + ' টি ডেটা রিস্টোর হয়েছে!', 'success');
            }
        } catch (err) { showToast('❌ ভুল ফাইল! সঠিক JSON ব্যাকআপ ফাইল দিন।', 'error'); }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// ===== CSV এক্সপোর্ট =====
function exportCSV() {
    if (!items.length) { showToast('কোনো ডেটা নেই!', 'error'); return; }
    let csv = 'তারিখ,বেলা,আইটেম,পরিমাণ,দাম\n';
    items.forEach(item => {
        let qty = '';
        if (item.qty && Array.isArray(item.qty)) qty = item.qty.join(', ');
        else if (item.totalQty) qty = item.totalQty;
        else if (item.qty) qty = item.qty;
        csv += `${item.date},${item.shift},"${item.name}",${qty},${item.price}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'canteen_data_' + new Date().toISOString().split('T')[0] + '.csv';
    a.click();
    showToast('✅ CSV ফাইল ডাউনলোড হয়েছে!', 'success');
}

// ===== লোড =====
window.onload = function() {
    document.getElementById('itemDate').value = new Date().toISOString().split('T')[0];
    loadItemsByShift();
    const saved = localStorage.getItem('canteenItems');
    if (saved) items = JSON.parse(saved);
    if (localStorage.getItem('dailyBudget')) dailyBudget = parseInt(localStorage.getItem('dailyBudget'));
    if (localStorage.getItem('monthlyGoal')) monthlyGoal = parseInt(localStorage.getItem('monthlyGoal'));
    render();
};
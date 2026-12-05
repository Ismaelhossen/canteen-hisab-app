// ===== মেনু =====
const defaultMenu = {
    'সকাল': [
        { name: 'খিচুড়ি (১ প্লেট)', price: 20 },
        { name: 'খিচুড়ি (হাফ প্লেট)', price: 10 },
        { name: 'ভাত (১ প্লেট)', price: 15 },
        { name: 'ভাত (হাফ প্লেট)', price: 8 },
        { name: 'আলুর ভর্তা', price: 6 },
        { name: 'ডিম ভাজি', price: 18 }
    ],
    'দুপুর': [
        { name: 'খিচুড়ি (১ প্লেট)', price: 20 },
        { name: 'খিচুড়ি (হাফ প্লেট)', price: 10 },
        { name: 'ভাত (১ প্লেট)', price: 15 },
        { name: 'ভাত (হাফ প্লেট)', price: 8 },
        { name: 'আলুর ভর্তা', price: 6 },       
        { name: 'মাছ ভর্তা', price: 10 },
        { name: 'ডাল ভর্তা', price: 10 },
        { name: 'ডিম ভাজি', price: 18 },
        { name: 'সবজি', price: 18 },
        { name: 'বুটের ডাল', price: 18 },
        { name: 'মুরগি', price: 50 },
        { name: 'গরুর মাংস', price: 60 },
        { name: 'মাছ', price: 50 },
        { name: 'মাছের মাথা', price: 60 },
        { name: 'ডিম আলুর ঘাটি', price: 25 },
        { name: 'পাবদা মাছ চরচরি', price: 30 },
        { name: 'সাদা পোলাও (১ প্লেট)', price: 40 },
        { name: 'বিরিয়ানি', price: 100 },
        { name: 'রোস্ট', price: 90 },

    ],
    'রাত': [
        { name: 'ভাত (১ প্লেট)', price: 15 },
        { name: 'ভাত (হাফ প্লেট)', price: 8 },
        { name: 'ডাল ভর্তা', price: 10 },
        { name: 'মাছ ভর্তা', price: 10 },
        { name: 'সবজি', price: 18 },
        { name: 'ডিম ভাজি', price: 18 },
        { name: 'বুটের ডাল', price: 18 },
        { name: 'ডিম আলুর ঘাটি', price: 25 },
        { name: 'পাবদা মাছ চরচরি', price: 30 },
        { name: 'মুরগির গলা পাকা', price: 30 },
        { name: 'মুরগি', price: 50 }
    ]
};


let menu = JSON.parse(localStorage.getItem('canteenMenu')) || JSON.parse(JSON.stringify(defaultMenu));
let items = [];
let customItems = JSON.parse(localStorage.getItem('canteenCustom')) || [];
let currentFilter = 'সব';
let dailyBudget = parseInt(localStorage.getItem('dailyBudget')) || 0;
let monthlyGoal = parseInt(localStorage.getItem('monthlyGoal')) || 0;
let editIdx = -1;

const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const tk = n => bn(n) + ' টাকা';

function highlightNumbers(name) {
    return name.replace(/(\d+)/g, '<span class="num">$1</span>');
}

// ===== থিম কন্ট্রোল (এখানেই আসল ফিক্স) =====
function toggleThemeMenu(e) {
    if(e) e.stopPropagation();
    document.getElementById('themeMenu').classList.toggle('show');
}

// বাইরে ক্লিক করলে মেনু বন্ধ হবে
document.addEventListener('click', function(e) {
    const menu = document.getElementById('themeMenu');
    if (menu && menu.classList.contains('show') && !e.target.closest('.theme-selector')) {
        menu.classList.remove('show');
    }
});

function setTheme(themeName, e) {
    if(e) e.stopPropagation();
    
    // HTML ট্যাগে data-theme সেট করা
    if (themeName === 'light') {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.setAttribute('data-theme', themeName);
    }
    
    // লোকাল স্টোরেজে সেভ করা
    localStorage.setItem('appTheme', themeName);
    
    // মেনু বন্ধ করা
    document.getElementById('themeMenu').classList.remove('show');
    showToast('থিম পরিবর্তন করা হয়েছে', 'success');
}

// পেজ লোড হওয়ার সময় সেভ করা থিম অ্যাপ্লাই করা
const savedTheme = localStorage.getItem('appTheme');
if (savedTheme && savedTheme !== 'light') {
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// ===== সাধারণ ফাংশন =====
function toggleAccordion(id) {
    const el = document.getElementById(id);
    el.classList.toggle('open');
}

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

function switchTab(tab, btn) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-' + tab).classList.add('active');
    if(btn) btn.classList.add('active');
    if (tab === 'list' || tab === 'stats' || tab === 'budget') render();
}

function loadItemsByShift() {
    const shift = document.getElementById('itemShift').value;
    const container = document.getElementById('itemCheckboxes');
    container.innerHTML = '';

    const list = [...menu[shift], ...customItems];
    list.forEach(item => {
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
        nameSpan.innerHTML = highlightNumbers(item.name);

        const priceSpan = document.createElement('span');
        priceSpan.className = 'item-price';
        priceSpan.textContent = bn(item.price) + 'ট';

        const qtyCtrl = document.createElement('div');
        qtyCtrl.className = 'qty-control';

        const minus = document.createElement('button');
        minus.className = 'qty-btn';
        minus.textContent = '−';
        minus.type = 'button';
        minus.onclick = function(e) { e.stopPropagation(); changeQty(this, -1); };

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
        plus.onclick = function(e) { e.stopPropagation(); changeQty(this, 1); };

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
    renderMenuManage();
}

function renderMenuManage() {
    const box = document.getElementById('menuManageList');
    const shift = document.getElementById('itemShift').value;
    box.innerHTML = '';

    menu[shift].forEach(item => {
        const chip = document.createElement('div');
        chip.className = 'menu-manage-chip';
        chip.innerHTML = `
            <span>${item.name}</span>
            <span class="chip-price">${bn(item.price)}৳</span>
            <button class="chip-del" title="ডিলিট"><i class="fas fa-times"></i></button>
        `;
        chip.querySelector('.chip-del').onclick = function() {
            if (!confirm('"' + item.name + '" মেনু থেকে মুছে ফেলবেন?')) return;
            menu[shift] = menu[shift].filter(i => i.name !== item.name);
            localStorage.setItem('canteenMenu', JSON.stringify(menu));
            loadItemsByShift();
            showToast('"' + item.name + '" মেনু থেকে মুছে ফেলা হয়েছে', 'info');
        };
        box.appendChild(chip);
    });

    customItems.forEach((item, idx) => {
        const chip = document.createElement('div');
        chip.className = 'menu-manage-chip custom';
        chip.innerHTML = `
            <span>${item.name}</span>
            <span class="chip-price">${bn(item.price)}৳</span>
            <button class="chip-del" title="ডিলিট"><i class="fas fa-times"></i></button>
        `;
        chip.querySelector('.chip-del').onclick = function() {
            if (!confirm('"' + item.name + '" কাস্টম আইটেমটা মুছে ফেলবেন?')) return;
            customItems.splice(idx, 1);
            localStorage.setItem('canteenCustom', JSON.stringify(customItems));
            loadItemsByShift();
            showToast('"' + item.name + '" মুছে ফেলা হয়েছে', 'info');
        };
        box.appendChild(chip);
    });

    if (!box.children.length) {
        box.innerHTML = '<div style="font-size:12.5px;color:var(--text-light);padding:4px;">এই বেলায় কোনো আইটেম নেই</div>';
    }
}

function addCustomItem() {
    const nameInput = document.getElementById('customName');
    const priceInput = document.getElementById('customPrice');
    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);

    if (!name) { showToast('আইটেমের নাম লিখুন', 'error'); return; }
    if (isNaN(price) || price <= 0) { showToast('সঠিক দাম লিখুন', 'error'); return; }

    const existing = customItems.find(c => c.name === name);
    if (existing) {
        existing.price = price;
    } else {
        customItems.push({ name, price });
    }
    localStorage.setItem('canteenCustom', JSON.stringify(customItems));

    nameInput.value = '';
    priceInput.value = '';
    loadItemsByShift();

    const cards = document.querySelectorAll('#itemCheckboxes .item-card');
    cards.forEach(card => {
        const cb = card.querySelector('input[type="checkbox"]');
        if (cb.value === name) {
            cb.checked = true;
            card.classList.add('checked');
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
    updateSelectedCount();
    showToast('✅ "' + name + '" আইটেম যোগ হয়েছে!', 'success');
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
    document.getElementById('selectedCount').textContent = '✅ সিলেক্ট: ' + bn(count);
}

function addSelectedItems() {
    const date = document.getElementById('itemDate').value;
    const shift = document.getElementById('itemShift').value;
    if (!date) { showToast('তারিখ সিলেক্ট করুন', 'error'); return; }

    const cards = document.querySelectorAll('#itemCheckboxes .item-card');
    let totalItems = 0, totalPrice = 0;
    let names = [], quantities = [];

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
    showToast(bn(totalItems) + ' টি আইটেম যোগ হয়েছে! (মোট: ' + tk(totalPrice) + ')', 'success');
}

function formatDate(iso) {
    if (!iso) return '';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return bn(parts[2]) + '/' + bn(parts[1]) + '/' + bn(parts[0]);
}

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
        if (item.qty && Array.isArray(item.qty)) qtyDisplay = item.qty.map(q => bn(q)).join(', ');
        else if (item.totalQty) qtyDisplay = bn(item.totalQty);
        else if (item.qty) qtyDisplay = bn(item.qty);

        tr.innerHTML = `
            <td>${formatDate(item.date)}</td>
            <td>${item.shift}</td>
            <td>${item.name}</td>
            <td>${qtyDisplay}</td>
            <td>${tk(item.price)}</td>
            <td style="text-align:center;">
                <div class="entry-actions">
                    <button class="edit-btn" onclick="openEdit(${realIdx})"><i class="fas fa-edit"></i></button>
                    <button class="del-btn" onclick="deleteItem(${realIdx})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    const grand = items.reduce((s, i) => s + i.price, 0);
    document.getElementById('totalAmount').textContent = 'মোট: ' + tk(grand);
    document.getElementById('filterTotal').textContent = 'ফিল্টার: ' + tk(filterTotal);

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();

    document.getElementById('statToday').textContent = bn(items.filter(i => i.date === today).reduce((s, i) => s + i.price, 0));
    document.getElementById('statMonth').textContent = bn(items.filter(i => i.date.startsWith(y + '-' + m)).reduce((s, i) => s + i.price, 0));
    document.getElementById('statTotal').textContent = bn(grand);
    document.getElementById('statEntries').textContent = bn(items.length);

    const shifts = ['সকাল', 'দুপুর', 'রাত'];
    const shiftStatsDiv = document.getElementById('shiftStats');
    shiftStatsDiv.innerHTML = '';
    shifts.forEach(s => {
        const total = items.filter(i => i.shift === s).reduce((sum, i) => sum + i.price, 0);
        const count = items.filter(i => i.shift === s).length;
        const div = document.createElement('div');
        div.style.cssText = `background:var(--bg);padding:12px 20px;border-radius:14px;flex:1;min-width:100px;text-align:center;border:1px solid var(--border);color:var(--text);`;
        div.innerHTML = `
            <div style="font-size:24px;font-weight:700;color:var(--primary);">${bn(total)} টাকা</div>
            <div style="font-size:13px;color:var(--text-light);">${s} (${bn(count)} টি)</div>
        `;
        shiftStatsDiv.appendChild(div);
    });

    const monthData = {};
    items.forEach(item => {
        const monthKey = item.date.substring(0, 7);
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
        monthContainer.innerHTML = '<div style="padding:10px;color:var(--text-light);text-align:center;width:100%;">কোনো খরচের ডেটা নেই</div>';
    } else {
        sortedMonths.forEach(monthKey => {
            const [year, month] = monthKey.split('-');
            const monthName = monthNames[month] || month;
            const total = monthData[monthKey];
            const div = document.createElement('div');
            div.className = 'month-item';
            div.innerHTML = `
                <div class="month-name">${monthName} ${bn(year)}</div>
                <div class="month-amount">${bn(total)} টাকা</div>
            `;
            monthContainer.appendChild(div);
        });
    }

    updateBudget();
    localStorage.setItem('canteenItems', JSON.stringify(items));
}

function updateBudget() {
    const today = new Date().toISOString().split('T')[0];
    const todayTotal = items.filter(i => i.date === today).reduce((s, i) => s + i.price, 0);

    if (dailyBudget > 0) {
        document.getElementById('budgetDisplay').textContent = '🎯 দৈনিক বাজেট: ' + tk(dailyBudget) + ' | আজ খরচ: ' + tk(todayTotal);
        const pct = Math.min(100, (todayTotal / dailyBudget) * 100);
        const fill = document.getElementById('budgetProgressFill');
        fill.style.width = pct + '%';
        fill.className = 'fill' + (pct > 90 ? ' danger' : pct > 70 ? ' warning' : '');
        document.getElementById('budgetStatus').textContent = pct > 90 ? '⚠️ সীমা অতিক্রমের কাছাকাছি!' : pct > 70 ? '⚡ সতর্ক থাকুন!' : '✅ আপনি ভালো আছেন!';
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
        document.getElementById('monthlyGoalDisplay').textContent = '🏁 মাসিক গোল: ' + tk(monthlyGoal) + ' | এ পর্যন্ত: ' + tk(monthTotal);
        const pct = Math.min(100, (monthTotal / monthlyGoal) * 100);
        const fill = document.getElementById('monthlyGoalFill');
        fill.style.width = pct + '%';
        fill.className = 'fill' + (pct > 90 ? ' danger' : pct > 70 ? ' warning' : '');
        document.getElementById('monthlyGoalStatus').textContent = pct > 90 ? '⚠️ গোল প্রায় পূর্ণ!' : pct > 70 ? '⚡ গোলের কাছাকাছি!' : '✅ চলতে থাকুন!';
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
    showToast('✅ দৈনিক বাজেট ' + tk(dailyBudget) + ' সেট হয়েছে!', 'success');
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
    showToast('✅ মাসিক গোল ' + tk(monthlyGoal) + ' সেট হয়েছে!', 'success');
}
function clearMonthlyGoal() {
    monthlyGoal = 0;
    localStorage.removeItem('monthlyGoal');
    document.getElementById('monthlyGoalInput').value = '';
    render();
    showToast('গোল রিসেট করা হয়েছে', 'info');
}

function filterTable(shift, btn) {
    currentFilter = shift;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    render();
}

function deleteItem(idx) {
    if (confirm('এই এন্ট্রি মুছবেন?')) {
        items.splice(idx, 1);
        render();
        showToast('এন্ট্রি মুছে ফেলা হয়েছে', 'info');
    }
}

function openEdit(idx) {
    editIdx = idx;
    const item = items[idx];
    document.getElementById('editName').value = item.name;
    document.getElementById('editPrice').value = item.price;
    document.getElementById('editDate').value = item.date;
    document.getElementById('editShift').value = item.shift;
    document.getElementById('editModal').classList.add('show');
}
function closeEdit() { editIdx = -1; document.getElementById('editModal').classList.remove('show'); }
function saveEdit() {
    if (editIdx < 0) return;
    const name = document.getElementById('editName').value.trim();
    const price = parseFloat(document.getElementById('editPrice').value);
    const date = document.getElementById('editDate').value;
    const shift = document.getElementById('editShift').value;
    if (!name || isNaN(price) || price <= 0 || !date) { showToast('সব ঘর সঠিকভাবে পূরণ করুন', 'error'); return; }
    items[editIdx] = { ...items[editIdx], name, price, date, shift };
    render(); closeEdit(); showToast('এন্ট্রি আপডেট হয়েছে', 'success');
}
document.getElementById('editModal').addEventListener('click', function(e) { if (e.target === this) closeEdit(); });

function clearAll() {
    if (confirm('সব খরচের ডেটা মুছবেন? এই কাজ ফেরানো যাবে না।')) {
        items = []; render(); showToast('সব ডেটা মুছে ফেলা হয়েছে', 'info');
    }
}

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
                showToast('✅ ' + bn(items.length) + ' টি ডেটা রিস্টোর হয়েছে!', 'success');
            }
        } catch (err) { showToast('❌ ভুল ফাইল! সঠিক JSON ব্যাকআপ ফাইল দিন।', 'error'); }
    };
    reader.readAsText(file);
    e.target.value = '';
}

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
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'canteen_data_' + new Date().toISOString().split('T')[0] + '.csv';
    a.click();
    showToast('✅ CSV ফাইল ডাউনলোড হয়েছে!', 'success');
}

window.onload = function() {
    document.getElementById('itemDate').value = new Date().toISOString().split('T')[0];
    loadItemsByShift();
    const saved = localStorage.getItem('canteenItems');
    if (saved) items = JSON.parse(saved);
    if (localStorage.getItem('dailyBudget')) dailyBudget = parseInt(localStorage.getItem('dailyBudget'));
    if (localStorage.getItem('monthlyGoal')) monthlyGoal = parseInt(localStorage.getItem('monthlyGoal'));
    render();
};

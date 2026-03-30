// --- DATA EXTENSIONS & UTILS ---
const STATE = {
    user: JSON.parse(localStorage.getItem('nt_user')) || null,
    water: JSON.parse(localStorage.getItem('nt_water')) || 0,
    activities: JSON.parse(localStorage.getItem('nt_activities')) || [],
    meals: JSON.parse(localStorage.getItem('nt_meals')) || { breakfast: [], lunch: [], dinner: [], snacks: [] },
    weights: JSON.parse(localStorage.getItem('nt_weights')) || []
};
const todayStr = new Date().toDateString();

const saveState = () => {
    localStorage.setItem('nt_water', JSON.stringify(STATE.water));
    localStorage.setItem('nt_activities', JSON.stringify(STATE.activities));
    localStorage.setItem('nt_meals', JSON.stringify(STATE.meals));
    localStorage.setItem('nt_weights', JSON.stringify(STATE.weights));
};

// Authentication
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = {
            name: document.getElementById('name').value,
            age: parseInt(document.getElementById('age').value),
            height: parseInt(document.getElementById('height').value),
            weight: parseInt(document.getElementById('weight').value),
            gender: document.getElementById('gender').value
        };
        localStorage.setItem('nt_user', JSON.stringify(user));
        localStorage.setItem('nt_weights', JSON.stringify([{ date: todayStr, weight: user.weight }]));
        window.location.href = 'index.html';
    });
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'login.html';
    });
}
if (!STATE.user && !window.location.pathname.includes('login.html')) {
    window.location.href = 'login.html';
}

const calcBMI = (w,h) => (w / ((h/100)*(h/100))).toFixed(1);
const calcBMR = (u, w) => { let bmr = (10*w) + (6.25*u.height) - (5*u.age); return Math.round(u.gender==='male' ? bmr+5 : bmr-161); };

// Dashboard
if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
    const loadDashboard = () => {
        const currW = STATE.weights[STATE.weights.length-1]?.weight || STATE.user.weight;
        const bmr = calcBMR(STATE.user, currW);
        document.getElementById('welcomeTitle').innerText = `Welcome, ${STATE.user.name}`;
        document.getElementById('bmiValue').innerText = calcBMI(currW, STATE.user.height);
        document.getElementById('bmrValue').innerText = bmr;
        document.getElementById('calGoalValue').innerText = Math.round(bmr * 1.2);
        
        document.getElementById('waterCount').innerText = `${STATE.water} / 8`;
        const ws = document.getElementById('waterStatus');
        ws.innerText = STATE.water === 0 ? "low" : (STATE.water >= 8 ? "completed" : "good");
        ws.className = `status-msg text-center mt-2 ${STATE.water === 0 ? "low" : "good"}`;

        const burned = STATE.activities.reduce((s,a)=>s+a.burned, 0);
        document.getElementById('burnedCaloriesTotal').innerText = burned;
        let c = 0; Object.values(STATE.meals).forEach(a=>a.forEach(f=>c+=f.calories));
        document.getElementById('consumedCalories').innerText = Math.round(c);
    };

    document.getElementById('waterPlus')?.addEventListener('click', () => { if (STATE.water < 8) { STATE.water++; saveState(); loadDashboard(); }});
    document.getElementById('waterMinus')?.addEventListener('click', () => { if (STATE.water > 0) { STATE.water--; saveState(); loadDashboard(); }});

    document.getElementById('logActivityBtn')?.addEventListener('click', () => {
        const n = document.getElementById('activityName').value.trim();
        const d = parseInt(document.getElementById('activityDuration').value);
        if(!n || isNaN(d) || d<=0) return;
        STATE.activities.push({name:n, duration:d, burned: d*5});
        saveState(); loadDashboard();
        document.getElementById('activityName').value = document.getElementById('activityDuration').value = '';
    });
    loadDashboard();
}

// Meals Page
if (window.location.pathname.includes('meals.html')) {
    let currentTab = 'breakfast';
    let currentUploadFood = null;
    let activeFoodObj = null;

    const renderMeals = () => {
        const list = document.getElementById('currentMealList'); list.innerHTML = '';
        (STATE.meals[currentTab]||[]).forEach(i => {
            const li = document.createElement('li');
            li.innerHTML = `<div>${i.name} (${i.weight}g)</div><div>${Math.round(i.calories)} kcal</div>`;
            list.appendChild(li);
        });
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === currentTab));
        const up = currentTab.charAt(0).toUpperCase() + currentTab.slice(1);
        document.getElementById('currentMealName').innerText = up;
        document.getElementById('logMealName').innerText = up;
        document.getElementById('saveMealText').innerText = up;
    };
    
    document.querySelectorAll('.tab-btn').forEach(t=>t.addEventListener('click', ()=>{ currentTab = t.dataset.tab; resetSelection(); renderMeals(); }));
    
    const resetSelection = () => {
        document.getElementById('imageUploadArea').classList.add('hidden');
        document.getElementById('foodSelectionArea').classList.add('hidden');
        document.getElementById('manualEntryArea').classList.add('hidden');
        document.getElementById('searchResults').classList.add('hidden');
        document.getElementById('foodSearch').value = '';
        document.getElementById('imagePreview').classList.add('hidden');
        document.getElementById('aiDetectBtn').classList.add('hidden');
        document.getElementById('realImageInput').value = '';
        activeFoodObj = null;
    };

    // Text Search
    document.getElementById('foodSearch').addEventListener('input', (e) => {
        const val = e.target.value.toLowerCase().trim();
        const res = document.getElementById('searchResults'); res.innerHTML='';
        if(val.length < 2) return res.classList.add('hidden');
        const m = foodDatabase.filter(f => f.name.toLowerCase().includes(val));
        if(m.length > 0) {
            res.classList.remove('hidden');
            m.forEach(f => {
                const li = document.createElement('li'); li.innerHTML = `<span>${f.name}</span><span class="text-muted">${f.calories}kcal</span>`;
                li.addEventListener('click', ()=> selectFood({ ...f })); res.appendChild(li);
            });
        } else res.classList.add('hidden');
    });

    // Real Image Upload Handling
    document.getElementById('cameraBtn').addEventListener('click', () => { resetSelection(); document.getElementById('imageUploadArea').classList.remove('hidden'); });
    document.getElementById('chooseImageBtn').addEventListener('click', () => { document.getElementById('realImageInput').click(); });
    
    document.getElementById('realImageInput').addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = document.getElementById('imagePreview');
                img.src = ev.target.result;
                img.classList.remove('hidden');
                document.getElementById('aiDetectBtn').classList.remove('hidden');
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    });

    // AI Simulation matching image to food DB
    document.getElementById('aiDetectBtn').addEventListener('click', () => {
        const pool = ["Idli", "Dosa", "Rice", "Banana", "Boiled Egg", "Chapati", "Biryani", "Milk", "Apple"];
        const rand = pool[Math.floor(Math.random() * pool.length)];
        const match = foodDatabase.find(f => f.name === rand);
        if (match) {
            document.getElementById('imageUploadArea').classList.add('hidden');
            selectFood({ ...match });
        }
    });

    const selectFood = (food) => {
        resetSelection(); activeFoodObj = food;
        document.getElementById('foodSelectionArea').classList.remove('hidden');
        document.getElementById('selectedFoodName').innerText = food.name;
        document.getElementById('selCal').innerText = food.calories;
        document.getElementById('selPro').innerText = food.protein;
        document.getElementById('selCarb').innerText = food.carbs;
        document.getElementById('selFat').innerText = food.fat;
        document.getElementById('foodWeight').value = '';
        document.getElementById('dynamicCalcPreview').innerText = "Enter weight to calculate.";
    };

    document.getElementById('foodWeight').addEventListener('input', (e) => {
        if(!activeFoodObj) return; const w = parseFloat(e.target.value);
        if(isNaN(w)||w<=0) return document.getElementById('dynamicCalcPreview').innerText="Enter valid weight.";
        const m = w/100;
        document.getElementById('dynamicCalcPreview').innerText = `Final: ${Math.round(activeFoodObj.calories*m)} kcal | P: ${(activeFoodObj.protein*m).toFixed(1)}g | C: ${(activeFoodObj.carbs*m).toFixed(1)}g | F: ${(activeFoodObj.fat*m).toFixed(1)}g`;
    });

    document.getElementById('saveMealEntryBtn').addEventListener('click', () => {
        if(!activeFoodObj) return; const w = parseFloat(document.getElementById('foodWeight').value);
        if(isNaN(w)||w<=0) return alert("Enter weight");
        const m = w/100;
        STATE.meals[currentTab].push({ id:Date.now(), name:activeFoodObj.name, weight:w, calories:activeFoodObj.calories*m, protein:activeFoodObj.protein*m, carbs:activeFoodObj.carbs*m, fat:activeFoodObj.fat*m });
        saveState(); renderMeals(); resetSelection();
    });

    document.getElementById('manualEntryBtn').addEventListener('click', () => { resetSelection(); document.getElementById('manualEntryArea').classList.remove('hidden'); });
    document.getElementById('saveManualEntryBtn').addEventListener('click', () => {
        const n=document.getElementById('manualName').value.trim(), c=parseFloat(document.getElementById('manualCal').value), p=parseFloat(document.getElementById('manualPro').value), ca=parseFloat(document.getElementById('manualCarb').value), f=parseFloat(document.getElementById('manualFat').value);
        if(!n||isNaN(c)||isNaN(p)||isNaN(ca)||isNaN(f)) return alert("Fill all fields");
        STATE.meals[currentTab].push({ id:Date.now(), name:n+' (Custom)', weight:100, calories:c, protein:p, carbs:ca, fat:f });
        saveState(); renderMeals(); resetSelection();
    });
    renderMeals();
}

// Summary Page
if (window.location.pathname.includes('summary.html')) {
    const renderSummary = () => {
        let cons=0, pro=0, cb=0, fat=0;
        Object.values(STATE.meals).forEach(a=>a.forEach(f=>{ cons+=f.calories; pro+=f.protein; cb+=f.carbs; fat+=f.fat; }));
        const burned = STATE.activities.reduce((s,a)=>s+a.burned,0);
        const cw = STATE.weights[STATE.weights.length-1]?.weight || STATE.user.weight;
        const goal = Math.round(calcBMR(STATE.user, cw)*1.2);
        
        document.getElementById('sumConsumed').innerText = Math.round(cons);
        document.getElementById('sumBurned').innerText = Math.round(burned);
        document.getElementById('sumRemaining').innerText = Math.round(goal+burned-cons);
        document.getElementById('sumPro').innerText = Math.round(pro)+'g';
        document.getElementById('sumCarb').innerText = Math.round(cb)+'g';
        document.getElementById('sumFat').innerText = Math.round(fat)+'g';

        const ls = document.getElementById('aiSuggestionsList'); ls.innerHTML='';
        const add = (txt) => { const li=document.createElement('li'); li.innerHTML=txt; ls.appendChild(li); };
        if(cons===0) return add("No meals logged yet.");
        if(cons < goal*0.5) add("<strong>calorie low</strong>: You have eaten very few calories today.");
        else if(cons > goal*1.1) add("<strong>calorie high</strong>: You have exceeded daily bounds.");
        
        const tot = pro+cb+fat; if(tot>0){
            if(pro/tot<0.15) add("<strong>protein low</strong>: Add protein-rich foods.");
            if(cb/tot>0.65) add("<strong>carbs high</strong>: High carb intake.");
            if(fat/tot>0.35) add("<strong>fat high</strong>: High fat intake.");
            if(pro/tot>=0.15 && cb/tot<=0.65 && fat/tot<=0.35 && cons>=goal*0.8 && cons<=goal*1.1) add("<strong>balanced nutrition</strong>: Perfect macros.");
        }
    };
    renderSummary();
}

// Goals Page
if (window.location.pathname.includes('goals.html')) {
    document.getElementById('startWeight').innerText = STATE.user.weight;
    const renderW = () => {
        const body = document.getElementById('weightHistoryTableBody'); body.innerHTML='';
        STATE.weights.forEach(w => { const tr=document.createElement('tr'); tr.innerHTML=`<td>${w.date}</td><td>${w.weight} kg</td>`; body.appendChild(tr); });
        document.getElementById('currentWeight').innerText = STATE.weights[STATE.weights.length-1]?.weight || STATE.user.weight;
    };
    document.getElementById('saveWeightBtn').addEventListener('click', () => {
        const v = parseFloat(document.getElementById('dailyWeightInput').value); if(isNaN(v)||v<=0) return;
        STATE.weights.push({ date: new Date().toLocaleDateString(), weight: v }); saveState(); renderW(); document.getElementById('dailyWeightInput').value='';
    });
    renderW();
}

// Progress Page
if (window.location.pathname.includes('progress.html')) {
    const cw = STATE.weights[STATE.weights.length-1]?.weight || STATE.user.weight;
    const bmr = calcBMR(STATE.user, cw);
    document.getElementById('progBmi').innerText = calcBMI(cw, STATE.user.height);
    document.getElementById('progBmr').innerText = bmr;
    document.getElementById('progCalGoal').innerText = Math.round(bmr*1.2);
    
    setTimeout(() => {
        const sum = (arr) => arr.reduce((s,f)=>s+f.calories,0);
        new Chart(document.getElementById('caloriesChart'), { type:'doughnut', data:{ labels:['Breakfast','Lunch','Dinner','Snacks'], datasets:[{ data:[sum(STATE.meals.breakfast), sum(STATE.meals.lunch), sum(STATE.meals.dinner), sum(STATE.meals.snacks)], backgroundColor:['#2ECC71','#3498DB','#E74C3C','#F1C40F'] }] }});
        const wv = STATE.weights.map(w=>w.weight);
        new Chart(document.getElementById('weightChart'), { type:'line', data:{ labels:STATE.weights.map(w=>w.date.substring(0,5)), datasets:[{ label:'Weight', data:wv, borderColor:'#2ECC71', fill:false }] }, options:{ scales:{ y:{ min:Math.min(...wv)-2, max:Math.max(...wv)+2 } } } });
    }, 100);
}

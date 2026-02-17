// --- الثوابت والمتغيرات العامة ---
const DAYS_IN_RAMADAN = 30;
let prayerTimes = { Maghrib: '18:00', Fajr: '05:00' };
let currentCountdownInterval;
let currentCountry = 'سوريا';
let currentGovernorate = 'دمشق';

// --- تواريخ بداية رمضان حسب الدولة ---
const ramadanStartDates = {
    'سوريا': new Date('2026-02-19'),    // الخميس
    'تركيا': new Date('2026-02-19'),    // الخميس
    'لبنان': new Date('2026-02-18'),    // الأربعاء
    'الكونغو الديمقراطية': new Date('2026-02-18')  // الأربعاء
};

// --- بيانات المواقع ---
const locations = {
    'سوريا': {
        'flag': '🇸🇾',
        'governorates': {
            'دمشق': {city: 'Damascus', lat: 33.5138, lng: 36.2765},
            'ريف دمشق': {city: 'Damascus', lat: 33.5138, lng: 36.2765},
            'حلب': {city: 'Aleppo', lat: 36.2021, lng: 37.1343},
            'اللاذقية': {city: 'Latakia', lat: 35.5317, lng: 35.7901},
            'طرطوس': {city: 'Tartus', lat: 34.8983, lng: 35.8965},
            'حمص': {city: 'Homs', lat: 34.7324, lng: 36.7141},
            'حماة': {city: 'Hamah', lat: 35.1318, lng: 36.7578},
            'إدلب': {city: 'Idlib', lat: 35.9305, lng: 36.6335},
            'دير الزور': {city: 'Deir ez-Zor', lat: 35.3355, lng: 40.1409},
            'الرقة': {city: 'Ar Raqqah', lat: 35.9505, lng: 39.0099},
            'الحسكة': {city: 'Al Hasakah', lat: 36.5505, lng: 40.7453},
            'القامشلي': {city: 'Al Qamishli', lat: 37.0524, lng: 41.2217},
            'درعا': {city: 'Daraa', lat: 32.6175, lng: 36.0973},
            'السويداء': {city: 'As-Suwayda', lat: 32.7109, lng: 36.5706}
        }
    },
    'لبنان': {
        'flag': '🇱🇧',
        'governorates': {
            'بيروت': {city: 'Beirut', lat: 33.8938, lng: 35.5018},
            'جبل لبنان': {city: 'Baabda', lat: 33.8442, lng: 35.5585},
            'عكار': {city: 'Akkar', lat: 34.5497, lng: 36.1576},
            'الشمال': {city: 'Tripoli', lat: 34.4373, lng: 35.8365},
            'البقاع': {city: 'Zahlé', lat: 33.8469, lng: 35.9039},
            'النبطية': {city: 'Nabatieh', lat: 33.3768, lng: 35.4869},
            'الجنوب': {city: 'Sidon', lat: 33.5579, lng: 35.3716},
            'صيدا': {city: 'Sidon', lat: 33.5579, lng: 35.3716}
        }
    },
    'تركيا': {
        'flag': '🇹🇷',
        'governorates': {
            'اسطنبول': {city: 'Istanbul', lat: 41.0082, lng: 28.9784},
            'أنقرة': {city: 'Ankara', lat: 39.9334, lng: 32.8597},
            'إزمير': {city: 'Izmir', lat: 38.4192, lng: 27.1287},
            'غازي عنتاب': {city: 'Gaziantep', lat: 37.0662, lng: 37.3833},
            'شانلي أورفا': {city: 'Sanliurfa', lat: 37.1594, lng: 38.7937},
            'أضنة': {city: 'Adana', lat: 37.0017, lng: 35.3289},
            'أنطاليا': {city: 'Antalya', lat: 36.8969, lng: 30.7133},
            'أديابازار': {city: 'Adapazari', lat: 40.8705, lng: 30.4041},
            'قونيا': {city: 'Konya', lat: 37.8713, lng: 32.4846}
        }
    },
    'الكونغو الديمقراطية': {
        'flag': '🇨🇩',
        'governorates': {
            'كينشاسا': {city: 'Kinshasa', lat: -4.4419, lng: 15.2663},
            'كاتانغا': {city: 'Lubumbashi', lat: -11.6637, lng: 27.4796},
            'كيفو': {city: 'Goma', lat: -1.6563, lng: 29.2225},
            'الشرقية': {city: 'Kisangani', lat: 0.5163, lng: 25.1962},
            'إكويتور': {city: 'Mbandaka', lat: 0.0488, lng: 18.2602},
            'كاساي': {city: 'Kananga', lat: -5.8962, lng: 22.4167}
        }
    }
};

// --- وظائف بدء التطبيق ---
async function initApp() {
    populateCountryButtons();
    loadSavedLocation();
    setInterval(updateCurrentDay, 60000);
}

function populateCountryButtons() {
    const countryGrid = document.getElementById('countryGrid');
    if (!countryGrid) return;
    countryGrid.innerHTML = '';
    
    Object.keys(locations).forEach(countryName => {
        const btn = document.createElement('button');
        btn.className = 'country-btn';
        btn.textContent = `${locations[countryName].flag} ${countryName}`;
        btn.onclick = () => {
            document.querySelectorAll('.country-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCountry = countryName;
            updateGovernorateButtons();
        };
        countryGrid.appendChild(btn);
    });
    
    const buttons = document.querySelectorAll('.country-btn');
    const targetBtn = Array.from(buttons).find(b => b.textContent.includes(currentCountry)) || buttons[0];
    if (targetBtn) targetBtn.click();
}

function updateGovernorateButtons() {
    const governorateGrid = document.getElementById('governorateGrid');
    if (!governorateGrid) return;
    const govs = locations[currentCountry]?.governorates || {};
    governorateGrid.innerHTML = '';
    
    Object.keys(govs).forEach(govName => {
        const btn = document.createElement('button');
        btn.className = 'governorate-btn';
        btn.textContent = govName;
        btn.onclick = () => {
            document.querySelectorAll('.governorate-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentGovernorate = govName;
            loadPrayerTimes();
        };
        governorateGrid.appendChild(btn);
    });
    
    const buttons = document.querySelectorAll('.governorate-btn');
    const targetBtn = Array.from(buttons).find(b => b.textContent === currentGovernorate) || buttons[0];
    if (targetBtn) targetBtn.click();
}

async function loadPrayerTimes() {
    const gov = locations[currentCountry]?.governorates[currentGovernorate];
    if (!gov) return;
    
    try {
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            timerEl.style.fontSize = '1.2em';
            timerEl.textContent = 'جاري جلب الأوقات...';
        }
        
        const response = await fetch(
            `https://api.aladhan.com/v1/timings/${Math.floor(Date.now( )/1000)}?latitude=${gov.lat}&longitude=${gov.lng}&method=2`
        );
        const data = await response.json();
        prayerTimes = data.data.timings;
        if (timerEl) timerEl.textContent = 'تم التحميل ✓';
    } catch (error) {
        console.log('خطأ في API، استخدام أوقات افتراضية');
        prayerTimes = { Maghrib: '18:00', Fajr: '05:00' };
    }
    
    generateCalendar();
    updateCurrentDay();
    saveLocation();
}

function saveLocation() {
    localStorage.setItem('ramadanLocation', JSON.stringify({
        country: currentCountry,
        governorate: currentGovernorate
    }));
}

function loadSavedLocation() {
    const saved = localStorage.getItem('ramadanLocation');
    if (saved) {
        try {
            const loc = JSON.parse(saved);
            if (locations[loc.country]?.governorates[loc.governorate]) {
                currentCountry = loc.country;
                currentGovernorate = loc.governorate;
            }
        } catch (e) {}
    }
}

function getCurrentRamadanDay() {
    const now = new Date();
    const ramadanStart = ramadanStartDates[currentCountry] || new Date('2026-02-19');
    
    // تصفير الوقت للمقارنة بالأيام فقط
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(ramadanStart.getFullYear(), ramadanStartDates[currentCountry].getMonth(), ramadanStartDates[currentCountry].getDate());
    
    const diffTime = today - start;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    if (diffDays < 1) return 0; // لم يبدأ بعد
    return Math.min(30, diffDays);
}

function updateCurrentDay() {
    const dayInRamadan = getCurrentRamadanDay();
    const currentDayEl = document.getElementById('currentDay');
    const timerEl = document.getElementById('timer');
    
    if (dayInRamadan === 0) {
        if (currentCountdownInterval) clearInterval(currentCountdownInterval);
        document.querySelectorAll('.day-card').forEach(c => c.classList.remove('current-day'));
        if (currentDayEl) {
            const startDayName = (currentCountry === 'سوريا' || currentCountry === 'تركيا') ? 'الخميس' : 'الأربعاء';
            currentDayEl.style.fontSize = '1.1em';
            currentDayEl.textContent = `رمضان يبدأ يوم ${startDayName} 🌙`;
        }
        if (timerEl) {
            timerEl.style.fontSize = '1.1em';
            timerEl.textContent = '⏳ انتظار رمضان الكريم';
        }
        return;
    }
    
    generateCalendar();
    
    document.querySelectorAll('.day-card').forEach((card, index) => {
        card.classList.toggle('current-day', index === dayInRamadan - 1);
    });
    
    // تشغيل العداد لليوم الحالي فقط
    updateCountdown(dayInRamadan);
}

function generateCalendar() {
    const calendar = document.getElementById('calendar');
    if (!calendar) return;
    calendar.innerHTML = '';
    
    const arabicDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const startDate = ramadanStartDates[currentCountry] || new Date('2026-02-19');
    const currentDayInRamadan = getCurrentRamadanDay();
    
    for (let day = 1; day <= DAYS_IN_RAMADAN; day++) {
        const dayDate = new Date(startDate);
        dayDate.setDate(dayDate.getDate() + (day - 1));
        
        const dayNameIndex = dayDate.getDay();
        const dayName = arabicDays[dayNameIndex];
        
        const card = document.createElement('div');
        card.className = 'day-card';
        
        if (day < currentDayInRamadan) {
            card.style.backgroundColor = '#1a1a1a';
            card.style.color = '#555';
            card.style.opacity = '0.7';
            card.style.cursor = 'default';
            card.style.pointerEvents = 'none';
            card.style.border = '1px solid #333';
        } else {
            card.onclick = () => highlightDay(day);
        }
        
        card.innerHTML = `
            <h3>يوم ${day}</h3>
            <p><strong>${dayName}</strong>  
${dayDate.toLocaleDateString('ar-SA')}</p>
            <div>🌅 المغرب: ${prayerTimes.Maghrib || '--'}</div>
            <div>🌙 الفجر: ${prayerTimes.Fajr || '--'}</div>
        `;
        calendar.appendChild(card);
    }
}

function updateCountdown(day) {
    if (currentCountdownInterval) clearInterval(currentCountdownInterval);
    
    const currentDayInRamadan = getCurrentRamadanDay();
    const currentDayEl = document.getElementById('currentDay');
    const timerEl = document.getElementById('timer');

    // العداد يعمل فقط لليوم الحالي في رمضان
    if (day !== currentDayInRamadan) {
        if (currentDayEl) {
            currentDayEl.style.fontSize = '1.1em';
            currentDayEl.innerHTML = `<span>يوم ${day}</span> <span style="color: #888; font-size: 0.9em;">(عرض الأوقات فقط)</span>`;
        }
        if (timerEl) {
            timerEl.style.fontSize = '1.1em';
            timerEl.textContent = 'العداد يعمل لليوم الحالي فقط';
        }
        return;
    }

    const now = new Date();
    const todayMaghrib = parseTime(prayerTimes.Maghrib);
    const todayFajr = parseTime(prayerTimes.Fajr);
    const tomorrowMaghrib = new Date(todayMaghrib);
    tomorrowMaghrib.setDate(tomorrowMaghrib.getDate() + 1);
    
    let targetTime, label, emoji;
    
    if (now < todayMaghrib) {
        targetTime = todayMaghrib;
        label = 'للإفطار';
        emoji = '🌅';
    } else if (now < todayFajr) {
        targetTime = todayFajr;
        label = 'للسحور';
        emoji = '🌙';
    } else {
        targetTime = tomorrowMaghrib;
        label = 'لإفطار الغد';
        emoji = '⭐';
    }
    
    if (currentDayEl) {
        currentDayEl.style.fontSize = '1.1em';
        currentDayEl.innerHTML = `
            <span>يوم ${day}</span> 
            <span style="color: #4CAF50; font-size: 1em;">${emoji} ${label}</span>
        `;
    }
    
    currentCountdownInterval = setInterval(() => {
        const diff = targetTime - new Date();
        if (!timerEl) return;

        if (diff <= 0) {
            timerEl.innerHTML = `<div style="font-size: 1.2em;">🎉 حان الوقت!</div>`;
            playAdhan();
            setTimeout(() => updateCurrentDay(), 5000);
            return;
        }
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        timerEl.innerHTML = `
            <div style="display: flex; justify-content: center; font-size: 2em; color: #4CAF50; font-weight: bold;">
                ${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}
            </div>
        `;
    }, 1000);
}

function parseTime(timeStr) {
    const now = new Date();
    if (!timeStr) return now;
    const [hours, minutes] = timeStr.split(' ')[0].split(':').map(Number);
    const date = new Date(now);
    date.setHours(hours, minutes, 0, 0);
    return date;
}

function playAdhan() {
    try {
        const audio = new Audio('audio/adhan.mp3');
        audio.volume = 0.7;
        audio.play();
    } catch (e) { console.log('لا يوجد ملف صوتي'); }
}

function highlightDay(day) {
    document.querySelectorAll('.day-card').forEach(c => c.classList.remove('current-day'));
    const cards = document.querySelectorAll('.day-card');
    if (cards[day - 1]) cards[day - 1].classList.add('current-day');
    updateCountdown(day);
}

// --- إدارة المظهر ---
const lightBtn = document.getElementById('lightMode');
const darkBtn = document.getElementById('darkMode');
if (lightBtn) lightBtn.onclick = () => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    lightBtn.classList.add('active');
    if (darkBtn) darkBtn.classList.remove('active');
};
if (darkBtn) darkBtn.onclick = () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    darkBtn.classList.add('active');
    if (lightBtn) lightBtn.classList.remove('active');
};

// --- تشغيل التطبيق ---
initApp();

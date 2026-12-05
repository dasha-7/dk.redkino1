/* Общие функции сайта ДК «Химик» */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DK = {
  defaultEvents: {
    '1': { title: 'День России', date: '12 июня 2026, 12:00', iso: '2026-06-12T12:00', desc: 'Праздничный концерт, посвящённый Дню России.', price: 0, photos: ['6d.jpg', 'den-flaga-redkino-2016-16.jpg', '8.webp'] },
    '2': { title: 'Цирк «Звезды манежа»', date: '25 июня 2026, 18:00', iso: '2026-06-25T18:00', desc: 'Грандиозное цирковое шоу! Акробаты и клоуны.', price: 800, photos: ['5d.jpg', 'i (12).webp'] },
    '3': { title: 'Вкусный марафон', date: '12 сентября 2026, 11:00', iso: '2026-09-12T11:00', desc: 'Гастрономический фестиваль.', price: 0, photos: ['1d.webp', '4.webp'] },
    '4': { title: 'День поселка 2026', date: '12 сентября 2026, 10:00', iso: '2026-09-12T10:00', desc: 'Парад, конкурсы, фейерверк.', price: 0, photos: ['4d.jpg', 'i (13).webp', '7.webp'] }
},
  // ВНИМАНИЕ: расписание ПРИМЕРНОЕ, руководители не указаны — замените на реальные данные
  // (здесь или в панели администратора: вкладка «Кружки»).
  defaultClubs: {
  "1": {
    "title": "Студия «Радуга»",
    "manager": "ФИО уточняется",
    "schedule": [
      "Вт 16:00–17:30",
      "Чт 16:00–17:30"
    ],
    "photos": [
      "i.webp"
    ]
  },
  "2": {
    "title": "Ансамбль «Эдельвейс»",
    "manager": "ФИО уточняется",
    "schedule": [
      "Пн 18:00–19:30",
      "Ср 18:00–19:30"
    ],
    "photos": [
      "i (1).webp",
      "XXL_height.webp"
    ]
  },
  "3": {
    "title": "Театральная студия",
    "manager": "ФИО уточняется",
    "schedule": [
      "Вт 17:00–18:30",
      "Пт 17:00–18:30"
    ],
    "photos": [
      "i (14).webp"
    ]
  },
  "4": {
    "title": "Кружок валяния",
    "manager": "ФИО уточняется",
    "schedule": [
      "Сб 11:00–12:30"
    ],
    "photos": [
      "i (2).webp"
    ]
  },
  "5": {
    "title": "Робототехника",
    "manager": "ФИО уточняется",
    "schedule": [
      "Ср 16:30–18:00",
      "Сб 12:00–13:30"
    ],
    "photos": [
      "i (4).webp"
    ]
  },
  "6": {
    "title": "Художественная студия",
    "manager": "ФИО уточняется",
    "schedule": [
      "Пн 16:00–17:30",
      "Чт 17:00–18:30"
    ],
    "photos": [
      "i (7).webp"
    ]
  },
  "7": {
    "title": "Кружок гитары",
    "manager": "ФИО уточняется",
    "schedule": [
      "Вт 18:00–19:00",
      "Чт 18:00–19:00"
    ],
    "photos": [
      "i (9).webp"
    ]
  },
  "8": {
    "title": "Фортепиано",
    "manager": "ФИО уточняется",
    "schedule": [
      "Пн 15:00–16:00",
      "Пт 15:00–16:00"
    ],
    "photos": [
      "i (10).webp"
    ]
  }
},
  defaultNews: [
  {
    "title": "Открытие нового сезона",
    "text": "Мы рады объявить о начале нового творческого сезона!",
    "date": "2026-10-15"
  },
  {
    "title": "Итоги Дня поселка",
    "text": "Праздник прошёл великолепно! Спасибо всем участникам.",
    "date": "2026-09-10"
  },
  {
    "title": "Набор в студию робототехники",
    "text": "Открыт набор детей 7–10 лет. Занятия бесплатные.",
    "date": "2026-09-01"
  },
  {
    "title": "Ремонт зрительного зала",
    "text": "Установлены новые кресла и современная аппаратура.",
    "date": "2026-08-20"
  },
  {
    "title": "Конкурс чтецов «Живое слово»",
    "text": "Приглашаем детей от 6 до 16 лет. Регистрация до 30 августа.",
    "date": "2026-08-15"
  }
],
  load(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; } },
  months: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  fmtDate(iso) { const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')); return isNaN(d) ? '' : `${d.getDate()} ${DK.months[d.getMonth()]} ${d.getFullYear()}`; },
  fmtDateTime(iso) { const d = new Date(iso); if (isNaN(d)) return ''; const p = n => String(n).padStart(2, '0'); return `${DK.fmtDate(iso)}, ${p(d.getHours())}:${p(d.getMinutes())}`; },
  isPast(ev) { return !!ev.iso && new Date(ev.iso) < new Date(); },
  sortedIds(obj) {   // сначала будущие по возрастанию, затем прошедшие (свежие выше)
    const ids = Object.keys(obj), t = id => obj[id].iso ? new Date(obj[id].iso).getTime() : Infinity, now = Date.now();
    const up = ids.filter(i => t(i) >= now).sort((a, b) => t(a) - t(b));
    const past = ids.filter(i => t(i) < now).sort((a, b) => t(b) - t(a));
    return [...up, ...past];
  },
  nav: [['index.html','Главная'],['afisha.html','Афиша'],['news.html','Новости'],['gallery.html','Фотогалерея'],['o.html','Отзывы'],['index.html#appeals','Обращения'],['index.html#contacts','Контакты']]
};
document.addEventListener('DOMContentLoaded', () => {
  const sb = document.getElementById('mySidebar');
  if (sb) sb.innerHTML = '<a href="javascript:void(0)" class="closebtn" onclick="closeNav()" aria-label="Закрыть меню">×</a>' + DK.nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('');
  document.querySelectorAll('.menu-btn').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNav(); } }); });
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (typeof closeNav === 'function') closeNav();
  if (typeof closeModal === 'function') closeModal();
});

// ===== Отправка обращений и заявок на почту без своего сервера (сервис Web3Forms) =====
// 1) На https://web3forms.com введите barinovasofia96@gmail.com — ключ придёт в письме.
// 2) Вставьте ключ ниже вместо ВСТАВЬТЕ_КЛЮЧ. Ключ публичный, прятать его не нужно.
DK.mail = { accessKey: '9682cdac-a63d-4cd9-83ac-05b1e9899244', endpoint: 'https://api.web3forms.com/submit' };
DK.sendMail = async function (subject, fields) {
    if (!DK.mail.accessKey || DK.mail.accessKey.indexOf('9682cdac-a63d-4cd9-83ac-05b1e9899244') === 0) return { ok: false, error: 'Отправка почты ещё не настроена' };
  try {
    const r = await fetch(DK.mail.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(Object.assign({ access_key: DK.mail.accessKey, subject: subject, from_name: 'Сайт ДК «Химик»' }, fields))
    });
    let j = {}; try { j = await r.json(); } catch (e) { /* ответ не JSON */ }
    return (r.ok && j.success) ? { ok: true } : { ok: false, error: j.message || 'Не удалось отправить' };
  } catch (e) { return { ok: false, error: 'Нет связи с сервером' }; }
};

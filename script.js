// ========== ГЛАВНЫЙ ФАЙЛ script.js ==========
// Игровой новостной портал с редактированием новостей и эффектом клика

// --- Модель данных ---
let newsArray = [];

// DOM элементы
const newsGrid = document.getElementById('newsGrid');
const modal = document.getElementById('modal');
const openModalBtn = document.getElementById('openModalBtn');
const closeBtn = document.querySelector('.close');
const newsForm = document.getElementById('newsForm');
const toast = document.getElementById('toast');

// Переменная для хранения ID редактируемой новости
let editingNewsId = null;

// --- Работа с localStorage ---
function saveToLocalStorage() {
    localStorage.setItem('gameNews', JSON.stringify(newsArray));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('gameNews');
    if (saved) {
        newsArray = JSON.parse(saved);
    } else {
        // Добавляем демо-новости для примера
        newsArray = [
            {
                id: Date.now() + 1,
                title: "GTA 6: официальный трейлер побил рекорды",
                date: "2025-01-15",
                image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600",
                text: "Новый трейлер Grand Theft Auto VI набрал 100 млн просмотров за 24 часа. Rockstar подтвердила выход в 2025 году на консолях и PC.",
                category: "Новости"
            },
            {
                id: Date.now() + 2,
                title: "The Witcher 4: первый взгляд на геймплей",
                date: "2025-02-10",
                image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600",
                text: "CD Projekt RED показали 5 минут геймплея новой ведьмачьей саги. Главная героиня — Цири. Релиз ожидается в 2026.",
                category: "Релизы"
            },
            {
                id: Date.now() + 3,
                title: "Новая инди-сенсация в Steam",
                date: "2025-02-20",
                image: "",
                text: "Игра 'Hollow Knight: Silksong' внезапно вышла в раннем доступе и собирает восторженные отзывы.",
                category: "Обновления"
            }
        ];
        saveToLocalStorage();
    }
    renderNews();
}

// --- Рендер новостей ---
function renderNews() {
    if (!newsGrid) return;
    
    if (newsArray.length === 0) {
        newsGrid.innerHTML = '<div class="empty-state"><p>📭 Пока нет новостей. Нажмите «Добавить новость»!</p></div>';
        return;
    }
    
    newsGrid.innerHTML = '';
    
    // Сортируем от новых к старым
    const sortedNews = [...newsArray].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    for (let i = 0; i < sortedNews.length; i++) {
        const news = sortedNews[i];
        const card = document.createElement('div');
        card.className = 'news-card';
        card.setAttribute('data-news-id', news.id);
        
        // Обработка изображения-заглушки
        let imageUrl = news.image;
        if (!imageUrl || imageUrl === '') {
            imageUrl = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600';
        }
        
        // Форматирование даты
        const dateObj = new Date(news.date);
        const formattedDate = dateObj.toLocaleDateString('ru-RU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        card.innerHTML = `
            <img class="news-image" src="${imageUrl}" alt="${escapeHtml(news.title)}" onerror="this.src='https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600'">
            <div class="news-content">
                <span class="news-category" data-cat="${news.category}">${escapeHtml(news.category)}</span>
                <h3 class="news-title">${escapeHtml(news.title)}</h3>
                <div class="news-date">📅 ${formattedDate}</div>
                <p class="news-text">${escapeHtml(news.text)}</p>
                <div class="news-footer">
                    <button class="btn-edit" data-id="${news.id}">⚔️ РЕДАКТИРОВАТЬ</button>
                    <button class="btn-delete" data-id="${news.id}">🗡️ УДАЛИТЬ</button>
                </div>
            </div>
        `;
        
        newsGrid.appendChild(card);
    }
    
    // Добавляем обработчики на кнопки удаления
    const deleteButtons = document.querySelectorAll('.btn-delete');
    for (let i = 0; i < deleteButtons.length; i++) {
        const btn = deleteButtons[i];
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-id'));
            deleteNews(id);
        });
    }
    
    // Добавляем обработчики на кнопки редактирования
    const editButtons = document.querySelectorAll('.btn-edit');
    for (let i = 0; i < editButtons.length; i++) {
        const btn = editButtons[i];
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-id'));
            openEditModal(id);
        });
    }
}

// Защита от XSS
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// --- Открытие модалки для редактирования ---
function openEditModal(newsId) {
    const news = newsArray.find(function(item) {
        return item.id === newsId;
    });
    
    if (!news) {
        showToast('❌ Новость не найдена!', '#ef4444');
        return;
    }
    
    editingNewsId = newsId;
    
    // Заполняем форму данными новости
    document.getElementById('newsTitle').value = news.title;
    document.getElementById('newsDate').value = news.date;
    document.getElementById('newsImage').value = news.image || '';
    document.getElementById('newsText').value = news.text;
    document.getElementById('newsCategory').value = news.category;
    
    // Меняем заголовок модалки и текст кнопки
    const modalHeader = document.querySelector('.modal-header h2');
    if (modalHeader) modalHeader.innerHTML = '✏️ Редактирование новости';
    
    const submitBtn = document.querySelector('.btn-submit');
    if (submitBtn) submitBtn.innerHTML = '💾 Сохранить изменения';
    
    openModal();
}

// --- Открытие модалки для добавления ---
function openAddModal() {
    editingNewsId = null;
    newsForm.reset();
    
    const modalHeader = document.querySelector('.modal-header h2');
    if (modalHeader) modalHeader.innerHTML = '📝 Публикация новости';
    
    const submitBtn = document.querySelector('.btn-submit');
    if (submitBtn) submitBtn.innerHTML = '✅ Опубликовать новость';
    
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('newsDate');
    if (dateInput) dateInput.value = today;
    
    openModal();
}

// --- Сохранение новости (добавление или обновление) ---
function saveNews(event) {
    event.preventDefault();
    
    const title = document.getElementById('newsTitle').value.trim();
    const date = document.getElementById('newsDate').value;
    let image = document.getElementById('newsImage').value.trim();
    const text = document.getElementById('newsText').value.trim();
    const category = document.getElementById('newsCategory').value;
    
    if (!title || !date || !text) {
        showToast('❌ Заполните заголовок, дату и текст новости!', '#ef4444');
        return;
    }
    
    // Проверка даты не из будущего
    const today = new Date().toISOString().split('T')[0];
    if (date > today) {
        showToast('⚠️ Дата не может быть в будущем!', '#f59e0b');
        return;
    }
    
    if (editingNewsId !== null) {
        // РЕДАКТИРОВАНИЕ существующей новости
        const newsIndex = newsArray.findIndex(function(item) {
            return item.id === editingNewsId;
        });
        
        if (newsIndex !== -1) {
            newsArray[newsIndex] = {
                id: editingNewsId,
                title: title,
                date: date,
                image: image,
                text: text,
                category: category
            };
            showToast('✏️ Новость успешно обновлена!', '#3b82f6');
        } else {
            showToast('❌ Ошибка: новость не найдена!', '#ef4444');
            closeModal();
            return;
        }
    } else {
        // ДОБАВЛЕНИЕ новой новости
        const newNews = {
            id: Date.now(),
            title: title,
            date: date,
            image: image,
            text: text,
            category: category
        };
        newsArray.unshift(newNews);
        showToast('✅ Новость успешно опубликована!', '#10b981');
    }
    
    saveToLocalStorage();
    renderNews();
    
    // Очистка формы и закрытие модалки
    newsForm.reset();
    editingNewsId = null;
    closeModal();
}

// --- Удаление новости ---
function deleteNews(id) {
    if (confirm('Вы уверены, что хотите удалить эту новость?')) {
        newsArray = newsArray.filter(function(news) {
            return news.id !== id;
        });
        saveToLocalStorage();
        renderNews();
        showToast('🗑 Новость удалена', '#ef4444');
    }
}

// --- Уведомления ---
function showToast(message, bgColor) {
    toast.textContent = message;
    toast.style.background = bgColor;
    toast.classList.add('show');
    setTimeout(function() {
        toast.classList.remove('show');
    }, 2500);
}

// --- Модальное окно ---
function openModal() {
    modal.style.display = 'flex';
}

function closeModal() {
    modal.style.display = 'none';
    newsForm.reset();
    editingNewsId = null;
}

// --- Инициализация обработчиков ---
function initEventListeners() {
    if (openModalBtn) {
        openModalBtn.addEventListener('click', openAddModal);
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (newsForm) {
        newsForm.addEventListener('submit', saveNews);
    }
    
    // Закрытие по клику вне модалки
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// ========== ЭФФЕКТ ПРИ КЛИКЕ ==========

// Создаём стили для эффекта
const effectStyle = document.createElement('style');
effectStyle.textContent = `
    .click-effect {
        position: fixed;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        animation: clickRipple 0.6s ease-out forwards;
    }
    
    @keyframes clickRipple {
        0% {
            width: 0;
            height: 0;
            opacity: 0.8;
            background: radial-gradient(circle, rgba(139,92,246,0.8) 0%, rgba(236,72,153,0.6) 100%);
        }
        100% {
            width: 200px;
            height: 200px;
            opacity: 0;
            background: radial-gradient(circle, rgba(139,92,246,0) 0%, rgba(236,72,153,0) 100%);
        }
    }
    
    .btn-clicked {
        transform: scale(0.95) !important;
        transition: transform 0.1s ease !important;
    }
    
    .news-card-clicked {
        animation: cardFlash 0.3s ease-out;
    }
    
    @keyframes cardFlash {
        0% {
            box-shadow: 0 0 0 0 rgba(139,92,246,0.7);
            border-color: rgba(139,92,246,0.8);
        }
        100% {
            box-shadow: 0 0 0 8px rgba(139,92,246,0);
            border-color: rgba(255,255,255,0.1);
        }
    }
`;
document.head.appendChild(effectStyle);

// Функция создания эффекта клика
function createClickEffect(x, y) {
    const effect = document.createElement('div');
    effect.className = 'click-effect';
    effect.style.left = x + 'px';
    effect.style.top = y + 'px';
    document.body.appendChild(effect);
    
    setTimeout(function() {
        if (effect && effect.remove) {
            effect.remove();
        }
    }, 600);
}

// Эффект для кнопок
function handleButtonClick(button) {
    if (!button) return;
    button.classList.add('btn-clicked');
    setTimeout(function() {
        if (button) button.classList.remove('btn-clicked');
    }, 150);
}

// Эффект для карточек
function handleCardClick(card) {
    if (!card) return;
    card.classList.add('news-card-clicked');
    setTimeout(function() {
        if (card) card.classList.remove('news-card-clicked');
    }, 300);
}

// Обработчик клика
document.addEventListener('click', function(e) {
    const x = e.clientX;
    const y = e.clientY;
    
    createClickEffect(x, y);
    
    // Эффект для кнопок
    let target = e.target;
    let button = null;
    
    if (target.tagName === 'BUTTON') {
        button = target;
    } else if (target.closest) {
        button = target.closest('button');
    }
    
    if (button) {
        handleButtonClick(button);
    }
    
    // Эффект для карточек новостей
    let card = null;
    if (target.classList && target.classList.contains('news-card')) {
        card = target;
    } else if (target.closest) {
        card = target.closest('.news-card');
    }
    
    if (card) {
        handleCardClick(card);
    }
});

// --- ЗАПУСК ПРИЛОЖЕНИЯ ---
document.addEventListener('DOMContentLoaded', function() {
    loadFromLocalStorage();
    initEventListeners();
});
// ===== КОНСТАНТЫ =====
const ADMIN_LOGIN = 'Admin';
const ADMIN_PASS = 'KorokNET';
const TEST_LOGIN = 'user123';
const TEST_PASS = '123456';

let applications = [];
let reviews = [];

// ===== ЗАГРУЗКА И СОХРАНЕНИЕ ДАННЫХ =====
function loadApps() {
    let saved = localStorage.getItem('korochki_applications');
    if (saved) {
        applications = JSON.parse(saved);
    } else {
        applications = [
            { id: 1, user: 'user123', course: 'Веб-разработка на Python', startDate: '2026-08-01', payment: 'Перевод по номеру телефона', status: 'Идет обучение' },
            { id: 2, user: 'user123', course: 'UX/UI Дизайн', startDate: '2026-09-15', payment: 'Наличными', status: 'Новая' },
            { id: 3, user: 'user123', course: 'Цифровой маркетинг', startDate: '2026-07-10', payment: 'Перевод по номеру телефона', status: 'Обучение завершено' }
        ];
        saveApps();
    }
}

function saveApps() {
    localStorage.setItem('korochki_applications', JSON.stringify(applications));
}

function loadReviews() {
    let saved = localStorage.getItem('korochki_reviews');
    if (saved) {
        reviews = JSON.parse(saved);
    } else {
        reviews = [];
        saveReviews();
    }
}

function saveReviews() {
    localStorage.setItem('korochki_reviews', JSON.stringify(reviews));
}

function addReview(user, text) {
    let date = new Date().toLocaleString('ru-RU');
    reviews.push({ user: user, text: text, date: date });
    saveReviews();
}

function getNewId() {
    let max = 0;
    for (let app of applications) {
        if (app.id > max) max = app.id;
    }
    return max + 1;
}

function addApp(user, course, date, payment) {
    let newApp = {
        id: getNewId(),
        user: user,
        course: course,
        startDate: date,
        payment: payment,
        status: 'Новая'
    };
    applications.push(newApp);
    saveApps();
}

function changeStatus(id, newStatus) {
    for (let app of applications) {
        if (app.id === id) {
            app.status = newStatus;
            saveApps();
            return true;
        }
    }
    return false;
}

function getUserApps(user) {
    let result = [];
    for (let app of applications) {
        if (app.user === user) result.push(app);
    }
    return result;
}

// ===== ПРОВЕРКИ =====
function checkAuth() {
    let user = sessionStorage.getItem('currentUser');
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function checkAdmin() {
    let user = sessionStorage.getItem('currentUser');
    if (user !== ADMIN_LOGIN) {
        if (user) window.location.href = 'zayav.html';
        else window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ===== НАВИГАЦИЯ =====
function updateNav() {
    let user = sessionStorage.getItem('currentUser');
    let loginLink = document.querySelector('.nav a[href="login.html"]');
    let registerLink = document.querySelector('.nav a[href="register.html"]');
    let logoutLink = document.getElementById('logoutLink');
    let zayavLink = document.querySelector('.nav a[href="zayav.html"]');
    let newZayavLink = document.querySelector('.nav a[href="newzayav.html"]');
    let adminLink = document.querySelector('.nav a[href="admin.html"]');

    // Скрываем всё
    if (logoutLink) logoutLink.style.display = 'none';

    if (user) {
        // Пользователь вошёл
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'block';
        if (adminLink) {
            adminLink.style.display = (user === ADMIN_LOGIN) ? 'block' : 'none';
        }

        // ЕСЛИ ЭТО АДМИН — СКРЫВАЕМ ЗАЯВКИ И НОВУЮ ЗАЯВКУ
        if (user === ADMIN_LOGIN) {
            if (zayavLink) zayavLink.style.display = 'none';
            if (newZayavLink) newZayavLink.style.display = 'none';
        } else {
            // Обычный пользователь — показываем заявки
            if (zayavLink) zayavLink.style.display = 'block';
            if (newZayavLink) newZayavLink.style.display = 'block';
        }
    } else {
        // Пользователь не вошёл
        if (loginLink) loginLink.style.display = 'block';
        if (registerLink) registerLink.style.display = 'block';
        if (zayavLink) zayavLink.style.display = 'none';
        if (newZayavLink) newZayavLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
    }
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// ===== ОТРИСОВКА ЗАЯВОК =====
function renderZayavki() {
    let container = document.getElementById('zayavList');
    if (!container) return;

    let user = sessionStorage.getItem('currentUser');
    if (!user) {
        container.innerHTML = '<p>Вы не авторизованы. <a href="login.html">Войдите</a></p>';
        return;
    }

    let userApps = getUserApps(user);
    let html = '';
    if (userApps.length === 0) {
        html = '<p>У вас пока нет заявок. <a href="newzayav.html">Создать заявку</a></p>';
    } else {
        let statusMap = {
            'Новая': 'new',
            'Идет обучение': 'active',
            'Обучение завершено': 'done'
        };
        for (let app of userApps) {
            let statusClass = statusMap[app.status] || 'new';
            html += `
                <div class="zayav-item">
                    <div class="zayav-header">
                        <h3>${app.course}</h3>
                        <span class="status ${statusClass}">${app.status}</span>
                    </div>
                    <p><strong>Дата начала:</strong> ${app.startDate}</p>
                    <p><strong>Способ оплаты:</strong> ${app.payment}</p>
                </div>
            `;
        }
    }
    container.innerHTML = html;
}

// ===== ОТРИСОВКА АДМИНКИ =====
function renderAdmin() {
    let container = document.getElementById('adminTableBody');
    if (!container) return;

    let html = '';
    if (applications.length === 0) {
        html = '<tr><td colspan="5" class="text-center">Нет заявок</td></tr>';
    } else {
        let statusMap = {
            'Новая': 'new',
            'Идет обучение': 'active',
            'Обучение завершено': 'done'
        };
        for (let app of applications) {
            let statusClass = statusMap[app.status] || 'new';
            html += `
                <tr>
                    <td>${app.course}</td>
                    <td>${app.startDate}</td>
                    <td>${app.payment}</td>
                    <td><span class="status ${statusClass}" id="status_${app.id}">${app.status}</span></td>
                    <td>
                        <select class="status-select" data-id="${app.id}" onchange="changeStatus(${app.id}, this.value)">
                            <option value="Новая" ${app.status === 'Новая' ? 'selected' : ''}>Новая</option>
                            <option value="Идет обучение" ${app.status === 'Идет обучение' ? 'selected' : ''}>Идет обучение</option>
                            <option value="Обучение завершено" ${app.status === 'Обучение завершено' ? 'selected' : ''}>Обучение завершено</option>
                        </select>
                    </td>
                </tr>
            `;
        }
    }
    container.innerHTML = html;
}

// ===== ОТРИСОВКА ОТЗЫВОВ В АДМИНКЕ =====
function renderAdminReviews() {
    let container = document.getElementById('reviewsContainer');
    if (!container) return;

    let html = '';
    if (reviews.length === 0) {
        html = '<p>Отзывов пока нет.</p>';
    } else {
        html = `
            <table class="admin-table">
                <thead><tr><th>Пользователь</th><th>Дата</th><th>Отзыв</th></tr></thead>
                <tbody>
        `;
        for (let rev of reviews) {
            html += `
                <tr>
                    <td>${rev.user}</td>
                    <td>${rev.date}</td>
                    <td>${rev.text}</td>
                </tr>
            `;
        }
        html += '</tbody></table>';
    }
    container.innerHTML = html;
}

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====
document.addEventListener('DOMContentLoaded', function() {
    loadApps();
    loadReviews();
    updateNav();

    // ===== ВЫХОД =====
    let logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
        logoutLink.onclick = function(e) {
            e.preventDefault();
            logout();
        };
    }

    // ===== СТРАНИЦА: register.html =====
    let regForm = document.getElementById('registerForm');
    if (regForm) {
        regForm.onsubmit = function(e) {
            e.preventDefault();
            let login = document.getElementById('regLogin').value.trim();
            let password = document.getElementById('regPassword').value;
            let fio = document.getElementById('regFio').value.trim();
            let phone = document.getElementById('regPhone').value.trim();
            let email = document.getElementById('regEmail').value.trim();
            let errorDiv = document.getElementById('regError');
            let errors = [];

            if (!/^[A-Za-z0-9]{6,}$/.test(login)) errors.push('Логин: только латиница и цифры, >=6 символов.');
            if (password.length < 8) errors.push('Пароль: не менее 8 символов.');
            if (!/^[А-Яа-яЁё\s]+$/.test(fio)) errors.push('ФИО: только кириллица и пробелы.');
            if (!/^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone)) errors.push('Телефон: формат 8(999)123-45-67.');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Некорректный email.');

            if (errors.length > 0) {
                errorDiv.style.display = 'block';
                errorDiv.textContent = errors.join('; ');
                return;
            }
            errorDiv.style.display = 'none';

            let users = JSON.parse(localStorage.getItem('korochki_users') || '[]');
            if (users.find(u => u.login === login)) {
                errorDiv.style.display = 'block';
                errorDiv.textContent = 'Пользователь с таким логином уже существует.';
                return;
            }
            users.push({ login, password, fio, phone, email });
            localStorage.setItem('korochki_users', JSON.stringify(users));
            alert('Регистрация успешна! Теперь войдите.');
            window.location.href = 'login.html';
        };
    }

    // ===== СТРАНИЦА: login.html =====
    let loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.onsubmit = function(e) {
            e.preventDefault();
            let login = document.getElementById('loginUser').value.trim();
            let password = document.getElementById('loginPass').value;
            let errorDiv = document.getElementById('loginError');

            if (login === ADMIN_LOGIN && password === ADMIN_PASS) {
                sessionStorage.setItem('currentUser', ADMIN_LOGIN);
                updateNav();
                window.location.href = 'admin.html';
                return;
            }
            if (login === TEST_LOGIN && password === TEST_PASS) {
                sessionStorage.setItem('currentUser', TEST_LOGIN);
                updateNav();
                window.location.href = 'zayav.html';
                return;
            }

            let users = JSON.parse(localStorage.getItem('korochki_users') || '[]');
            let user = users.find(u => u.login === login && u.password === password);
            if (user) {
                sessionStorage.setItem('currentUser', login);
                updateNav();
                window.location.href = 'zayav.html';
            } else {
                errorDiv.style.display = 'block';
                errorDiv.textContent = 'Неверный логин или пароль.';
            }
        };
    }

    // ===== СТРАНИЦА: zayav.html =====
    if (document.getElementById('zayavList')) {
        if (!checkAuth()) return;
        renderZayavki();

        let reviewForm = document.getElementById('reviewForm');
        if (reviewForm) {
            reviewForm.onsubmit = function(e) {
                e.preventDefault();
                let text = document.getElementById('reviewText').value.trim();
                let msg = document.getElementById('reviewSuccess');
                if (text) {
                    let user = sessionStorage.getItem('currentUser');
                    if (user) {
                        addReview(user, text);
                    }
                    msg.style.display = 'block';
                    msg.textContent = 'Спасибо за ваш отзыв!';
                    document.getElementById('reviewText').value = '';
                } else {
                    msg.style.display = 'block';
                    msg.textContent = 'Пожалуйста, напишите отзыв.';
                }
            };
        }
    }

    // ===== СТРАНИЦА: newzayav.html =====
    let newForm = document.getElementById('newZayavForm');
    if (newForm) {
        if (!checkAuth()) return;

        newForm.onsubmit = function(e) {
            e.preventDefault();
            let course = document.getElementById('zayavCourse').value.trim();
            let date = document.getElementById('zayavDate').value;
            let payment = document.getElementById('zayavPayment').value;
            let errorDiv = document.getElementById('newZayavError');

            if (!course || !date) {
                errorDiv.style.display = 'block';
                errorDiv.textContent = 'Заполните все поля.';
                return;
            }
            errorDiv.style.display = 'none';

            let user = sessionStorage.getItem('currentUser');
            if (!user) {
                alert('Вы не авторизованы.');
                window.location.href = 'login.html';
                return;
            }
            addApp(user, course, date, payment);
            alert('Заявка создана! Статус: Новая');
            window.location.href = 'zayav.html';
        };
    }

    // ===== СТРАНИЦА: admin.html =====
    if (document.getElementById('adminTableBody')) {
        let adminLoginForm = document.getElementById('adminLoginForm');
        if (adminLoginForm) {
            adminLoginForm.onsubmit = function(e) {
                e.preventDefault();
                let user = document.getElementById('adminUser').value.trim();
                let pass = document.getElementById('adminPass').value;
                let errorEl = document.getElementById('adminLoginError');

                if (user === ADMIN_LOGIN && pass === ADMIN_PASS) {
                    sessionStorage.setItem('currentUser', ADMIN_LOGIN);
                    updateNav();
                    errorEl.style.display = 'none';
                    document.getElementById('adminLoginBlock').style.display = 'none';
                    document.getElementById('adminPanel').style.display = 'block';
                    renderAdmin();
                    renderAdminReviews();
                } else {
                    errorEl.style.display = 'block';
                    errorEl.textContent = 'Неверный логин или пароль. Используйте Admin / KorokNET';
                }
            };
        }

        let user = sessionStorage.getItem('currentUser');
        if (user === ADMIN_LOGIN) {
            document.getElementById('adminLoginBlock').style.display = 'none';
            document.getElementById('adminPanel').style.display = 'block';
            renderAdmin();
            renderAdminReviews();
        }

        document.addEventListener('change', function(e) {
            if (e.target.classList.contains('status-select')) {
                let id = parseInt(e.target.dataset.id);
                let newStatus = e.target.value;
                if (changeStatus(id, newStatus)) {
                    renderAdmin();
                    renderAdminReviews();
                }
            }
        });
    }
});

// ===== ГЛОБАЛЬНЫЕ ФУНКЦИИ =====
window.changeStatus = function(id, newStatus) {
    if (changeStatus(id, newStatus)) {
        let el = document.getElementById('status_' + id);
        if (el) {
            el.textContent = newStatus;
            let statusMap = {
                'Новая': 'new',
                'Идет обучение': 'active',
                'Обучение завершено': 'done'
            };
            el.className = 'status ' + (statusMap[newStatus] || 'new');
        }
        let select = document.querySelector(`.status-select[data-id="${id}"]`);
        if (select) select.value = newStatus;
    }
};

window.adminLogout = function() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'login.html';
};
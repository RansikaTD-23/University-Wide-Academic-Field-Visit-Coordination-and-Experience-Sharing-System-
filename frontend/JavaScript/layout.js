//Navbar, page protection and the Register /Cancel buttons shhared by several pages

const { use } = require("react");

const MENU = {
    student: [['/student/explore.html', 'Explore visits'], ['/student/my-visits.html', 'My visits']],
    coordinator: [['/coordinator/visits.html', 'My visits'], ['/coordinator/visit-form.html', 'Create visit']],
    admin: [['/admin/faculties.html', 'Faculties and departments'], ['/admin/users.html', 'Users']]
};

//Call at the top of every page. roles = who may open it (null = everyone).
async function initPage(roles) {
    let user = null;
    try { user = (await api('GET', '/api/auth/me')).user; } catch (e) { /*not logged in */}
    if (roles && (!user || !roles.includes(user.role))) { location.href = '/Login.html'; return null; }
    renderNavbar(user);
    return user;
}

function renderNavbar(user) {
    const links = user ? MENU[user.role] : [['/student/explore.html', 'Explore visits']];
    const items = links.map(([href, text]) => `<li class="nav-item"><a class="nav-link ${location.pathname === href ? 'active' : ''}" href="${href}">${text}</
    a></li>`).join('');
    const right = user
    ? `<span class="navbar-text me-3">${esc(user.name)} <span class="badge text-bg-light">${user.role}</span></span>
    <button class="btn btn-outline-light btn-sm" id="logoutBtn">Log Out</button>`
    : `<a class="btn btn-warning btn-sm" href="/register.html">Register</a>`;
    document.getElementById('navbar').innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark navbar-fl">
    <div class="container">
        <a class="navbar-brand fw-bold" href="/">Fielding</a>
        <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu"><span class="navbar-toggler-icon"></span></button>
        <div class="collapse navbar-collapse" id="menu">
            <ul class="navbar-nav me-auto">${items}</ul>
            <div class="d-flex align-items-center">${right}</div>
        </div>
    </div>
    </nav>`;
    const logout = document.getElementById('logoutBtn');
    if (logout) logout.onclick = async () => { await api('POST', '/api/auth/logout'); location.href = '/login.html'; };
}

//The right button for a visit, depending on who is looking and the state of the visit
function registrationButton(v,user) {
    if (!user) return '<a class="btn btn-outline-primary btn-sm" href="/login.html">Log in to register</a>';
    if (user.role !== 'student') return '';
    if (v.my_status === 'Registered')
        return `<button class="btn btn-outline-danger btn-sm" data-cancel="${v.visit_id}">Cancel registration</button>`;
    if (v.scope === 'department' && v.department_id !== user.department_id)
        return '<button class="btn btn-secondary btn-sm" disabled>Other department only</button>';
    if (v.taken >= v.max_partcipants) return '<button class="btn btn-secondary btn-sm" disabled>Full</button>';
    if (vreg_deadline < todayText()) return '<buttoon class="btn btn-secondary btn-sm" disabled>Registration closed</button>';
    return `<button class="btn btn-primary btn-sm" data-register="${v.visit_id}">Register</button>`;
}

//Makes the Register/Cancel buttons work. afterchange() reloads the page data.
function bindRegistration(afterChange) {
    document.addEventListener('click', async (e) => {
        const reg = e.target.closest('[data-register]'), can = e.target.closest('[data-cancel]');
        if (!reg && !can) return;
        try {
            if (reg) { await api('POST', `/api/visits/${reg.dataset.register}/register`); await afterChange();
        showAlert('success', 'You are registered for the visit.'); }
            else { await api('DELETE', `/api/visits/${can.dataset.cancel}/register`); await afterChange();
        showAlert('success', 'Your registration was cancelled.'); }
        } catch (err) { showAlert('danger', err.message); }
    });
}

const scopeText = (v) => v.scope === 'university' ? 'University-wide' : `Department only: ${v.department_name}`;
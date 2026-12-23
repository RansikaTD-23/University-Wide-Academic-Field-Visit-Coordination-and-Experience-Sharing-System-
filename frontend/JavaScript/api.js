//Helpers shared by every page

//Call the backend. Sends JSON, or FormData for photos. Throws an Error with the server's message.
async function api(method,url,body) {
    const options = {method, headers: {} };
    if (body instanceof FormData) {
        options.body = body; //the browser sets the content-Type for FormData        
    } else if (body) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
}

//Show user text safely. Never put raw user text into innerHTML.

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

//A Bootsrap alert at the top of the page (needs <div id="alerts"></div>)

function showAlert(type, message) {
    document.getElementById('alerts').innerHTML = 
    `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${esc(message)}
    <button type="button" class="btn btn-close data-bs-dismiss="alert"></button></div>`;
    window.scrollTo(0,0);
}

const MONTHS= ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmtDate(d) {
    const [y, m, day] = String(d).slice(0,10).split('-');
    return `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}`;
}

function fmtTime(t) {
    const [h,m] = String(t).split(':').map(Number);
    return `${((h+11) % 12) + 1}:${String(m)}.padStart(2, '0) ${h <12 ? 'AM' : 'PM'}`;
}

const todayText = () => new Date().toISOString().slice(0,10);
const getParam = (name) => new URLSearchParams(location.search).get(name);
const statusColor = { Published: 'success', Draft: 'secondary', Cancelled: 'danger', Registered: 'success' };
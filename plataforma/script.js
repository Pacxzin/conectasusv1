// script.js (VERSÃO FINAL LIMPA)

document.addEventListener('DOMContentLoaded', () => {
    const userNameElement = document.getElementById('userNameDisplay');
    if (userNameElement) {
        userNameElement.textContent = localStorage.getItem('conectasusUserName') || "Usuário";
    }

    async function loadTable(endpoint, tableId, renderFunction) {
        const tableBody = document.querySelector(`#${tableId} tbody`);
        if (!tableBody) return;
        try {
            const response = await fetch(`http://localhost:3000/api/${endpoint}`);
            const data = await response.json();
            tableBody.innerHTML = '';
            data.forEach(item => renderFunction(tableBody, item));
        } catch (error) {
            console.error(`Falha ao carregar ${endpoint}`, error);
            const colSpan = tableBody.parentElement.querySelector('thead tr').childElementCount;
            tableBody.innerHTML = `<tr><td colspan="${colSpan}">Não foi possível carregar os dados.</td></tr>`;
        }
    }

    function renderVacinaRow(tbody, item) {
        const r = tbody.insertRow();
        r.insertCell().textContent = item.vacina;
        r.insertCell().textContent = item.data;
        r.insertCell().textContent = item.dose;
        r.insertCell().textContent = item.status;
    }

        function renderExameRow(tbody, item) {
            const r = tbody.insertRow();
            r.insertCell().textContent = item.exame;
            r.insertCell().textContent = item.data;
            r.insertCell().textContent = item.unidade;
            r.insertCell().textContent = item.status;
            const actionsCell = r.insertCell();
        
            // --- CÓDIGO CORRIGIDO AQUI ---
            if (item.status === 'Disponível') {
                // Agora este botão abrirá o arquivo PDF em uma nova aba do navegador.
                actionsCell.innerHTML = `<button class="btn-secondary" onclick="window.open('resultado_exame.pdf', '_blank')">Ver Resultado</button>`;
            } else {
                actionsCell.innerHTML = `<button class="btn-disabled" disabled>Indisponível</button>`;
            }
        }

    function renderHistoricoRow(tbody, item) {
        const r = tbody.insertRow();
        r.insertCell().textContent = item.data;
        r.insertCell().textContent = item.tipo;
        r.insertCell().textContent = item.descricao;
        r.insertCell().textContent = item.unidade;
        const actionsCell = r.insertCell();
        actionsCell.innerHTML = `<button class="btn-secondary" onclick="window.open('detalhe_historico.pdf', '_blank')">Ver Detalhes</button>`;
    }

    loadTable('vacinas', 'vacinasTable', renderVacinaRow);
    loadTable('exames', 'examesTable', renderExameRow);
    loadTable('historico', 'historicoTable', renderHistoricoRow);

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formMessage = document.getElementById('formMessage');
            formMessage.textContent = 'Mensagem enviada com sucesso! (Simulação)';
            formMessage.style.color = 'green';
            contactForm.reset();
            setTimeout(() => { formMessage.textContent = ''; }, 3000);
        });
    }

    const openModalBtn = document.getElementById('openExamRequestModalBtn');
    const examRequestModal = document.getElementById('examRequestModal');
    const closeModalBtn = examRequestModal?.querySelector('.close-button');
    if (openModalBtn) openModalBtn.addEventListener('click', () => examRequestModal.style.display = 'flex');
    if (closeModalBtn) closeModalBtn.addEventListener('click', () => examRequestModal.style.display = 'none');
    if (examRequestModal) window.addEventListener('click', e => { if (e.target === examRequestModal) examRequestModal.style.display = 'none'; });

    const examRequestForm = document.getElementById('examRequestForm');
    if (examRequestForm) {
        examRequestForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const examType = document.getElementById('examType').value;
            const preferredDate = document.getElementById('preferredDate').value;
            
            await fetch('http://localhost:3000/api/solicitar-exame', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ examType, preferredDate })
            });

            const formMessage = document.getElementById('examFormMessage');
            formMessage.textContent = 'Solicitação enviada com sucesso!';
            formMessage.style.color = 'green';
            
            setTimeout(() => {
                examRequestModal.style.display = 'none';
                examRequestForm.reset();
                formMessage.textContent = '';
                loadTable('exames', 'examesTable', renderExameRow);
            }, 1500);
        });
    }

    const registroForm = document.getElementById('registroForm');
    if (registroForm) registroForm.addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('email').value, password = document.getElementById('password').value, msgEl = document.getElementById('formMessage');
        msgEl.textContent = 'Registrando...';
        const response = await fetch('http://localhost:3000/api/registro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
        const result = await response.json();
        if (!response.ok) { msgEl.textContent = result.message; return; }
        msgEl.textContent = result.message + ' Redirecionando...';
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
    });

    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('email').value, password = document.getElementById('password').value, msgEl = document.getElementById('formMessage');
        msgEl.textContent = 'Entrando...';
        const response = await fetch('http://localhost:3000/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
        const result = await response.json();
        if (!response.ok) { msgEl.textContent = result.message; return; }
        localStorage.setItem('conectasusUserName', result.user.email);
        msgEl.textContent = result.message;
        setTimeout(() => { window.location.href = 'index.html'; }, 1000);
    });
});

function exportTableToPDF(tableId, filename, columnsToRemove = [], title) {
    const table = document.getElementById(tableId);
    if (!table) {
        console.error(`Tabela com ID "${tableId}" não encontrada.`);
        return;
    }
    const tableClone = table.cloneNode(true);
    if (columnsToRemove.length > 0) {
        const rows = tableClone.querySelectorAll('tr');
        rows.forEach(row => {
            columnsToRemove.sort((a, b) => b - a).forEach(colIndex => {
                if (row.cells[colIndex]) {
                    row.deleteCell(colIndex);
                }
            });
        });
    }
    const printContainer = document.createElement('div');
    const header = document.createElement('h2');
    header.style.textAlign = 'center';
    header.style.marginBottom = '20px';
    header.textContent = title;
    printContainer.appendChild(header);
    printContainer.appendChild(tableClone);
    const opt = {
        margin:       1,
        filename:     `${filename}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().from(printContainer).set(opt).save();
}
// server.js (VERSÃO FINAL SEM PAINEL DO MÉDICO)
const express = require('express');
const cors = require('cors');
const { knex, setupDatabase } = require('./database.js');
const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());

// Esta linha é importante para servir os arquivos HTML, CSS, JS e o PDF
app.use(express.static('public'));

// --- AUTENTICAÇÃO ---
app.post('/api/registro', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email e senha obrigatórios.' });
    if (await knex('usuarios').where({ email }).first()) return res.status(409).json({ message: 'E-mail já em uso.' });
    await knex('usuarios').insert({ email, senha: password });
    res.status(201).json({ message: 'Usuário registrado com sucesso!' });
});
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await knex('usuarios').where({ email }).first();
    if (!user || user.senha !== password) return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
    res.status(200).json({ message: 'Login realizado com sucesso!', user: { email: user.email } });
});

// --- DADOS (GERAL) ---
app.get('/api/vacinas', async (req, res) => { res.json(await knex('vacinas').select('*')); });
app.get('/api/exames', async (req, res) => { res.json(await knex('exames').select('*')); });
app.get('/api/historico', async (req, res) => { res.json(await knex('historico').select('*')); });

app.post('/api/solitar-exame', async (req, res) => {
    const { examType, preferredDate } = req.body;
    let formattedDate = '-';
    if (preferredDate) {
        const [year, month, day] = preferredDate.split('-');
        formattedDate = `${day}/${month}/${year}`;
    }
    await knex('exames').insert({
        exame: examType, data: formattedDate, unidade: '-', status: 'Solicitado'
    });
    res.status(201).json({ message: 'Solicitação de exame criada!' });
});

async function startServer() {
    await setupDatabase();
    app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
}
startServer();
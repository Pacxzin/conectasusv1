// database.js (VERSÃO FINAL CORRIGIDA)

const knex = require('knex')({
    client: 'sqlite3',
    connection: {
        filename: './conectasus.db'
    },
    useNullAsDefault: true
});

async function createTableIfNotExists(tableName, tableBuilder, initialData = null) {
    const tableExists = await knex.schema.hasTable(tableName);
    if (!tableExists) {
        console.log(`Criando tabela ${tableName}...`);
        await knex.schema.createTable(tableName, tableBuilder);
        if (initialData) {
            await knex(tableName).insert(initialData);
        }
    }
}

async function setupDatabase() {
    await createTableIfNotExists('usuarios', table => {
        table.increments('id').primary();
        table.string('email').notNullable().unique();
        table.string('senha').notNullable();
    });

    await createTableIfNotExists('vacinas', table => {
        table.increments('id').primary(); table.string('vacina'); table.string('data'); table.string('dose'); table.string('status');
    }, [
        { vacina: 'COVID-19', data: '15/08/2023', dose: '2ª Dose', status: 'Concluída' },
        { vacina: 'Febre Amarela', data: '10/03/2020', dose: 'Única', status: 'Concluída' }
    ]);

    await createTableIfNotExists('exames', table => {
        table.increments('id').primary(); table.string('exame'); table.string('data'); table.string('unidade'); table.string('status');
    }, [
        { id: 1, exame: 'Hemograma Completo', data: '12/04/2025', unidade: 'UBS Central', status: 'Disponível' },
        { id: 2, exame: 'Colesterol Total', data: '-', unidade: '-', status: 'Em análise' }
    ]);

    await createTableIfNotExists('historico', table => {
        table.increments('id').primary(); table.string('data'); table.string('tipo'); table.string('descricao'); table.string('unidade');
    }, [
        { data: '12/04/2025', tipo: 'Consulta', descricao: 'Cardiologia - Rotina', unidade: 'UBS Central' },
        { data: '15/11/2024', tipo: 'Procedimento', descricao: 'Sutura', unidade: 'Pronto Socorro' }
    ]);
}

module.exports = { knex, setupDatabase };
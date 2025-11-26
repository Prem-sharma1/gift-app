const { Client } = require('pg');

const passwords = [
    'postgres',
    'password',
    'admin',
    'root',
    '123456',
    ''
];

async function testConnection() {
    for (const password of passwords) {
        console.log(`Testing password: '${password}'...`);
        const client = new Client({
            user: 'postgres',
            host: 'localhost',
            database: 'postgres', // Connect to default db first
            password: password,
            port: 5432,
        });

        try {
            await client.connect();
            console.log(`SUCCESS! Password is: '${password}'`);
            await client.end();
            return;
        } catch (err) {
            console.log(`Failed: ${err.message}`);
        }
    }
    console.log('All common passwords failed.');
}

testConnection();

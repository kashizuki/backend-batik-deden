import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;
const pool = new Pool({
     user: process.env.PGUSER,
     host: process.env.PGHOST,
     database: process.env.PGDATABASE,
     password: process.env.PGPASSWORD,
     port: process.env.PGPORT,
});

pool.connect().then((client) => {
    console.log(`Database sukses terhubung`);
    client.release();
}).catch((err) => {
    console.error( `Database gagal terhubung:`, err.message); // sudah diperbaiki typo messasge
});

export default pool;
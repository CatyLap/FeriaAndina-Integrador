// Crea la base si no existe y carga database/schema.sql + database/seed.sql.
// Uso: npm run db:reset   (BORRA todos los datos de la base de DATABASE_URL)
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const carpetaDatabase = new URL('../../database/', import.meta.url);

export async function resetearBase(url: string): Promise<void> {
  const direccion = new URL(url);
  const nombreBase = decodeURIComponent(direccion.pathname.slice(1));

  // 1. Conectarse a la base "postgres" para crear la nuestra si falta.
  const admin = new URL(url);
  admin.pathname = '/postgres';
  const clienteAdmin = new pg.Client({ connectionString: admin.toString() });
  await clienteAdmin.connect();
  const { rowCount } = await clienteAdmin.query('SELECT 1 FROM pg_database WHERE datname = $1', [nombreBase]);
  if (rowCount === 0) {
    await clienteAdmin.query(`CREATE DATABASE "${nombreBase.replaceAll('"', '')}"`);
    console.log(`Base ${nombreBase} creada`);
  }
  await clienteAdmin.end();

  // 2. Cargar schema y seed.
  const schema = await readFile(new URL('schema.sql', carpetaDatabase), 'utf8');
  const seed = await readFile(new URL('seed.sql', carpetaDatabase), 'utf8');
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  await cliente.query(schema);
  await cliente.query(seed);
  await cliente.end();
}

// Si se ejecuta directo (npm run db:reset), no cuando lo importa un test.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('Falta DATABASE_URL. Copiá .env.example como .env y completalo.');
    process.exit(1);
  }
  resetearBase(url)
    .then(() => console.log('Listo: tablas creadas y datos de prueba cargados'))
    .catch((error: unknown) => {
      console.error('No se pudo resetear la base:', error instanceof Error ? error.message : error);
      process.exit(1);
    });
}

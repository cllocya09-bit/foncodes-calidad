/**
 * Arranca la API con datos EN MEMORIA (sin MySQL) para pruebas de carga.
 * Así JMeter nunca toca la base de datos real.
 * Uso: npx tsx jmeter/api-memoria.ts   (puerto 3199 por defecto; JMETER_PORT lo cambia)
 */
import { createSeed } from '../src/gestion/seed';
import { createApp } from '../server/app';
import { MemoryRepo } from '../server/memoryRepo';

const port = Number(process.env.JMETER_PORT ?? 3199);
const app = createApp(new MemoryRepo(createSeed(new Date(2026, 9, 22))), { allowReset: true });
app.listen(port, () => console.log(`API en memoria lista en http://localhost:${port}`));

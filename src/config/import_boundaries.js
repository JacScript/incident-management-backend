import fs from 'fs';
import { Pool } from 'pg';

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'IncidentManagement',
  password: 'kenny001',
  port: 5432,
});

const geojson = JSON.parse(fs.readFileSync('../../assets/wards.geojson', 'utf8'));

async function main() { 
  for (const feature of geojson.features) {
    const name = feature.properties.ADM3_EN;
    const geometry = JSON.stringify(feature.geometry);

    await pool.query(
      `INSERT INTO boundaries (name, geom)
       VALUES ($1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326))`,
      [name, geometry]
    );
  }
  console.log('Import completed.');
  await pool.end();
}

main().catch(err => console.error(err)); 
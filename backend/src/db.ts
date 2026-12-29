import pg from "pg";

// devolve DATE como texto ("2027-01-15"), sem conversão de fuso
pg.types.setTypeParser(1082, (v) => v);

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
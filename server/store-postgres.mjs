// Banco Postgres (usado na Upbase). Variável: DATABASE_URL. Cria as tabelas sozinho.
import pg from "pg";

export default async function () {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
  await pool.query(`
    create table if not exists settings (name text primary key, value text not null);
    create table if not exists users (id uuid primary key, email text unique not null, name text, hash text);
    create table if not exists tracker_data (
      user_id uuid not null references users(id) on delete cascade,
      part text not null,
      data jsonb not null,
      updated_at timestamptz not null default now(),
      primary key (user_id, part)
    );`);
  const rows = async (sql, args) => (await pool.query(sql, args)).rows;
  const one = async (sql, args) => (await rows(sql, args))[0] || null;
  return {
    getSecret: async fresh => {
      await pool.query("insert into settings (name,value) values ('auth_secret',$1) on conflict (name) do nothing", [fresh]);
      return (await one("select value from settings where name = 'auth_secret'")).value;
    },
    getUserByEmail: e => one("select * from users where email = $1", [e]),
    getUserById: id => one("select * from users where id = $1", [id]),
    createUser: async u => { await pool.query("insert into users (id,email,name,hash) values ($1,$2,$3,$4)", [u.id, u.email, u.name || "", u.hash || null]); return u; },
    getStamps: async id => Object.fromEntries((await rows("select part, updated_at from tracker_data where user_id = $1", [id])).map(r => [r.part, r.updated_at.toISOString()])),
    getPart: async (id, part) => { const r = await one("select data, updated_at from tracker_data where user_id = $1 and part = $2", [id, part]); return r ? { data: r.data, updated_at: r.updated_at.toISOString() } : null; },
    putPart: async (id, part, data) => {
      // milissegundos inteiros, para a data voltar igual quando for lida
      const at = new Date().toISOString();
      await pool.query("insert into tracker_data (user_id,part,data,updated_at) values ($1,$2,$3,$4) on conflict (user_id,part) do update set data=$3, updated_at=$4", [id, part, JSON.stringify(data), at]);
      return at;
    }
  };
}

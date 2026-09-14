import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "inventario_a_la_mano",
  port: 3306,
});

export default pool;
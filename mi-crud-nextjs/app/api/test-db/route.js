import pool from "@/lib/mysql";

export async function GET() {
  try {
    const [rows] = await pool.query("SELECT 1 AS conectado");

    return Response.json({
      mensaje: "Conexión exitosa con MySQL",
      resultado: rows,
    });
  } catch (error) {
    return Response.json(
      {
        mensaje: "Error al conectar con MySQL",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
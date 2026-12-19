import express, { Request, Response } from "express";
import cors from "cors";
import { pool } from "./db";
import { ReservaService } from "./services/reserva.service";

export const app = express();
app.use(cors());
app.use(express.json());

const reservaService = new ReservaService();

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "reservas-api" });
});

app.get("/api/medicos", async (_req: Request, res: Response) => {
  const result = await pool.query(
    "SELECT id, nombre, especialidad, cupos_disponibles FROM medicos ORDER BY id"
  );
  res.json(result.rows);
});

app.post("/api/reservas", async (req: Request, res: Response) => {
  const { pacienteDni, medicoId, fecha } = req.body;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const medicoRes = await client.query(
      "SELECT id, cupos_disponibles FROM medicos WHERE id = $1 FOR UPDATE",
      [medicoId]
    );

    if (medicoRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Médico no encontrado." });
    }

    const cuposActuales = Number(medicoRes.rows[0].cupos_disponibles);

    const validacion = reservaService.reservar({
      pacienteDni: String(pacienteDni ?? ""),
      medicoId: Number(medicoId),
      fecha: String(fecha ?? ""),
      cuposDisponibles: cuposActuales,
    });

    await client.query(
      "UPDATE medicos SET cupos_disponibles = $1 WHERE id = $2",
      [validacion.cuposRestantes, medicoId]
    );

    const insertRes = await client.query(
      `INSERT INTO reservas (paciente_dni, medico_id, fecha)
       VALUES ($1, $2, $3)
       RETURNING id, paciente_dni, medico_id, fecha, estado`,
      [pacienteDni, medicoId, fecha]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      mensaje: validacion.mensaje,
      cuposRestantes: validacion.cuposRestantes,
      reserva: insertRes.rows[0],
    });
  } catch (err: unknown) {
    await client.query("ROLLBACK");
    const mensaje = err instanceof Error ? err.message : "Error interno del servidor";
    return res.status(400).json({ error: mensaje });
  } finally {
    client.release();
  }
});
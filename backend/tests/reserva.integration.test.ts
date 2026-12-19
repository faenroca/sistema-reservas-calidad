import request from "supertest";
import { app } from "../src/app";
import { initDb, pool } from "../src/db";

describe("API Reservas - Pruebas de Integración (PI-01 a PI-03)", () => {
  let medicoId: number;

  beforeAll(async () => {
    await initDb();
    await pool.query("DELETE FROM reservas");
    await pool.query("DELETE FROM medicos");

    const res = await pool.query(
      `INSERT INTO medicos (nombre, especialidad, cupos_disponibles)
       VALUES ('Dra. Ana Torres', 'Medicina General', 2)
       RETURNING id`
    );
    medicoId = res.rows[0].id;
  });

  afterAll(async () => {
    await pool.end();
  });

  test("PI-01: POST /api/reservas registra la cita y disminuye el cupo en 1", async () => {
    const res = await request(app).post("/api/reservas").send({
      pacienteDni: "72345678",
      medicoId,
      fecha: "2026-12-20",
    });

    expect(res.status).toBe(201);
    expect(res.body.cuposRestantes).toBe(1);
    expect(res.body.reserva.paciente_dni).toBe("72345678");

    const checkMedico = await pool.query(
      "SELECT cupos_disponibles FROM medicos WHERE id = $1",
      [medicoId]
    );
    expect(Number(checkMedico.rows[0].cupos_disponibles)).toBe(1);
  });

  test("PI-02: POST /api/reservas rechaza DNI inválido y no descuenta cupo", async () => {
    const res = await request(app).post("/api/reservas").send({
      pacienteDni: "123",
      medicoId,
      fecha: "2026-12-20",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/8 dígitos/);

    const checkMedico = await pool.query(
      "SELECT cupos_disponibles FROM medicos WHERE id = $1",
      [medicoId]
    );
    expect(Number(checkMedico.rows[0].cupos_disponibles)).toBe(1);
  });

  test("PI-03: POST /api/reservas retorna 404 si el médico no existe", async () => {
    const res = await request(app).post("/api/reservas").send({
      pacienteDni: "72345678",
      medicoId: 99999,
      fecha: "2026-12-20",
    });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Médico no encontrado.");
  });
});
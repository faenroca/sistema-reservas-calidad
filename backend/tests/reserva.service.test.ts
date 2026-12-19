import { ReservaService } from "../src/services/reserva.service";

describe("ReservaService - Pruebas Unitarias (PU-01 a PU-05)", () => {
  const reservaService = new ReservaService();

  test("PU-01: Debe rechazar la reserva cuando cuposDisponibles es 0 (valor límite)", () => {
    expect(() =>
      reservaService.reservar({
        pacienteDni: "72345678",
        medicoId: 1,
        fecha: "2026-12-20",
        cuposDisponibles: 0,
      })
    ).toThrow("No hay cupos disponibles para esta cita.");
  });

  test("PU-02: Debe registrar la reserva y disminuir el cupo en 1 cuando hay disponibilidad", () => {
    const resultado = reservaService.reservar({
      pacienteDni: "72345678",
      medicoId: 1,
      fecha: "2026-12-20",
      cuposDisponibles: 5,
    });

    expect(resultado.exito).toBe(true);
    expect(resultado.cuposRestantes).toBe(4);
  });

  test("PU-03: Debe rechazar la reserva si el DNI no tiene 8 dígitos", () => {
    expect(() =>
      reservaService.reservar({
        pacienteDni: "1234",
        medicoId: 1,
        fecha: "2026-12-20",
        cuposDisponibles: 3,
      })
    ).toThrow("El DNI debe tener exactamente 8 dígitos numéricos.");
  });

  test("PU-04: Debe aceptar un DNI válido con espacios al inicio o al final (.trim())", () => {
    const resultado = reservaService.reservar({
      pacienteDni: "  72345678  ",
      medicoId: 1,
      fecha: "2026-12-20",
      cuposDisponibles: 2,
    });

    expect(resultado.exito).toBe(true);
    expect(resultado.cuposRestantes).toBe(1);
  });

  test("PU-05: Debe rechazar la reserva si cuposDisponibles es negativo (valor límite)", () => {
    expect(() =>
      reservaService.reservar({
        pacienteDni: "72345678",
        medicoId: 1,
        fecha: "2026-12-20",
        cuposDisponibles: -1,
      })
    ).toThrow("No hay cupos disponibles para esta cita.");
  });
});
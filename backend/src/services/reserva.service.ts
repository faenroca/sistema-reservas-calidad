export interface ReservaInput {
  pacienteDni: string;
  medicoId: number;
  fecha: string;
  cuposDisponibles: number;
}

export interface ReservaResultado {
  exito: boolean;
  mensaje: string;
  cuposRestantes: number;
}

export class ReservaService {
  reservar(input: ReservaInput): ReservaResultado {
    const dniLimpio = input.pacienteDni.trim();

    if (!/^\d{8}$/.test(dniLimpio)) {
      throw new Error("El DNI debe tener exactamente 8 dígitos numéricos.");
    }

    if (input.cuposDisponibles <= 0) {
      throw new Error("No hay cupos disponibles para esta cita.");
    }

    return {
      exito: true,
      mensaje: "Reserva registrada correctamente.",
      cuposRestantes: input.cuposDisponibles - 1,
    };
  }
}
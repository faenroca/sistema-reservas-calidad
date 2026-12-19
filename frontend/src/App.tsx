import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";

interface Medico {
  id: number;
  nombre: string;
  especialidad: string;
  cupos_disponibles: number;
}

const API_URL = "http://localhost:3001/api";

export function App() {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [pacienteDni, setPacienteDni] = useState("");
  const [medicoId, setMedicoId] = useState<number>(0);
  const [fecha, setFecha] = useState("2026-12-20");
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const cargarMedicos = async () => {
    try {
      const res = await fetch(`${API_URL}/medicos`);
      const data: Medico[] = await res.json();
      setMedicos(data);
      if (data.length > 0 && medicoId === 0) {
        setMedicoId(data[0].id);
      }
    } catch {
      setError("No se pudo conectar con el backend en http://localhost:3001");
    }
  };

  useEffect(() => {
    let activo = true;

    const inicializar = async () => {
      try {
        const res = await fetch(`${API_URL}/medicos`);
        const data: Medico[] = await res.json();
        if (!activo) return;
        setMedicos(data);
        if (data.length > 0) {
          setMedicoId(data[0].id);
        }
      } catch {
        if (!activo) return;
        setError("No se pudo conectar con el backend en http://localhost:3001");
      }
    };

    void inicializar();

    return () => {
      activo = false;
    };
  }, []);

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje(null);
    setError(null);
    setCargando(true);

    try {
      const res = await fetch(`${API_URL}/reservas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pacienteDni,
          medicoId,
          fecha,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "No se pudo registrar la reserva.");
      } else {
        setMensaje(
          `${data.mensaje} Cupos restantes: ${data.cuposRestantes}.`
        );
        setPacienteDni("");
        await cargarMedicos();
      }
    } catch {
      setError("Error de red al intentar registrar la reserva.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: "40px auto", fontFamily: "sans-serif", padding: 16 }}>
      <h1 style={{ fontSize: "2rem", lineHeight: 1.2, marginBottom: 8 }}>
         Sistema de Reservas Médicas
      </h1>
      <p style={{ color: "#555" }}>
        Proyecto Final - Calidad de Software (API REST + PostgreSQL + Docker)
      </p>

      <section style={{ marginTop: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
        <h2>Nueva Reserva</h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          <label>
            DNI del paciente (8 dígitos):
            <input
              type="text"
              value={pacienteDni}
              onChange={(e) => setPacienteDni(e.target.value)}
              placeholder="Ej: 72345678"
              maxLength={8}
              required
              style={{ display: "block", width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <label>
            Médico:
            <select
              value={medicoId}
              onChange={(e) => setMedicoId(Number(e.target.value))}
              style={{ display: "block", width: "100%", padding: 8, marginTop: 4 }}
            >
              {medicos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} — {m.especialidad} (Cupos: {m.cupos_disponibles})
                </option>
              ))}
            </select>
          </label>

          <label>
            Fecha de cita:
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
              style={{ display: "block", width: "100%", padding: 8, marginTop: 4 }}
            />
          </label>

          <button
            type="submit"
            disabled={cargando || medicos.length === 0}
            style={{
              padding: "10px 16px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            {cargando ? "Registrando..." : "Reservar cita"}
          </button>
        </form>

        {mensaje && (
          <p style={{ marginTop: 12, color: "#15803d", fontWeight: 600 }}>
            {mensaje}
          </p>
        )}
        {error && (
          <p style={{ marginTop: 12, color: "#b91c1c", fontWeight: 600 }}>
            {error}
          </p>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Médicos disponibles</h2>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Médico</th>
              <th style={{ padding: 8 }}>Especialidad</th>
              <th style={{ padding: 8 }}>Cupos</th>
            </tr>
          </thead>
          <tbody>
            {medicos.map((m) => (
              <tr key={m.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{m.nombre}</td>
                <td style={{ padding: 8 }}>{m.especialidad}</td>
                <td style={{ padding: 8 }}>{m.cupos_disponibles}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default App;
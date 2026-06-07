import { useEffect, useState } from "react";
import axios from "axios";
import "./index.css";

function App() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [area, setArea] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPrioridad, setFiltroPrioridad] = useState("Todas");
  const [correoUsuario, setCorreoUsuario] = useState("");
  const [tecnicoAsignado, setTecnicoAsignado] = useState("");

  const API_URL = "https://soporte-tecnico-ia-christye-e8anhae6cqcgdrfg.centralus-01.azurewebsites.net/";

  const listarTickets = async () => {
    try {
      const response = await axios.get(`${API_URL}/tickets`);
      setTickets(response.data);
    } catch (error) {
      console.error("Error al listar tickets:", error);
    }
  };

  const registrarTicket = async () => {
    if (!nombreUsuario || !correoUsuario || !area || !descripcion || !tecnicoAsignado) {
      alert("Complete todos los campos");
      return;
    }

    setCargando(true);

    try {
      await axios.post(`${API_URL}/tickets`, {
        nombre_usuario: nombreUsuario,
        correo_usuario: correoUsuario,
        area: area,
        descripcion: descripcion,
        tecnico_asignado: tecnicoAsignado,
      });

      setNombreUsuario("");
      setArea("");
      setDescripcion("");
      setCorreoUsuario("");
      setTecnicoAsignado("");

      await listarTickets();
    } catch (error) {
      console.error("Error al registrar ticket:", error);
      alert("Error al registrar ticket");
    }

    setCargando(false);
  };

  const cerrarTicket = async (id) => {
    try {
      await axios.put(`${API_URL}/tickets/${id}/cerrar`);
      await listarTickets();
    } catch (error) {
      console.error("Error al cerrar ticket:", error);
    }
  };

  const eliminarTicket = async (id) => {
    const confirmar = confirm("¿Seguro que deseas eliminar este ticket?");

    if (!confirmar) return;

    try {
      await axios.delete(`${API_URL}/tickets/${id}`);
      await listarTickets();
    } catch (error) {
      console.error("Error al eliminar ticket:", error);
    }
  };

  useEffect(() => {
    listarTickets();
  }, []);

  const totalTickets = tickets.length;
  const ticketsPendientes = tickets.filter((t) => t.estado === "Pendiente").length;
  const ticketsCerrados = tickets.filter((t) => t.estado === "Cerrado").length;
  const ticketsAlta = tickets.filter((t) => t.prioridad === "Alta").length;

  const ticketsFiltrados = tickets.filter((ticket) => {
    const cumpleEstado =
      filtroEstado === "Todos" || ticket.estado === filtroEstado;

    const cumplePrioridad =
      filtroPrioridad === "Todas" || ticket.prioridad === filtroPrioridad;

    return cumpleEstado && cumplePrioridad;
  });

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          Sistema Web Inteligente para Soporte Técnico
        </h1>
        <p style={styles.subtitle}>
          Automatización del soporte técnico mediante Inteligencia Artificial y Computación en la Nube
        </p>
      </div>

      <div style={styles.container}>
        <div style={styles.dashboard}>
          <div style={styles.statCard}>
            <h3>Total tickets</h3>
            <p style={styles.statNumber}>{totalTickets}</p>
          </div>

          <div style={styles.statCard}>
            <h3>Pendientes</h3>
            <p style={styles.statNumber}>{ticketsPendientes}</p>
          </div>

          <div style={styles.statCard}>
            <h3>Cerrados</h3>
            <p style={styles.statNumber}>{ticketsCerrados}</p>
          </div>

          <div style={styles.statCard}>
            <h3>Alta prioridad</h3>
            <p style={styles.statNumber}>{ticketsAlta}</p>
          </div>
        </div>
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Registrar incidencia</h2>

          <input
            type="text"
            placeholder="Nombre del usuario"
            value={nombreUsuario}
            onChange={(e) => setNombreUsuario(e.target.value)}
            style={styles.input}
          />

          <input
            type="email"
            placeholder="Correo del usuario"
            value={correoUsuario}
            onChange={(e) => setCorreoUsuario(e.target.value)}
            style={styles.input}
          />

          <input
            type="text"
            placeholder="Área"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            style={styles.input}
          />

          <input
            type="text"
            placeholder="Técnico asignado"
            value={tecnicoAsignado}
            onChange={(e) => setTecnicoAsignado(e.target.value)}
            style={styles.input}
          />

          <textarea
            placeholder="Describa el problema técnico"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows="5"
            style={styles.textarea}
          />

          <button
            onClick={registrarTicket}
            disabled={cargando}
            style={styles.button}
          >
            {cargando ? "Analizando con IA..." : "Registrar ticket"}
          </button>
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Historial de tickets</h2>
          <div style={styles.filters}>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              style={styles.select}
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Cerrado">Cerrados</option>
            </select>

            <select
              value={filtroPrioridad}
              onChange={(e) => setFiltroPrioridad(e.target.value)}
              style={styles.select}
            >
              <option value="Todas">Todas las prioridades</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Baja">Baja</option>
            </select>
          </div>

          {ticketsFiltrados.length === 0 && (
            <p style={styles.empty}>No hay tickets para mostrar.</p>
          )}

          {ticketsFiltrados.map((ticket) => (
            <div key={ticket.id} style={styles.ticket}>
              <div style={styles.ticketHeader}>
                <h3>Ticket #{ticket.id}</h3>
                <span
                  style={{
                    ...styles.estado,
                    backgroundColor:
                      ticket.estado === "Cerrado" ? "#d1fae5" : "#fef3c7",
                    color:
                      ticket.estado === "Cerrado" ? "#065f46" : "#92400e",
                  }}
                >
                  {ticket.estado}
                </span>
              </div>

              <p><strong>Usuario:</strong> {ticket.nombre_usuario}</p>
              <p><strong>Correo:</strong> {ticket.correo_usuario}</p>
              <p><strong>Área:</strong> {ticket.area}</p>
              <p><strong>Descripción:</strong> {ticket.descripcion}</p>
              <p><strong>Categoría:</strong> {ticket.categoria}</p>
              <p><strong>Prioridad:</strong> {ticket.prioridad}</p>
              <p><strong>Técnico asignado:</strong> {ticket.tecnico_asignado}</p>

              <div style={styles.respuesta}>
                <strong>Respuesta sugerida por IA:</strong>
                <p>{ticket.respuesta_ia}</p>
              </div>

              {ticket.estado !== "Cerrado" && (
                <button
                  onClick={() => cerrarTicket(ticket.id)}
                  style={styles.closeButton}
                >
                  Cerrar ticket
                </button>
              )}
              <button
                onClick={() => eliminarTicket(ticket.id)}
                style={styles.deleteButton}
              >
                Eliminar ticket
              </button>
              
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  deleteButton: {
    background: "#6b7280",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "14px",
    marginLeft: "10px",
  },
  filters: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  },

  select: {
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "14px",
  },
  dashboard: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "15px",
    marginBottom: "25px",
  },

  statCard: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    textAlign: "center",
  },

  statNumber: {
    fontSize: "30px",
    fontWeight: "bold",
    color: "#2563eb",
  },
  page: {
    minHeight: "100vh",
    background: "#f4f6f9",
  },
  header: {
    background: "#111827",
    color: "white",
    padding: "30px",
    textAlign: "center",
  },
  title: {
    margin: 0,
    fontSize: "32px",
  },
  subtitle: {
    marginTop: "10px",
    fontSize: "15px",
    color: "#d1d5db",
  },
  container: {
    maxWidth: "1000px",
    margin: "30px auto",
    padding: "0 20px",
  },
  card: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "25px",
  },
  sectionTitle: {
    marginTop: 0,
    color: "#111827",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "15px",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: "15px",
    resize: "vertical",
  },
  button: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "8px",
    fontSize: "15px",
  },
  closeButton: {
    background: "#dc2626",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "14px",
  },
  ticket: {
    border: "1px solid #e5e7eb",
    padding: "18px",
    borderRadius: "10px",
    marginBottom: "15px",
    background: "#fafafa",
  },
  ticketHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  estado: {
    padding: "6px 12px",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "13px",
  },
  respuesta: {
    background: "#eef2ff",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "10px",
    marginBottom: "10px",
  },
  empty: {
    color: "#6b7280",
  },
};

export default App;
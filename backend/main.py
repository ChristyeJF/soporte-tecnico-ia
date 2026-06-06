from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
from database import get_connection
from dotenv import load_dotenv
import os
import json

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-3.5-flash")

class Ticket(BaseModel):
    nombre_usuario: str
    correo_usuario: str
    area: str
    descripcion: str
    tecnico_asignado: str

@app.get("/")
def inicio():
    return {
        "mensaje": "Sistema de Soporte Técnico con IA funcionando correctamente"
    }

@app.post("/tickets")
def crear_ticket(ticket: Ticket):
    prompt = f"""
    Eres un asistente experto en soporte técnico informático.

    Analiza la siguiente incidencia y responde SOLO en formato JSON válido.

    Incidencia:
    Usuario: {ticket.nombre_usuario}
    Área: {ticket.area}
    Descripción: {ticket.descripcion}

    Devuelve este formato:
    {{
        "categoria": "Hardware, Software, Red, Impresora, Sistema, Accesos u Otro",
        "prioridad": "Baja, Media o Alta",
        "respuesta": "Solución recomendada paso a paso"
    }}
    """

    respuesta = model.generate_content(prompt)
    texto_ia = respuesta.text

    try:
        datos_ia = json.loads(texto_ia)
        categoria = datos_ia["categoria"]
        prioridad = datos_ia["prioridad"]
        solucion = datos_ia["respuesta"]
    except:
        categoria = "Otro"
        prioridad = "Media"
        solucion = texto_ia

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO tickets 
        (nombre_usuario, correo_usuario, area, descripcion, categoria, prioridad, respuesta_ia, tecnico_asignado)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id;
    """, (
        ticket.nombre_usuario,
        ticket.correo_usuario,
        ticket.area,
        ticket.descripcion,
        categoria,
        prioridad,
        solucion,
        ticket.tecnico_asignado
    ))

    ticket_id = cursor.fetchone()[0]
    conn.commit()
    cursor.close()
    conn.close()

    return {
        "id": ticket_id,
        "nombre_usuario": ticket.nombre_usuario,
        "area": ticket.area,
        "descripcion": ticket.descripcion,
        "categoria": categoria,
        "prioridad": prioridad,
        "respuesta_ia": solucion,
        "correo_usuario": ticket.correo_usuario,
        "tecnico_asignado": ticket.tecnico_asignado,
        "estado": "Pendiente"
        
    }

@app.get("/tickets")
def listar_tickets():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, nombre_usuario, correo_usuario, area, descripcion, categoria, prioridad, respuesta_ia, tecnico_asignado, estado, fecha
        FROM tickets
        ORDER BY id DESC;
    """)

    filas = cursor.fetchall()

    tickets = []

    for fila in filas:
        tickets.append({
            "id": fila[0],
            "nombre_usuario": fila[1],
            "correo_usuario": fila[2],
            "area": fila[3],
            "descripcion": fila[4],
            "categoria": fila[5],
            "prioridad": fila[6],
            "respuesta_ia": fila[7],
            "tecnico_asignado": fila[8],
            "estado": fila[9],
            "fecha": str(fila[10])
        })

    cursor.close()
    conn.close()

    return tickets

@app.put("/tickets/{ticket_id}/cerrar")
def cerrar_ticket(ticket_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE tickets
        SET estado = 'Cerrado'
        WHERE id = %s;
    """, (ticket_id,))

    conn.commit()
    cursor.close()
    conn.close()

    return {
        "mensaje": "Ticket cerrado correctamente"
    }

@app.delete("/tickets/{ticket_id}")
def eliminar_ticket(ticket_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM tickets
        WHERE id = %s;
    """, (ticket_id,))

    conn.commit()
    cursor.close()
    conn.close()

    return {
        "mensaje": "Ticket eliminado correctamente"
    }
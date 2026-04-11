# Backend del Optimizador de Cortes

Este es el backend oficial para la aplicación del Optimizador de Cortes, construido en base a una arquitectura cliente-servidor profesional y enfocado en la velocidad y escalabilidad.

## Tecnologías Utilizadas

- **Python**: Lenguaje principal.
- **FastAPI**: Framework veloz y moderno para construir APIs con Python 3.8+ basado en pydantic y type hints.
- **PostgreSQL**: Base de datos relacional para persistencia robusta de usuarios y proyectos.
- **SQLAlchemy**: El ORM (Mapeador Objeto-Relacional) para interacciones con la base de datos de manera pythónica.
- **JWT (JSON Web Tokens)**: Implementado para un flujo de inicio de sesión y autenticación seguro.
- **Passlib & Bcrypt**: Para el hashing (cifrado) de las contraseñas.

## Arquitectura

La arquitectura ha sido dividida en diferentes módulos para un mejor mantenimiento:
- `main.py`: Punto de entrada que contiene los Endpoints y configuración CORS.
- `models.py`: Define los modelos abstractos como clases que SQLAlchemy traduce a tablas SQL (`User` y `Project`).
- `schemas.py`: Define los modelos Pydantic útiles para validación, conversiones automáticas e introspección de Swagger.
- `database.py`: Posee la lógica para abrir y proveer la sesión de base de datos a los endpoints a través de un dependency generator.
- `auth.py`: Centraliza todo el manejo de criptografía y generación de tokens JWT.

## Requisitos Previos

- Python 3.9+ instalado en el equipo o servidor.
- Un servidor de PostgreSQL ejecutándose (ya sea en local como servicio nativo, o como contenedor Docker).
- Una base de datos vacía lista para ser utilizada. (Por defecto busca `cortes_db`).

## Pasos para la Inicialización Local

1. **Servidor y Base de datos de PostgreSQL**
   Si no cuentas con PostgreSQL instalado físicamente, puedes aprovechar Docker (si lo posees) para correr una instancia efímera de la base de datos mediante la siguiente instrucción en una terminal:
   ```bash
   docker run --name postgres-cortes -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -e POSTGRES_DB=cortes_db -p 5432:5432 -d postgres
   ```
   > [!NOTE]  
   > Revisa la URL predeterminada utilizada en `database.py`: `postgresql://postgres:postgres@localhost:5432/cortes_db`

2. **Crear su entorno virtual interno de Python (Venv)**
   Es buena idea no instalar en la rama global de la computadora local.
   ```bash
   python -m venv venv
   ```

3. **Activar el Entorno**
   - **En Windows**: `.\venv\Scripts\activate`
   - **En Mac/Linux**: `source venv/bin/activate`

4. **Instalación de requerimientos principales**
   ```bash
   pip install -r requirements.txt
   ```

5. **Lanzar la API**
   Usaremos el proceso de uvicorn y lo recargaremos por defecto durante un entorno de desarrollo.
   ```bash
   uvicorn main:app --reload
   ```

Una vez ejecutado, la API responderá a los llamados de tu cliente React en `http://localhost:8000`. 
Además, la interfaz para pruebas de endpoints puede verse dirigiéndote a: `http://localhost:8000/docs`.

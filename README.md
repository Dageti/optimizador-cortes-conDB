# Optimizador de Cortes (Monorepo)

Aplicación web profesional para el cálculo eficiente, mapa físico de planchas y guardado en la nube de proyectos de cortes de material (melamina, madera, fierro, etc.).

Esta plataforma ha evolucionado desde una solución frontend sencilla a una **Arquitectura Cliente-Servidor robusta**, dividida en dos componentes que se integran a la perfección.

## 🏗 Arquitectura del Monorepo

Este repositorio está dividido en dos grandes dominios, mantenidos juntos para facilitar el desarrollo:

1. **`optimizador-cortes/` (Frontend)**
   - Construido sobre **React.js** y empaquetado con **Vite**.
   - Interfaces oscuras altamente estéticas y responsivas, animadas con TailwindCSS.
   - Envío de peticiones web usando librerías nativas adaptadas a JWT.
   - *Visita el directorio interno para ver su `README` específico sobre cómo instalar paquetes y compilar.*

2. **`backend/` (Servidor API Rest)**
   - Construido enteramente en **Python 3.9+** apoyado sobre **FastAPI**.
   - Integra un sistema de autenticación de seguridad alta, con contraseñas encriptadas mediante `pbkdf2_sha256` y sesiones basadas en **JSON Web Tokens (JWT)**.
   - Usa **SQLAlchemy** para manejar una persistencia segura de usuarios e historiales de cálculo directo en **PostgreSQL**.
   - *Visita el directorio interno para ver cómo inicializar el entorno virtual de Python.*

---

## 🚀 Despliegue Local Rápido

Para hacer funcionar la aplicación completa en tiempo real dentro de un entorno de pruebas, asegúrate de utilizar dos terminales distintas.

### 1. Iniciar la Base de Datos y Backend
Asegúrate de configurar previamente el archivo `.env` vacío dentro de tu carpeta `backend`. Deberás usar PostgreSQL localmente.

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
*Tu servidor de API en Python escuchará internamente en: `http://localhost:8000`*


### 2. Iniciar el Frontend
En otra ventana de consola, levanta el cliente visual de React.
```bash
cd optimizador-cortes
npm install
npm run dev
```
*Vite empaquetará el proyecto al vuelo y estará disponible comúnmente en: `http://localhost:5173`*

---

## ✨ Características Principales
- **Sistema de Cuentas:** Solo los usuarios activos y autentificados a través de un token JWT pueden guardar y accesar a su portafolio de proyectos, imposibilitando fugas de información.
- **Eficiencia Espacial Cero Residuos:** Basado en avanzados algoritmos recursivos 2D.
- **Validaciones:** Controles anti-bloqueo y gestión amigable con alertas por piezas erróneas.
- **Exportación en la Nube:** Extracción masiva a `.xlsx` luego de su procesamiento o recarga remota.

---
> [!NOTE]  
> Si estabas buscando la vieja versión servida por GitHub Pages que operaba por localStorage. Aún se encuentra documentada en el FrontEnd estático previamente generado. Esta versión actual requiere siempre de que ejecutes y alojes el código Python backend.

# Optimizador de Cortes

Bienvenido a la aplicación frontend para el cálculo rápido y altamente eficiente de mapas de cortes físicos de tableros/planchas de melamina, madera, etc.

## Novedades

Recientemente nos hemos movido a una arquitectura cliente-servidor formal.
Encontrarás un código base moderno en React donde se incluyen:
1. Peticiones e interacción asíncrona mediante el API Rest (FastAPI y PostgreSQL situado en la carpeta raíz `backend/`).
2. Interfaz de `Login` estética para proteger las operaciones contra cambios no solicitados.
3. Componentes enriquecidos con animaciones sutiles.

## Corriendo la Aplicación

Asegúrate de que estás situado en este directorio (`optimizador-cortes`) y abre la terminal:
1. Realiza un paso de seguridad para restaurar e instalar paquetes desde package-lock.json:
   ```bash
   npm install
   ```
2. Despliega el servidor de servidor para ver este frontend.
   ```bash
   npm run dev
   ```

Al compilar observarás comúnmente la visualización en `http://localhost:5173`. Recuerda que para tener completa funcionabilidad (Cargar/Guardar proyectos o Registro/Autenticacion), **el servidor de Python que ubicaste en la carpeta `backend/` deberá ejecutarse simultáneamente**. 

> [!IMPORTANT]  
> Mantén la consola del frontend y backend en ventanas separadas.

## Exportaciones
Si has calculado todo el proyecto a cabalidad observarás que te entrega una lista de visualización gráfica, así como un valioso sumario de eficiencia (número de tableros totales que vas a necesitar al final de tu proyecto junto a un calculo del % de desperdicio del material total).
Puedes descargar dichas estimaciones a `.xlsx` dándole uso a "Exportar a Excel" mediante la poderosa librería de exportaciones (`xlsx`).

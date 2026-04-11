import { useState, useEffect } from 'react';
import { Trash2, Plus, ArrowLeft, Save, LayoutGrid, Download, LogOut, Loader2 } from "lucide-react";
import * as XLSX from 'xlsx';
import Auth from './components/Auth';
import { getProyectos, crearProyecto, actualizarProyecto, eliminarProyecto } from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [trabajos, setTrabajos] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [vista, setVista] = useState('lista');
  const [trabajoActual, setTrabajoActual] = useState({
    id: null, nombre: '', planchaAncho: 244, planchaAlto: 122, margen: 0.5, cortes: [], resultados: null
  });

  // Comprobar si ya hay una sesión al cargar
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('username');
    if (token) {
      setIsAuthenticated(true);
      if (savedUser) setUsername(savedUser);
    }
  }, []);

  // Cargar proyectos cuando el usuario esté autenticado
  useEffect(() => {
    if (isAuthenticated) {
      cargarProyectos();
    }
  }, [isAuthenticated]);

  const cargarProyectos = async () => {
    setLoading(true);
    try {
      const data = await getProyectos();
      setTrabajos(data);
    } catch (error) {
      console.error(error);
      if(error.message.includes('401') || error.message.includes('No se pudo validar')) {
        handleLogout();
      } else {
        alert("Error al cargar los proyectos desde el servidor.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setIsAuthenticated(false);
    setTrabajos([]);
    setVista('lista');
  };

  class Nodo {
    constructor(x, y, w, h) {
      this.x = x; this.y = y; this.w = w; this.h = h;
      this.usado = false;
      this.derecha = null;
      this.abajo = null;
    }
  }

  const buscarNodo = (nodoRaiz, w, h) => {
    if (nodoRaiz.usado) {
      let nodo = buscarNodo(nodoRaiz.derecha, w, h);
      if (nodo) return nodo;
      return buscarNodo(nodoRaiz.abajo, w, h);
    } else if (w <= nodoRaiz.w && h <= nodoRaiz.h) return nodoRaiz;
    return null;
  };

  const dividirNodo = (nodo, w, h) => {
    nodo.usado = true;
    nodo.abajo = new Nodo(nodo.x, nodo.y + h, nodo.w, nodo.h - h);
    nodo.derecha = new Nodo(nodo.x + w, nodo.y, nodo.w - w, h);
    return nodo;
  };

  const calcularResultadosFisicos = () => {
    const pW = parseFloat(trabajoActual.planchaAncho);
    const pH = parseFloat(trabajoActual.planchaAlto);
    const margen = parseFloat(trabajoActual.margen) || 0;

    if (!pW || !pH) return alert("Ingresa las dimensiones de la plancha base.");
    if (trabajoActual.cortes.length === 0) return alert("Agrega al menos una pieza.");

    let piezasAcomodar = [];

    // Validación de dimensiones antes de expandir el arreglo
    for (let index = 0; index < trabajoActual.cortes.length; index++) {
      const corte = trabajoActual.cortes[index];
      if (!corte.ancho || !corte.alto || !corte.cantidad) continue;

      const wOriginal = parseFloat(corte.ancho);
      const hOriginal = parseFloat(corte.alto);
      const w = wOriginal + margen;
      const h = hOriginal + margen;

      if ((w > pW || h > pH) && (w > pH || h > pW)) {
        return alert(`La pieza de ${wOriginal}x${hOriginal} (con margen) excede la plancha.`);
      }

      const cantidadCorte = parseInt(corte.cantidad);
      if (cantidadCorte <= 0 || isNaN(cantidadCorte) || wOriginal <= 0 || hOriginal <= 0) {
        return alert(`La pieza en la fila ${index + 1} tiene dimensiones o cantidades inválidas (cero o negativas).`);
      }
      if (cantidadCorte > 500) {
        return alert(`Para evitar bloqueos, la cantidad máxima por pieza es 500. La fila ${index + 1} tiene ${cantidadCorte}.`);
      }

      for (let i = 0; i < cantidadCorte; i++) {
        piezasAcomodar.push({
          id: `${index}-${i}`,
          w,
          h,
          wOriginal,
          hOriginal
        });
      }
    }

    piezasAcomodar.sort((a, b) => (b.w * b.h) - (a.w * a.h));
    let planchasUtilizadas = [];
    let areaPuraUsada = 0;

    for (const pieza of piezasAcomodar) {
      let colocada = false;
      for (let plancha of planchasUtilizadas) {
        let nodo = buscarNodo(plancha.raiz, pieza.w, pieza.h);
        if (nodo) {
          dividirNodo(nodo, pieza.w, pieza.h);
          plancha.piezasColocadas.push({ ...pieza, x: nodo.x, y: nodo.y, rotada: false });
          colocada = true; break;
        }
        nodo = buscarNodo(plancha.raiz, pieza.h, pieza.w);
        if (nodo) {
          dividirNodo(nodo, pieza.h, pieza.w);
          plancha.piezasColocadas.push({ ...pieza, x: nodo.x, y: nodo.y, rotada: true });
          colocada = true; break;
        }
      }

      if (!colocada) {
        let nuevaPlancha = { raiz: new Nodo(0, 0, pW, pH), piezasColocadas: [] };
        let nodo = buscarNodo(nuevaPlancha.raiz, pieza.w, pieza.h);
        if (nodo) {
          dividirNodo(nodo, pieza.w, pieza.h);
          nuevaPlancha.piezasColocadas.push({ ...pieza, x: nodo.x, y: nodo.y, rotada: false });
          planchasUtilizadas.push(nuevaPlancha);
        } else {
          nodo = buscarNodo(nuevaPlancha.raiz, pieza.h, pieza.w);
          if (nodo) {
            dividirNodo(nodo, pieza.h, pieza.w);
            nuevaPlancha.piezasColocadas.push({ ...pieza, x: nodo.x, y: nodo.y, rotada: true });
            planchasUtilizadas.push(nuevaPlancha);
          } else {
            return alert(`La pieza de ${pieza.wOriginal}x${pieza.hOriginal} (con margen) excede la plancha.`);
          }
        }
      }
      areaPuraUsada += (pieza.wOriginal * pieza.hOriginal);
    }

    const areaTotalPlanchas = planchasUtilizadas.length * pW * pH;
    
    // Necesitamos serializar "raiz" o quitarla porque no se puede convertir a JSON para la Base de Datos
    const planchasLimpia = planchasUtilizadas.map(p => ({
        piezasColocadas: p.piezasColocadas
    }));

    setTrabajoActual({
      ...trabajoActual,
      resultados: {
        planchasNecesarias: planchasUtilizadas.length,
        porcentajeUso: planchasUtilizadas.length > 0 ? ((areaPuraUsada / areaTotalPlanchas) * 100).toFixed(2) : 0,
        mapaPlanchas: planchasLimpia
      }
    });
  };

  const guardarTrabajoEnDB = async () => {
    if (!trabajoActual.nombre) return alert("Ponle un nombre al trabajo");
    
    setLoading(true);
    try {
      if (trabajoActual.id) {
        const actualizado = await actualizarProyecto(trabajoActual.id, trabajoActual);
        setTrabajos(trabajos.map(t => t.id === actualizado.id ? actualizado : t));
      } else {
        const nuevo = await crearProyecto(trabajoActual);
        setTrabajos([...trabajos, nuevo]);
      }
      setVista('lista');
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const borrarTrabajoDB = async (id) => {
    if(!window.confirm("¿Seguro que deseas eliminar este proyecto?")) return;
    setLoading(true);
    try {
      await eliminarProyecto(id);
      setTrabajos(trabajos.filter(x => x.id !== id));
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const exportarTrabajoExcel = () => {
    if (!trabajoActual.resultados || trabajoActual.cortes.length === 0) {
      return alert("Calcula los cortes primero para poder exportar.");
    }

    const datosCortes = trabajoActual.cortes.filter(c => c.ancho && c.alto && c.cantidad).map(c => ({
      'Ancho (cm)': parseFloat(c.ancho),
      'Alto (cm)': parseFloat(c.alto),
      'Cantidad': parseInt(c.cantidad)
    }));

    datosCortes.push({});
    datosCortes.push({ 'Ancho (cm)': 'Resumen de Resultados', 'Alto (cm)': '', 'Cantidad': '' });
    datosCortes.push({ 'Ancho (cm)': 'Planchas Necesarias:', 'Alto (cm)': trabajoActual.resultados.planchasNecesarias, 'Cantidad': '' });
    datosCortes.push({ 'Ancho (cm)': '% Aprovechamiento:', 'Alto (cm)': trabajoActual.resultados.porcentajeUso + '%', 'Cantidad': '' });

    const hoja = XLSX.utils.json_to_sheet(datosCortes);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Proyecto");

    XLSX.writeFile(libro, `${trabajoActual.nombre || 'Trabajo_Cortes'}.xlsx`);
  };

  const actualizarCorte = (index, campo, valor) => {
    const nuevos = [...trabajoActual.cortes];
    nuevos[index][campo] = valor;
    setTrabajoActual({ ...trabajoActual, cortes: nuevos });
  };

  // --- CLASES DE TAILWIND ---
  const inputClass = "flex h-10 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all";
  const btnPrimary = "inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition-colors w-full";
  const btnSecondary = "inline-flex items-center justify-center rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 transition-colors w-full";
  const btnDanger = "inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700 transition-colors";
  const cardClass = "rounded-xl border border-slate-800 bg-slate-900 shadow-xl p-6 transition-all";

  // Asegurar fondo oscuro en toda la página
  useEffect(() => {
    document.body.className = "bg-slate-950 text-slate-100";
  }, []);

  if (!isAuthenticated) {
    return <Auth onLoginSuccess={() => {
      setIsAuthenticated(true);
      const user = localStorage.getItem('username');
      if (user) setUsername(user);
    }} />
  }

  if (vista === 'lista') {
    return (
      <div className="max-w-5xl mx-auto p-6 font-sans">
        <div className="flex justify-between items-center mb-10 bg-slate-900/50 p-6 rounded-2xl border border-slate-800/80 shadow-lg">
          <div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">Mis Trabajos de Corte</h1>
            <p className="text-slate-400 mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
              Conectado como <strong className="text-white">{username}</strong>
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button className={`${btnPrimary} w-auto shadow-blue-500/20 shadow-lg`} onClick={() => { setTrabajoActual({ id: null, nombre: '', planchaAncho: 244, planchaAlto: 122, margen: 0.5, cortes: [], resultados: null }); setVista('editor'); }}>
              <Plus className="mr-2 h-5 w-5" /> Nuevo Trabajo
            </button>
            <button className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-transparent px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Salir
            </button>
          </div>
        </div>

        {loading ? (
             <div className="text-center py-32 text-slate-500 border-4 border-dashed border-slate-800/80 rounded-3xl bg-slate-900/30">
               <Loader2 className="w-12 h-12 mx-auto animate-spin text-blue-500 mb-4" />
               Cargando proyectos desde la nube...
             </div>
        ) : (
          <div className="grid gap-6">
            {trabajos.map(t => (
              <div key={t.id} className={`${cardClass} flex flex-col sm:flex-row justify-between items-center hover:border-blue-700/50 hover:bg-slate-800/50 transition-all hover:-translate-y-1 group`}>
                <div className="mb-4 sm:mb-0 text-center sm:text-left">
                  <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">{t.nombre}</h3>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm">
                    <span className="bg-slate-800 text-slate-300 py-1 px-3 rounded-full border border-slate-700">Material: {t.planchaAncho}x{t.planchaAlto} cm</span>
                    <span className="bg-emerald-900/30 text-emerald-400 py-1 px-3 rounded-full border border-emerald-800/50">Planchas: {t.resultados?.planchasNecesarias || 0}</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="border border-blue-600/30 text-blue-400 px-5 py-2.5 rounded-lg hover:bg-blue-600 hover:text-white font-medium transition-colors shadow-lg shadow-blue-900/20" onClick={() => { setTrabajoActual(t); setVista('editor'); }}>
                    Abrir Configuración
                  </button>
                  <button className={`${btnDanger} rounded-lg`} onClick={() => borrarTrabajoDB(t.id)}>
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
            {trabajos.length === 0 && (
              <div className="text-center py-20 text-slate-500 border-4 border-dashed border-slate-800 rounded-2xl bg-slate-900/50">
                <LayoutGrid className="h-16 w-16 mx-auto mb-6 text-slate-700" />
                No tienes trabajos guardados aún. <br /> Haz clic en "+ Nuevo Trabajo" para empezar.
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const anchoMax = 700;
  const escala = trabajoActual.planchaAncho ? anchoMax / trabajoActual.planchaAncho : 1;

  return (
    <div className="max-w-[1450px] mx-auto p-6 font-sans">
      <button className="flex items-center text-sm text-slate-400 hover:text-white mb-8 font-medium transition-colors" onClick={() => {setVista('lista'); cargarProyectos()}}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Volver a Mis Trabajos
      </button>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-8">
          <div className={cardClass}>
            <h3 className="text-xl font-bold mb-6 text-white border-b border-slate-800 pb-3">{trabajoActual.id ? 'Editar' : 'Nuevo'} Proyecto</h3>
            <div className="space-y-2 mb-6">
              <label className="text-sm font-medium text-slate-300">Nombre del Proyecto</label>
              <input className={inputClass} value={trabajoActual.nombre} onChange={e => setTrabajoActual({ ...trabajoActual, nombre: e.target.value })} placeholder="Ej. Mueble de Cocina" />
            </div>

            <h4 className="font-semibold text-base text-slate-100 mb-3 pt-4 border-t border-slate-800">Material Base</h4>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase">Ancho (cm)</label>
                <input className={inputClass} type="number" min="1" max="1000" placeholder="Ej. 244" value={trabajoActual.planchaAncho} onChange={e => setTrabajoActual({ ...trabajoActual, planchaAncho: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase">Alto (cm)</label>
                <input className={inputClass} type="number" min="1" max="1000" placeholder="Ej. 122" value={trabajoActual.planchaAlto} onChange={e => setTrabajoActual({ ...trabajoActual, planchaAlto: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Margen de corte / Disco (cm)</label>
              <input className={inputClass} type="number" step="0.1" min="0" max="10" placeholder="Ej. 0.4" value={trabajoActual.margen} onChange={e => setTrabajoActual({ ...trabajoActual, margen: e.target.value })} />
            </div>
          </div>

          <div className={cardClass}>
            <h3 className="text-xl font-bold mb-6 text-white border-b border-slate-800 pb-3">Piezas a Cortar</h3>
            <div className="space-y-4">
              {trabajoActual.cortes.map((corte, i) => (
                <div key={i} className="flex gap-2.5 items-end bg-slate-800/50 p-3 rounded-lg border border-slate-800 relative z-0">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-400">Ancho</label>
                    <input className={inputClass} type="number" min="0.1" placeholder="An" value={corte.ancho} onChange={e => actualizarCorte(i, 'ancho', e.target.value)} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <label className="text-xs font-medium text-slate-400">Alto</label>
                    <input className={inputClass} type="number" min="0.1" placeholder="Al" value={corte.alto} onChange={e => actualizarCorte(i, 'alto', e.target.value)} />
                  </div>
                  <div className="w-20 space-y-1">
                    <label className="text-xs font-medium text-slate-400">Cant.</label>
                    <input className={inputClass} type="number" min="1" max="500" placeholder="Cant" value={corte.cantidad} onChange={e => actualizarCorte(i, 'cantidad', e.target.value)} />
                  </div>
                  <button className={`${btnDanger} self-center h-10 mt-5 shadow-lg shadow-red-900/20`} onClick={() => setTrabajoActual({ ...trabajoActual, cortes: trabajoActual.cortes.filter((_, idx) => idx !== i) })}><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <button className="border border-slate-700 w-full py-3 mt-4 rounded-md hover:bg-slate-800 text-sm font-semibold transition-colors text-slate-200" onClick={() => setTrabajoActual({ ...trabajoActual, cortes: [...trabajoActual.cortes, { ancho: '', alto: '', cantidad: 1 }] })}>+ Agregar Pieza</button>
          </div>

          <div className="space-y-4">
            <button className={`${btnPrimary} h-14 text-base shadow-blue-500/20 shadow-lg`} onClick={calcularResultadosFisicos}><LayoutGrid className="mr-2 h-6 w-6" /> Calcular Cortes Físicos</button>
            {trabajoActual.resultados && (
              <button className="inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 transition-colors shadow-green-600/20 shadow-lg w-full h-14" onClick={exportarTrabajoExcel}><Download className="mr-2 h-6 w-6" /> Exportar a Excel</button>
            )}
            <button className={btnSecondary} onClick={guardarTrabajoEnDB} disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
              {loading ? 'Guardando en la Nube...' : 'Guardar Proyecto'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className={`${cardClass} bg-slate-900 min-h-[600px] border-2 border-slate-800/80`}>
            <h3 className="text-2xl font-bold mb-8 text-white">Mapa de Corte y Resultados</h3>
            {!trabajoActual.resultados ? (
              <div className="text-center text-slate-600 mt-32 border-4 border-dashed border-slate-800/50 rounded-3xl py-16 bg-slate-950">
                <LayoutGrid className="h-20 w-20 mx-auto mb-6 text-slate-800 text-slate-800/50" />
                Ingresa las piezas y haz clic en "Calcular Cortes Físicos" <br /> para visualizar la distribución aquí.
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-2 gap-6 mb-10">
                  <div className="bg-blue-950/50 border border-blue-900/50 p-6 rounded-2xl shadow-inner relative overflow-hidden">
                    <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
                    <p className="text-sm text-blue-400 font-bold uppercase tracking-wider">Planchas Necesarias</p>
                    <p className="text-6xl font-black text-white mt-2">{trabajoActual.resultados.planchasNecesarias}</p>
                  </div>
                  <div className="bg-emerald-950/50 border border-emerald-900/50 p-6 rounded-2xl shadow-inner relative overflow-hidden">
                    <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
                    <p className="text-sm text-emerald-400 font-bold uppercase tracking-wider">% Aprovechamiento</p>
                    <p className="text-6xl font-black text-white mt-2">{trabajoActual.resultados.porcentajeUso}%</p>
                  </div>
                </div>
                {trabajoActual.resultados.mapaPlanchas.map((plancha, i) => (
                  <div key={i} className="mb-12 bg-slate-950/50 p-8 rounded-3xl border border-slate-800/80 shadow-2xl">
                    <h4 className="font-bold text-xl text-white mb-6 flex items-center gap-3">
                      <span className="flex items-center justify-center bg-blue-600 w-8 h-8 rounded-lg text-sm">{i + 1}</span> 
                      Plancha de {trabajoActual.planchaAncho}x{trabajoActual.planchaAlto} cm
                    </h4>
                    <div className="relative bg-slate-800 border-[3px] border-slate-700/80 rounded-xl overflow-hidden shadow-inner mx-auto mb-6" style={{ width: anchoMax, height: trabajoActual.planchaAlto * escala }}>
                      {plancha.piezasColocadas.map((p, idx) => (
                        <div key={idx} className="absolute border-[1.5px] border-dashed border-slate-500 bg-slate-800/90 transition-all hover:bg-slate-700 hover:z-10 hover:border-solid hover:border-blue-400" style={{ left: p.x * escala, top: p.y * escala, width: (p.rotada ? p.h : p.w) * escala, height: (p.rotada ? p.w : p.h) * escala }}>
                          <div className="absolute top-0 left-0 bg-blue-500 border border-blue-400 text-white text-[11px] font-bold flex items-center justify-center overflow-hidden shadow-sm" style={{ width: (p.rotada ? p.hOriginal : p.wOriginal) * escala, height: (p.rotada ? p.wOriginal : p.hOriginal) * escala }}>
                            <span className="leading-tight text-center drop-shadow-md">{p.wOriginal}x{p.hOriginal} {p.rotada ? '⟳' : ''}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
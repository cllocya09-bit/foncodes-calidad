package pe.foncodes.gestion;

import java.text.Normalizer;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import pe.foncodes.gestion.Modelo.Actividad;
import pe.foncodes.gestion.Modelo.EstadoActividad;
import pe.foncodes.gestion.Modelo.EstadoProyecto;
import pe.foncodes.gestion.Modelo.Partida;
import pe.foncodes.gestion.Modelo.Proyecto;
import pe.foncodes.gestion.Modelo.ResumenPresupuesto;
import pe.foncodes.gestion.Modelo.Situacion;

/**
 * Reglas de negocio del seguimiento de proyectos sociales.
 * Es el equivalente en Java de src/gestion/logic.ts, para practicar JUnit 5 y Cucumber.
 */
public final class ServicioGestion {

    /** Puntos de diferencia entre el avance esperado y el real a partir de los cuales una actividad se considera retrasada. */
    public static final int UMBRAL_RETRASO = 20;

    private ServicioGestion() {}

    // ---------- Actividades ----------

    /** Avance esperado (lineal) según las fechas programadas. */
    public static int avanceEsperado(Actividad a, LocalDate hoy) {
        if (!hoy.isAfter(a.inicio())) return 0;
        if (!hoy.isBefore(a.fin())) return 100;
        double total = ChronoUnit.DAYS.between(a.inicio(), a.fin());
        double transcurrido = ChronoUnit.DAYS.between(a.inicio(), hoy);
        return (int) Math.round(transcurrido / total * 100);
    }

    public static EstadoActividad estadoActividad(Actividad a, LocalDate hoy) {
        if (a.avance() >= 100) return EstadoActividad.COMPLETADA;
        if (hoy.isAfter(a.fin())) return EstadoActividad.RETRASADA;
        if (hoy.isBefore(a.inicio())) return EstadoActividad.PENDIENTE;
        return avanceEsperado(a, hoy) - a.avance() > UMBRAL_RETRASO ? EstadoActividad.RETRASADA : EstadoActividad.EN_CURSO;
    }

    public static long diasDeAtraso(Actividad a, LocalDate hoy) {
        return a.avance() < 100 && hoy.isAfter(a.fin()) ? ChronoUnit.DAYS.between(a.fin(), hoy) : 0;
    }

    /** Avance del proyecto: promedio de las actividades ponderado por su duración en días. */
    public static int avanceProyecto(List<Actividad> actividades) {
        if (actividades.isEmpty()) return 0;
        double peso = 0;
        double acumulado = 0;
        for (Actividad a : actividades) {
            double w = Math.max(1, ChronoUnit.DAYS.between(a.inicio(), a.fin()) + 1);
            peso += w;
            acumulado += w * Math.min(100, Math.max(0, a.avance()));
        }
        return (int) Math.round(acumulado / peso);
    }

    /** Cumplimiento de metas: promedio del logro (con tope de 100 %) de las actividades que tienen meta. */
    public static int cumplimientoMetas(List<Actividad> actividades) {
        List<Actividad> conMeta = actividades.stream().filter(a -> a.metaProgramada() > 0).toList();
        if (conMeta.isEmpty()) return 0;
        double suma = conMeta.stream().mapToDouble(a -> Math.min(1, a.metaLograda() / a.metaProgramada())).sum();
        return (int) Math.round(suma / conMeta.size() * 100);
    }

    // ---------- Presupuesto ----------

    public static ResumenPresupuesto resumenPresupuesto(List<Partida> partidas) {
        double programado = partidas.stream().mapToDouble(Partida::programado).sum();
        double ejecutado = partidas.stream().mapToDouble(Partida::ejecutado).sum();
        int porcentaje = programado > 0 ? (int) Math.round(ejecutado / programado * 100) : 0;
        return new ResumenPresupuesto(programado, ejecutado, programado - ejecutado, porcentaje, ejecutado > programado);
    }

    // ---------- Situación del proyecto ----------

    public static Situacion situacionProyecto(Proyecto p, List<Actividad> actividades, List<Partida> partidas, LocalDate hoy) {
        if (p.estado() == EstadoProyecto.CULMINADO) return Situacion.NORMAL;
        long retrasadas = actividades.stream().filter(a -> estadoActividad(a, hoy) == EstadoActividad.RETRASADA).count();
        ResumenPresupuesto presupuesto = resumenPresupuesto(partidas);
        boolean vencido = hoy.isAfter(p.fin());
        if (vencido || retrasadas >= 2 || presupuesto.excede()) return Situacion.CRITICO;
        if (retrasadas == 1 || presupuesto.porcentajeEjecucion() - avanceProyecto(actividades) > 15) return Situacion.EN_RIESGO;
        return Situacion.NORMAL;
    }

    // ---------- Validación y duplicados ----------

    private static String normalizar(String s) {
        String sinTildes = Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return sinTildes.toLowerCase(Locale.ROOT).replaceAll("\\s+", " ").trim();
    }

    /**
     * Valida los datos de un proyecto nuevo o editado.
     *
     * @param existentes proyectos ya registrados
     * @param editandoId id del proyecto que se edita (para no compararlo consigo mismo), o null
     * @return errores por campo; vacío si el proyecto es válido
     */
    public static Map<String, String> validarProyecto(Proyecto p, List<Proyecto> existentes, String editandoId) {
        Map<String, String> errores = new LinkedHashMap<>();
        List<Proyecto> otros = existentes.stream().filter(x -> !x.id().equals(editandoId)).toList();

        if (p.codigo() == null || p.codigo().isBlank()) {
            errores.put("codigo", "Ingrese el código del proyecto.");
        } else if (otros.stream().anyMatch(x -> normalizar(x.codigo()).equals(normalizar(p.codigo())))) {
            errores.put("codigo", "Ya existe un proyecto con ese código (registro duplicado).");
        }

        if (p.nombre() == null || p.nombre().trim().length() < 5) {
            errores.put("nombre", "El nombre debe tener al menos 5 caracteres.");
        } else if (otros.stream().anyMatch(x -> normalizar(x.nombre()).equals(normalizar(p.nombre()))
                && normalizar(x.distrito()).equals(normalizar(p.distrito())))) {
            errores.put("nombre", "Ya existe un proyecto con el mismo nombre en este distrito.");
        }

        if (p.inicio() == null) errores.put("inicio", "Ingrese la fecha de inicio.");
        if (p.fin() == null) {
            errores.put("fin", "Ingrese la fecha de fin.");
        } else if (p.inicio() != null && p.fin().isBefore(p.inicio())) {
            errores.put("fin", "La fecha de fin no puede ser anterior al inicio.");
        }
        if (!(p.presupuesto() > 0)) errores.put("presupuesto", "El presupuesto debe ser mayor que cero.");
        if (p.responsableId() == null || p.responsableId().isBlank()) errores.put("responsable", "Asigne un responsable.");
        return errores;
    }

    /** Valida una actividad dentro del periodo del proyecto. */
    public static Map<String, String> validarActividad(Actividad a, Proyecto proyecto) {
        Map<String, String> errores = new LinkedHashMap<>();
        if (a.nombre() == null || a.nombre().trim().length() < 3) errores.put("nombre", "Ingrese el nombre de la actividad.");
        if (a.fin().isBefore(a.inicio())) errores.put("fin", "La fecha de fin no puede ser anterior al inicio.");
        if (a.inicio().isBefore(proyecto.inicio())) errores.put("inicio", "La actividad no puede empezar antes del proyecto.");
        if (a.fin().isAfter(proyecto.fin())) errores.put("fin", "La actividad no puede terminar después del proyecto.");
        if (a.avance() < 0 || a.avance() > 100) errores.put("avance", "El avance debe estar entre 0 y 100.");
        return errores;
    }

    /** Pares de proyectos que parecen el mismo registro (mismo código, o mismo nombre y distrito). */
    public static List<List<Proyecto>> buscarDuplicados(List<Proyecto> proyectos) {
        List<List<Proyecto>> pares = new ArrayList<>();
        for (int i = 0; i < proyectos.size(); i++) {
            for (int j = i + 1; j < proyectos.size(); j++) {
                Proyecto a = proyectos.get(i);
                Proyecto b = proyectos.get(j);
                boolean mismoCodigo = normalizar(a.codigo()).equals(normalizar(b.codigo()));
                boolean mismoNombreYDistrito = normalizar(a.nombre()).equals(normalizar(b.nombre()))
                        && normalizar(a.distrito()).equals(normalizar(b.distrito()));
                if (mismoCodigo || mismoNombreYDistrito) pares.add(List.of(a, b));
            }
        }
        return pares;
    }
}

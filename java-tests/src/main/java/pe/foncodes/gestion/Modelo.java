package pe.foncodes.gestion;

import java.time.LocalDate;

/** Tipos del dominio de gestión de proyectos sociales (equivalentes a src/gestion/types.ts). */
public final class Modelo {

    private Modelo() {}

    public enum EstadoProyecto {
        PLANIFICADO, EN_EJECUCION, CULMINADO, PARALIZADO
    }

    public enum EstadoActividad {
        PENDIENTE, EN_CURSO, RETRASADA, COMPLETADA
    }

    public enum Situacion {
        NORMAL, EN_RIESGO, CRITICO
    }

    public record Proyecto(
            String id,
            String codigo,
            String nombre,
            String distrito,
            EstadoProyecto estado,
            LocalDate inicio,
            LocalDate fin,
            double presupuesto,
            String responsableId) {}

    public record Actividad(
            String id,
            String proyectoId,
            String nombre,
            LocalDate inicio,
            LocalDate fin,
            int avance,
            double metaProgramada,
            double metaLograda) {

        public Actividad conAvance(int nuevoAvance) {
            return new Actividad(id, proyectoId, nombre, inicio, fin, nuevoAvance, metaProgramada, metaLograda);
        }
    }

    public record Partida(String id, String proyectoId, String concepto, double programado, double ejecutado) {}

    public record ResumenPresupuesto(double programado, double ejecutado, double saldo, int porcentajeEjecucion, boolean excede) {}
}

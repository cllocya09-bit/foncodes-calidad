package pe.foncodes.gestion;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import pe.foncodes.gestion.Modelo.Actividad;
import pe.foncodes.gestion.Modelo.Proyecto;

/** Registro en memoria de proyectos y actividades: valida antes de guardar y lleva un historial de cambios. */
public class RegistroProyectos {

    private final List<Proyecto> proyectos = new ArrayList<>();
    private final List<Actividad> actividades = new ArrayList<>();
    private final List<String> historial = new ArrayList<>();

    /** Registra el proyecto si es válido; devuelve los errores (vacío si se guardó). */
    public Map<String, String> registrar(Proyecto p) {
        Map<String, String> errores = ServicioGestion.validarProyecto(p, proyectos, null);
        if (errores.isEmpty()) {
            proyectos.add(p);
            historial.add("Proyecto creado: " + p.nombre());
        }
        return errores;
    }

    public Map<String, String> agregarActividad(Actividad a) {
        Optional<Proyecto> proyecto = buscarProyecto(a.proyectoId());
        if (proyecto.isEmpty()) return Map.of("proyecto", "El proyecto no existe.");
        Map<String, String> errores = ServicioGestion.validarActividad(a, proyecto.get());
        if (errores.isEmpty()) {
            actividades.add(a);
            historial.add("Actividad registrada: " + a.nombre());
        }
        return errores;
    }

    /** Actualiza el avance (limitado a 0-100) y deja constancia en el historial. */
    public void actualizarAvance(String actividadId, int avance) {
        for (int i = 0; i < actividades.size(); i++) {
            Actividad a = actividades.get(i);
            if (a.id().equals(actividadId)) {
                int nuevo = Math.min(100, Math.max(0, avance));
                actividades.set(i, a.conAvance(nuevo));
                historial.add("Avance actualizado: " + a.nombre() + ": " + a.avance() + " % → " + nuevo + " %");
                return;
            }
        }
        throw new IllegalArgumentException("Actividad inexistente: " + actividadId);
    }

    public Optional<Proyecto> buscarProyecto(String id) {
        return proyectos.stream().filter(p -> p.id().equals(id)).findFirst();
    }

    public Optional<Actividad> buscarActividad(String id) {
        return actividades.stream().filter(a -> a.id().equals(id)).findFirst();
    }

    public List<Proyecto> proyectos() {
        return Collections.unmodifiableList(proyectos);
    }

    public List<Actividad> actividadesDe(String proyectoId) {
        return actividades.stream().filter(a -> a.proyectoId().equals(proyectoId)).toList();
    }

    public List<String> historial() {
        return Collections.unmodifiableList(historial);
    }
}

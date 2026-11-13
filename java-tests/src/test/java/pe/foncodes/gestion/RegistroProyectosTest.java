package pe.foncodes.gestion;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import pe.foncodes.gestion.Modelo.Actividad;
import pe.foncodes.gestion.Modelo.EstadoProyecto;
import pe.foncodes.gestion.Modelo.Proyecto;

@DisplayName("Registro de proyectos y actividades")
class RegistroProyectosTest {

    private RegistroProyectos registro;
    private Proyecto proyecto;

    @BeforeEach
    void preparar() {
        registro = new RegistroProyectos();
        proyecto = new Proyecto("p1", "PRY-2026-001", "Biohuertos en Ccatcca", "Ccatcca", EstadoProyecto.EN_EJECUCION,
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), 500_000, "per-1");
    }

    @Test
    @DisplayName("un proyecto válido se guarda y queda en el historial")
    void registraProyecto() {
        assertTrue(registro.registrar(proyecto).isEmpty());
        assertEquals(1, registro.proyectos().size());
        assertEquals("Proyecto creado: Biohuertos en Ccatcca", registro.historial().get(0));
    }

    @Test
    @DisplayName("un proyecto duplicado no se guarda")
    void noGuardaDuplicados() {
        registro.registrar(proyecto);
        Map<String, String> errores = registro.registrar(proyecto);
        assertTrue(errores.containsKey("codigo"));
        assertEquals(1, registro.proyectos().size());
    }

    @Test
    @DisplayName("no se puede agregar una actividad a un proyecto inexistente")
    void actividadSinProyecto() {
        Actividad a = new Actividad("a1", "no-existe", "Capacitación", LocalDate.of(2026, 2, 1), LocalDate.of(2026, 3, 1), 0, 10, 0);
        assertTrue(registro.agregarActividad(a).containsKey("proyecto"));
    }

    @Test
    @DisplayName("actualizar el avance lo limita a 0-100 y lo registra en el historial")
    void actualizaAvance() {
        registro.registrar(proyecto);
        registro.agregarActividad(new Actividad("a1", "p1", "Riego", LocalDate.of(2026, 2, 1), LocalDate.of(2026, 6, 1), 18, 10, 0));

        registro.actualizarAvance("a1", 250);

        assertEquals(100, registro.buscarActividad("a1").orElseThrow().avance());
        assertTrue(registro.historial().get(registro.historial().size() - 1).contains("18 % → 100 %"));
    }

    @Test
    void avanceNegativoQuedaEnCero() {
        registro.registrar(proyecto);
        registro.agregarActividad(new Actividad("a1", "p1", "Riego", LocalDate.of(2026, 2, 1), LocalDate.of(2026, 6, 1), 40, 10, 0));
        registro.actualizarAvance("a1", -30);
        assertEquals(0, registro.buscarActividad("a1").orElseThrow().avance());
    }

    @Test
    void actividadInexistenteLanzaExcepcion() {
        assertThrows(IllegalArgumentException.class, () -> registro.actualizarAvance("nada", 10));
    }
}

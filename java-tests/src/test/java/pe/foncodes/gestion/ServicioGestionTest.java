package pe.foncodes.gestion;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import pe.foncodes.gestion.Modelo.Actividad;
import pe.foncodes.gestion.Modelo.EstadoActividad;
import pe.foncodes.gestion.Modelo.EstadoProyecto;
import pe.foncodes.gestion.Modelo.Partida;
import pe.foncodes.gestion.Modelo.Proyecto;
import pe.foncodes.gestion.Modelo.ResumenPresupuesto;
import pe.foncodes.gestion.Modelo.Situacion;

@DisplayName("Reglas de gestión de proyectos sociales")
class ServicioGestionTest {

    private static final LocalDate HOY = LocalDate.of(2026, 10, 22);

    private Proyecto proyecto;

    private static Actividad actividad(String inicio, String fin, int avance) {
        return new Actividad("a", "p", "Actividad", LocalDate.parse(inicio), LocalDate.parse(fin), avance, 10, 0);
    }

    @BeforeEach
    void preparar() {
        proyecto = new Proyecto("p", "PRY-1", "Proyecto de prueba", "Juli", EstadoProyecto.EN_EJECUCION,
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), 1000, "r");
    }

    @Nested
    @DisplayName("Estado de las actividades")
    class EstadoDeActividades {

        @Test
        @DisplayName("una actividad al 100 % está completada aunque haya vencido")
        void completada() {
            assertEquals(EstadoActividad.COMPLETADA, ServicioGestion.estadoActividad(actividad("2026-01-01", "2026-02-01", 100), HOY));
        }

        @Test
        @DisplayName("una actividad que aún no empieza está pendiente")
        void pendiente() {
            assertEquals(EstadoActividad.PENDIENTE, ServicioGestion.estadoActividad(actividad("2026-11-01", "2026-12-01", 0), HOY));
        }

        @Test
        @DisplayName("una actividad vencida sin completar está retrasada y cuenta los días de atraso")
        void vencida() {
            Actividad a = actividad("2026-08-01", "2026-10-01", 80);
            assertAll(
                    () -> assertEquals(EstadoActividad.RETRASADA, ServicioGestion.estadoActividad(a, HOY)),
                    () -> assertEquals(21, ServicioGestion.diasDeAtraso(a, HOY)));
        }

        @ParameterizedTest(name = "inicio {0}, fin {1}, avance {2} % -> {3}")
        @CsvSource({
                "2026-10-12, 2026-11-01, 45, EN_CURSO",
                "2026-10-12, 2026-11-01, 30, EN_CURSO",   // 50 esperado - 30 = 20: justo en el límite, no es retraso
                "2026-10-12, 2026-11-01, 29, RETRASADA",  // 21 puntos por debajo
                "2026-10-12, 2026-11-01, 10, RETRASADA",
                "2026-10-22, 2026-11-22, 0,  EN_CURSO"    // empieza hoy
        })
        void limiteDelRetraso(String inicio, String fin, int avance, EstadoActividad esperado) {
            assertEquals(esperado, ServicioGestion.estadoActividad(actividad(inicio, fin, avance), HOY));
        }

        @Test
        @DisplayName("el avance esperado es lineal entre el inicio y el fin")
        void avanceEsperado() {
            Actividad a = actividad("2026-10-12", "2026-11-01", 0);
            assertAll(
                    () -> assertEquals(0, ServicioGestion.avanceEsperado(a, LocalDate.of(2026, 10, 1))),
                    () -> assertEquals(50, ServicioGestion.avanceEsperado(a, HOY)),
                    () -> assertEquals(100, ServicioGestion.avanceEsperado(a, LocalDate.of(2026, 12, 1))));
        }
    }

    @Nested
    @DisplayName("Avance y metas")
    class AvanceYMetas {

        @Test
        void sinActividadesElAvanceEsCero() {
            assertEquals(0, ServicioGestion.avanceProyecto(List.of()));
        }

        @Test
        @DisplayName("el avance se pondera por la duración de cada actividad")
        void ponderadoPorDuracion() {
            Actividad larga = actividad("2026-01-01", "2026-01-10", 100); // 10 días
            Actividad corta = actividad("2026-02-01", "2026-02-10", 0);   // 10 días
            assertEquals(50, ServicioGestion.avanceProyecto(List.of(larga, corta)));

            Actividad muyLarga = actividad("2026-01-01", "2026-01-30", 100); // 30 días
            assertEquals(75, ServicioGestion.avanceProyecto(List.of(muyLarga, corta)));
        }

        @Test
        @DisplayName("el cumplimiento de metas tiene tope en 100 % por actividad")
        void metasConTope() {
            Actividad superaMeta = new Actividad("1", "p", "A", HOY, HOY.plusDays(5), 100, 10, 20);
            Actividad sinLogro = new Actividad("2", "p", "B", HOY, HOY.plusDays(5), 0, 10, 0);
            Actividad sinMeta = new Actividad("3", "p", "C", HOY, HOY.plusDays(5), 0, 0, 0);
            assertEquals(50, ServicioGestion.cumplimientoMetas(List.of(superaMeta, sinLogro, sinMeta)));
            assertEquals(0, ServicioGestion.cumplimientoMetas(List.of(sinMeta)));
        }
    }

    @Nested
    @DisplayName("Presupuesto programado vs ejecutado")
    class Presupuesto {

        @Test
        void sumaSaldoYPorcentaje() {
            ResumenPresupuesto r = ServicioGestion.resumenPresupuesto(List.of(
                    new Partida("1", "p", "Materiales", 100, 40),
                    new Partida("2", "p", "Asistencia", 100, 60)));
            assertAll(
                    () -> assertEquals(200, r.programado()),
                    () -> assertEquals(100, r.ejecutado()),
                    () -> assertEquals(100, r.saldo()),
                    () -> assertEquals(50, r.porcentajeEjecucion()),
                    () -> assertFalse(r.excede()));
        }

        @Test
        void detectaLaSobreEjecucion() {
            assertTrue(ServicioGestion.resumenPresupuesto(List.of(new Partida("1", "p", "Obras", 100, 120))).excede());
        }

        @Test
        @DisplayName("sin partidas no hay división por cero")
        void sinPartidas() {
            assertEquals(0, ServicioGestion.resumenPresupuesto(List.of()).porcentajeEjecucion());
        }
    }

    @Nested
    @DisplayName("Situación del proyecto")
    class SituacionDelProyecto {

        private final Actividad retrasada = actividad("2026-08-01", "2026-10-01", 10);

        @Test
        void criticoSiVencioSuPlazo() {
            Proyecto vencido = new Proyecto("p", "PRY-1", "Proyecto de prueba", "Juli", EstadoProyecto.EN_EJECUCION,
                    LocalDate.of(2026, 1, 1), LocalDate.of(2026, 10, 1), 1000, "r");
            assertEquals(Situacion.CRITICO, ServicioGestion.situacionProyecto(vencido, List.of(), List.of(), HOY));
        }

        @Test
        void criticoConDosActividadesRetrasadas() {
            assertEquals(Situacion.CRITICO,
                    ServicioGestion.situacionProyecto(proyecto, List.of(retrasada, retrasada), List.of(), HOY));
        }

        @Test
        void enRiesgoConUnaActividadRetrasada() {
            assertEquals(Situacion.EN_RIESGO,
                    ServicioGestion.situacionProyecto(proyecto, List.of(retrasada), List.of(), HOY));
        }

        @Test
        void criticoSiExcedeElPresupuesto() {
            assertEquals(Situacion.CRITICO, ServicioGestion.situacionProyecto(
                    proyecto, List.of(), List.of(new Partida("1", "p", "Obras", 100, 150)), HOY));
        }

        @Test
        void unProyectoCulminadoEsNormal() {
            Proyecto culminado = new Proyecto("p", "PRY-1", "Proyecto de prueba", "Juli", EstadoProyecto.CULMINADO,
                    LocalDate.of(2025, 1, 1), LocalDate.of(2025, 6, 1), 1000, "r");
            assertEquals(Situacion.NORMAL, ServicioGestion.situacionProyecto(culminado, List.of(retrasada), List.of(), HOY));
        }
    }

    @Nested
    @DisplayName("Validación y duplicados")
    class Validacion {

        @Test
        void proyectoValidoSinErrores() {
            assertTrue(ServicioGestion.validarProyecto(proyecto, List.of(), null).isEmpty());
        }

        @Test
        @DisplayName("rechaza un código repetido sin importar mayúsculas ni espacios")
        void codigoDuplicado() {
            Proyecto otro = new Proyecto("z", " pry-1 ", "Otro proyecto distinto", "Cusco", EstadoProyecto.PLANIFICADO,
                    HOY, HOY.plusDays(30), 500, "r");
            Map<String, String> errores = ServicioGestion.validarProyecto(otro, List.of(proyecto), null);
            assertTrue(errores.containsKey("codigo"));
        }

        @Test
        @DisplayName("al editar un proyecto no se compara consigo mismo")
        void edicionNoChocaConsigoMismo() {
            assertTrue(ServicioGestion.validarProyecto(proyecto, List.of(proyecto), "p").isEmpty());
        }

        @ParameterizedTest(name = "fin {0}, presupuesto {1} -> errores en {2}")
        @CsvSource({
                "2025-12-31, 1000, fin",
                "2026-12-31, 0,    presupuesto",
                "2026-12-31, -5,   presupuesto"
        })
        void fechasYPresupuesto(String fin, double presupuesto, String campo) {
            Proyecto p = new Proyecto("n", "PRY-9", "Proyecto nuevo válido", "Juli", EstadoProyecto.PLANIFICADO,
                    LocalDate.of(2026, 1, 1), LocalDate.parse(fin), presupuesto, "r");
            assertTrue(ServicioGestion.validarProyecto(p, List.of(), null).containsKey(campo));
        }

        @Test
        void exigeResponsable() {
            Proyecto p = new Proyecto("n", "PRY-9", "Proyecto nuevo válido", "Juli", EstadoProyecto.PLANIFICADO,
                    HOY, HOY.plusDays(10), 100, " ");
            assertTrue(ServicioGestion.validarProyecto(p, List.of(), null).containsKey("responsable"));
        }

        @Test
        @DisplayName("la actividad debe caber dentro del periodo del proyecto")
        void actividadFueraDelPeriodo() {
            Actividad antes = actividad("2025-12-01", "2026-03-01", 0);
            Actividad despues = actividad("2026-03-01", "2027-02-01", 0);
            assertAll(
                    () -> assertTrue(ServicioGestion.validarActividad(antes, proyecto).containsKey("inicio")),
                    () -> assertTrue(ServicioGestion.validarActividad(despues, proyecto).containsKey("fin")),
                    () -> assertTrue(ServicioGestion.validarActividad(actividad("2026-03-01", "2026-04-01", 120), proyecto).containsKey("avance")));
        }

        @Test
        void detectaProyectosDuplicados() {
            Proyecto copia = new Proyecto("c", "PRY-1", "Otro nombre", "Cusco", EstadoProyecto.PLANIFICADO, HOY, HOY.plusDays(5), 1, "r");
            Proyecto distinto = new Proyecto("d", "PRY-2", "Nombre diferente", "Cusco", EstadoProyecto.PLANIFICADO, HOY, HOY.plusDays(5), 1, "r");
            assertEquals(1, ServicioGestion.buscarDuplicados(List.of(proyecto, copia, distinto)).size());
        }
    }
}

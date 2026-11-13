package pe.foncodes.gestion.steps;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import io.cucumber.java.ParameterType;
import io.cucumber.java.es.Cuando;
import io.cucumber.java.es.Dado;
import io.cucumber.java.es.Entonces;
import io.cucumber.java.es.Y;
import pe.foncodes.gestion.Modelo.Actividad;
import pe.foncodes.gestion.Modelo.EstadoActividad;
import pe.foncodes.gestion.Modelo.EstadoProyecto;
import pe.foncodes.gestion.Modelo.Partida;
import pe.foncodes.gestion.Modelo.Proyecto;
import pe.foncodes.gestion.Modelo.ResumenPresupuesto;
import pe.foncodes.gestion.Modelo.Situacion;
import pe.foncodes.gestion.RegistroProyectos;
import pe.foncodes.gestion.ServicioGestion;

/** Definición de los pasos de gestion.feature. Cucumber crea una instancia nueva por escenario. */
public class GestionSteps {

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private LocalDate hoy;
    private RegistroProyectos registro;
    private Proyecto proyectoActual;
    private final List<Partida> partidas = new ArrayList<>();
    private Map<String, String> ultimosErrores = Map.of();
    private int contador = 0;

    @ParameterType("\\d{2}/\\d{2}/\\d{4}")
    public LocalDate fecha(String texto) {
        return LocalDate.parse(texto, FECHA);
    }

    private String id(String prefijo) {
        return prefijo + "-" + (++contador);
    }

    // ---------- Contexto ----------

    @Dado("que hoy es {fecha}")
    public void queHoyEs(LocalDate fecha) {
        this.hoy = fecha;
    }

    @Y("un registro de proyectos vacío")
    public void unRegistroDeProyectosVacio() {
        registro = new RegistroProyectos();
    }

    @Dado("que existe el proyecto {string} llamado {string} del {fecha} al {fecha} con presupuesto de {int} soles")
    public void queExisteElProyecto(String codigo, String nombre, LocalDate inicio, LocalDate fin, int presupuesto) {
        Proyecto p = new Proyecto(id("pro"), codigo, nombre, "Ccatcca", EstadoProyecto.EN_EJECUCION, inicio, fin, presupuesto, "per-1");
        assertTrue(registro.registrar(p).isEmpty(), "El proyecto de contexto debe ser válido");
        proyectoActual = p;
    }

    // ---------- Registro ----------

    @Cuando("registro el proyecto {string} llamado {string} del {fecha} al {fecha} con presupuesto de {int} soles")
    public void registroElProyecto(String codigo, String nombre, LocalDate inicio, LocalDate fin, int presupuesto) {
        Proyecto p = new Proyecto(id("pro"), codigo, nombre, "Ccatcca", EstadoProyecto.PLANIFICADO, inicio, fin, presupuesto, "per-1");
        ultimosErrores = registro.registrar(p);
    }

    @Cuando("intento registrar un proyecto sin responsable")
    public void intentoRegistrarSinResponsable() {
        Proyecto p = new Proyecto(id("pro"), "PRY-2026-050", "Proyecto sin responsable", "Ccatcca", EstadoProyecto.PLANIFICADO,
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), 1000, "");
        ultimosErrores = registro.registrar(p);
    }

    @Entonces("el proyecto queda registrado")
    public void elProyectoQuedaRegistrado() {
        assertTrue(ultimosErrores.isEmpty(), "No debería haber errores: " + ultimosErrores);
        assertEquals(1, registro.proyectos().size());
    }

    @Entonces("el sistema rechaza el registro con el mensaje {string}")
    public void elSistemaRechazaElRegistro(String mensaje) {
        assertTrue(ultimosErrores.containsValue(mensaje), "Se esperaba '" + mensaje + "' pero hubo " + ultimosErrores.values());
    }

    @Y("solo hay {int} proyecto(s) registrado(s)")
    public void soloHayProyectos(int cantidad) {
        assertEquals(cantidad, registro.proyectos().size());
    }

    @Entonces("el historial indica {string}")
    public void elHistorialIndica(String texto) {
        assertTrue(registro.historial().contains(texto), "Historial: " + registro.historial());
    }

    // ---------- Actividades ----------

    @Y("una actividad {string} del {fecha} al {fecha} con avance de {int} %")
    public void unaActividad(String nombre, LocalDate inicio, LocalDate fin, int avance) {
        Actividad a = new Actividad(id("act"), proyectoActual.id(), nombre, inicio, fin, avance, 10, 0);
        assertTrue(registro.agregarActividad(a).isEmpty(), "La actividad de contexto debe ser válida");
    }

    @Y("{int} actividades retrasadas")
    public void actividadesRetrasadas(int cantidad) {
        for (int i = 0; i < cantidad; i++) {
            Actividad a = new Actividad(id("act"), proyectoActual.id(), "Retrasada " + (i + 1),
                    LocalDate.of(2026, 8, 1), LocalDate.of(2026, 10, 1), 10, 10, 0);
            assertTrue(registro.agregarActividad(a).isEmpty());
        }
    }

    private Actividad actividadPorNombre(String nombre) {
        return registro.actividadesDe(proyectoActual.id()).stream()
                .filter(a -> a.nombre().equals(nombre)).findFirst()
                .orElseThrow(() -> new AssertionError("No existe la actividad " + nombre));
    }

    private Actividad ultimaConsultada;

    @Cuando("consulto el estado de la actividad {string}")
    public void consultoElEstado(String nombre) {
        ultimaConsultada = actividadPorNombre(nombre);
    }

    @Entonces("el estado de la actividad es {string}")
    public void elEstadoDeLaActividadEs(String esperado) {
        assertEquals(EstadoActividad.valueOf(esperado), ServicioGestion.estadoActividad(ultimaConsultada, hoy));
    }

    @Entonces("la actividad tiene {int} días de atraso")
    public void laActividadTieneDiasDeAtraso(int dias) {
        assertEquals(dias, ServicioGestion.diasDeAtraso(ultimaConsultada, hoy));
    }

    @Entonces("el avance del proyecto es {int} %")
    public void elAvanceDelProyectoEs(int esperado) {
        assertEquals(esperado, ServicioGestion.avanceProyecto(registro.actividadesDe(proyectoActual.id())));
    }

    @Cuando("actualizo el avance de la actividad {string} a {int} %")
    public void actualizoElAvance(String nombre, int avance) {
        registro.actualizarAvance(actividadPorNombre(nombre).id(), avance);
    }

    @Cuando("intento registrar la actividad {string} del {fecha} al {fecha}")
    public void intentoRegistrarLaActividad(String nombre, LocalDate inicio, LocalDate fin) {
        ultimosErrores = registro.agregarActividad(new Actividad(id("act"), proyectoActual.id(), nombre, inicio, fin, 0, 10, 0));
    }

    @Entonces("el sistema rechaza la actividad con el mensaje {string}")
    public void elSistemaRechazaLaActividad(String mensaje) {
        assertTrue(ultimosErrores.containsValue(mensaje), "Se esperaba '" + mensaje + "' pero hubo " + ultimosErrores.values());
    }

    // ---------- Situación del proyecto ----------

    @Entonces("la situación del proyecto es {string}")
    public void laSituacionDelProyectoEs(String esperada) {
        Situacion real = ServicioGestion.situacionProyecto(
                proyectoActual, registro.actividadesDe(proyectoActual.id()), partidas, hoy);
        assertEquals(Situacion.valueOf(esperada), real);
    }

    // ---------- Presupuesto ----------

    @Y("una partida {string} con {int} programados y {int} ejecutados")
    public void unaPartida(String concepto, int programado, int ejecutado) {
        partidas.add(new Partida(id("bud"), proyectoActual.id(), concepto, programado, ejecutado));
    }

    @Entonces("el saldo es {int} soles y la ejecución es {int} %")
    public void elSaldoYLaEjecucion(int saldo, int porcentaje) {
        ResumenPresupuesto r = ServicioGestion.resumenPresupuesto(partidas);
        assertEquals(saldo, r.saldo(), 0.001);
        assertEquals(porcentaje, r.porcentajeEjecucion());
    }

    @Y("{word} excede lo programado")
    public void excedeLoProgramado(String respuesta) {
        boolean excede = ServicioGestion.resumenPresupuesto(partidas).excede();
        if (respuesta.equals("sí")) assertTrue(excede);
        else assertFalse(excede);
    }
}

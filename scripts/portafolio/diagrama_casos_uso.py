"""Dibuja el diagrama de casos de uso (actores, casos y sistema) a partir de las historias de usuario.
Uso: python scripts/portafolio/diagrama_casos_uso.py  ->  docs/practicas/diagramas/casos-de-uso.png
"""
import os

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse, FancyBboxPatch

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SALIDA = os.path.join(RAIZ, 'docs', 'practicas', 'diagramas', 'casos-de-uso.png')

# (texto del caso de uso, historias, actores que participan)
CASOS = [
    ('Consultar retrasos y riesgos', 'HU-05', ['Jefe de proyecto']),
    ('Consultar historial', 'HU-09', ['Jefe de proyecto']),
    ('Registrar actividad', 'HU-03', ['Jefe de proyecto']),
    ('Registrar proyecto', 'HU-01, HU-02', ['Jefe de proyecto', 'Administrador']),
    ('Gestionar presupuesto', 'HU-06', ['Administrador']),
    ('Gestionar responsables', 'HU-07', ['Administrador']),
    ('Actualizar avance', 'HU-04', ['Monitor']),
    ('Registrar evidencias', 'HU-08', ['Monitor']),
    ('Ver indicadores y reportes', 'HU-10', ['Gerente']),
    ('Consultar beneficiario por DNI', 'HU-13', ['Ciudadano']),
    ('Presentar trámite', 'HU-14', ['Ciudadano']),
]
IZQ = ['Jefe de proyecto', 'Administrador', 'Monitor']
DER = ['Gerente', 'Ciudadano']

fig, ax = plt.subplots(figsize=(13, 13.2))
ax.set_xlim(0, 13)
ax.set_ylim(-1.8, 11.4)
ax.axis('off')
ax.add_patch(FancyBboxPatch((3.5, -0.2), 6.0, 11.3, boxstyle='round,pad=0.05', fc='#FAFAF9', ec='#991B1B', lw=2))
ax.text(6.5, 10.6, 'Sistema de gestión y seguimiento de proyectos sociales de FONCODES', ha='center', fontsize=10.5, fontweight='bold', color='#991B1B')

pos_caso = {}
n = len(CASOS)
for i, (nombre, hu, _) in enumerate(CASOS):
    y = 9.7 - i * 0.92
    x = 6.5
    pos_caso[nombre] = (x, y)
    ax.add_patch(Ellipse((x, y), 3.7, 0.72, fc='#FEF3C7', ec='#D97706', lw=1.5, zorder=3))
    ax.text(x, y + 0.08, nombre, ha='center', va='center', fontsize=9, fontweight='bold', zorder=4)
    ax.text(x, y - 0.17, hu, ha='center', va='center', fontsize=7.5, color='#57534E', zorder=4)


def actor(x, y, nombre):
    ax.plot([x], [y + 0.55], 'o', ms=14, mfc='white', mec='#1C1917', mew=1.8, zorder=5)
    ax.plot([x, x], [y + 0.4, y - 0.15], color='#1C1917', lw=1.8, zorder=5)
    ax.plot([x - 0.3, x + 0.3], [y + 0.25, y + 0.25], color='#1C1917', lw=1.8, zorder=5)
    ax.plot([x, x - 0.25], [y - 0.15, y - 0.65], color='#1C1917', lw=1.8, zorder=5)
    ax.plot([x, x + 0.25], [y - 0.15, y - 0.65], color='#1C1917', lw=1.8, zorder=5)
    ax.text(x, y - 0.95, nombre, ha='center', va='top', fontsize=9.5, fontweight='bold', color='#991B1B')


pos_actor = {}
for lado, x in ((IZQ, 1.6), (DER, 11.4)):
    previo = None
    for nombre in lado:
        ys = [pos_caso[c[0]][1] for c in CASOS if nombre in c[2]]
        y = sum(ys) / len(ys) - 0.1
        if previo is not None and previo - y < 2.4:
            y = previo - 2.4
        pos_actor[nombre] = (x, y)
        previo = y
for nombre, (x, y) in pos_actor.items():
    actor(x, y, nombre)

for nombre, _, actores in CASOS:
    cx, cy = pos_caso[nombre]
    for a in actores:
        ax_, ay = pos_actor[a]
        izquierda = ax_ < 6
        x0 = ax_ + 0.35 if izquierda else ax_ - 0.35
        x1 = cx - 1.8 if izquierda else cx + 1.8
        ax.plot([x0, x1], [ay + 0.25, cy], color='#78716C', lw=1.1, zorder=1)

fig.tight_layout()
os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
fig.savefig(SALIDA, dpi=170)
print('ok', SALIDA)

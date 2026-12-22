#!/usr/bin/env python3
"""Genera la página de cada curso a partir de site/cursos.html.

Las cuatro páginas son cursos.html con otra cabecera (título, descripción, imagen para
compartir y dirección); al cargar, abren la ficha de su curso. NO se editan a mano:
se cambia cursos.html y se vuelve a ejecutar   python3 scripts/generar-cursos.py
"""
import pathlib, re, sys
SITE = pathlib.Path(__file__).resolve().parent.parent / 'site'
CURSOS = {
    'produccion-musical-iniciacion': ('Producción Musical Iniciación', 'Curso de Producción Musical Iniciación en IRL Estudios, Madrid. Aprende a producir desde cero en pop, indie, reggaeton y electrónica. Impartido por turian boy.'),
    'produccion-musical-avanzada': ('Producción Musical Avanzada', 'Curso de Producción Musical Avanzada en IRL Estudios, Madrid: mezcla y mastering en pop, indie, reggaeton y electrónica. Impartido por turian boy.'),
    'diseno-sonoro-audiovisual': ('Diseño Sonoro para audiovisual', 'Curso de Diseño Sonoro para audiovisual en IRL Estudios, Madrid: sonido y efectos para cine, publicidad, podcast y videoarte. Impartido por turian boy.'),
    'directo-en-ableton': ('Directo en Ableton', 'Curso de Directo en Ableton en IRL Estudios, Madrid: lleva tu proyecto musical al directo con hardware y controladores MIDI. Impartido por turian boy.'),
}
base = (SITE / 'cursos.html').read_text(encoding='utf-8')
titulo = re.search(r'<title>(.*?)</title>', base)[1]
desc = re.search(r'<meta name="description" content="(.*?)">', base)[1]
mal = 0
for slug, (nombre, d) in CURSOS.items():
    s = base
    for a, b, n in ((titulo, f'{nombre} — IRL Estudios', 3), (desc, d, 3),
                    ('https://irlestudios.com/cursos.html"', f'https://irlestudios.com/{slug}"', 2),
                    ('assets/og/cursos.jpg', f'assets/og/{slug}.jpg', 2)):
        assert s.count(a) == n, f'cursos.html ha cambiado: «{a}» sale {s.count(a)} veces y se esperaban {n}'
        s = s.replace(a, b)
    s = s.replace('<html lang="es">', '<html lang="es">\n<!-- Página generada con scripts/generar-cursos.py a partir de cursos.html: no editar a mano -->', 1)
    f = SITE / f'{slug}.html'
    if '--comprobar' in sys.argv:
        if f.read_text(encoding='utf-8') != s: print('Desactualizada:', f.name); mal = 1
    else:
        f.write_text(s, encoding='utf-8'); print('Generada:', f.name)
sys.exit(mal)

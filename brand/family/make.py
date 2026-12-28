"""Icons of the Space family. One set of shapes and colours gives every SVG, PNG and ICO.
Needs: pip install cairocffi pillow. Run: python make.py

The mark: four corner brackets, the frame of a window, and inside them the sign of the program.
Every icon starts from the same blue at the top left and ends in the program's own colour at the bottom right.
Each also comes in black and white: `-white` for dark backgrounds, `-black` for light ones, and a `-mono.svg` that takes the text colour."""
import io, math, os, struct
import cairocffi as cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
#        name            stops of the gradient (top left → bottom right)          sign
FAMILY = {
    'space-explore': (('#62B6FF', '#568CFF', '#9A62FF'), '#A56BFF'),
    'space-desk':    (('#62B6FF', '#7C7DFF', '#FF8A6B'), '#FF9A5C'),
    'space-pdf':     (('#62B6FF', '#7F79FF', '#F9518F'), None),
    'space-tools':   (('#62B6FF', '#3FA2EE', '#2CCB97'), None),
}
SIZES = [16, 20, 24, 30, 32, 36, 40, 48, 60, 64, 72, 96, 128, 256]
# The backpack: lucide-react 0.468.0 (ISC), the drawing the program has always had.
BACKPACK = ['M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z', 'M8 10h8', 'M8 18h8',
            'M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6', 'M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2']
K = 0.5522847498


def rgb(h): return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def frame(n):
    """Geometry in pixels of an n×n icon: whole pixels wherever an edge runs straight."""
    m, s = max(0, round(n * .03125)), max(2, round(n * .125))
    arm = round(n * .40625)                                   # length of a bracket's arm from the outer edge
    return m, s, arm, round(n * .22)                          # margin, thickness, arm, outer radius


def brackets(n):
    """The top left bracket as an outline with round ends; the other three are its mirrors."""
    m, s, arm, r = frame(n)
    h, i = s / 2, max(.0, r - s)                              # half thickness, inner radius
    return m, s, arm, r, h, i


def draw_bracket(c, n):
    m, s, arm, r, h, i = brackets(n)
    c.new_path(); c.arc(m + h, m + arm - h, h, 0, math.pi)
    c.line_to(m, m + r); c.arc(m + r, m + r, r, math.pi, 1.5 * math.pi)
    c.line_to(m + arm - h, m); c.arc(m + arm - h, m + h, h, -math.pi / 2, math.pi / 2)
    c.line_to(m + s + i, m + s)
    if i: c.arc_negative(m + s + i, m + s + i, i, 1.5 * math.pi, math.pi)
    c.close_path(); c.fill()


def pill(name, n):
    s = max(2, round(n * .125)); s += (n - s) % 2             # centred on whole pixels
    a = (n - s) // 2
    if name == 'space-explore': L = round(n * .46); L += (n - L) % 2; return a, (n - L) // 2, s, L
    if name == 'space-desk': L = round(n * .36); L += (n - L) % 2; return (n - L) // 2, round(n * .60), L, s


def round_rect(c, x, y, w, h):
    r = min(w, h) / 2; c.new_path(); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    c.arc(x + w - r, y + h - r, r, 0, math.pi / 2); c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.close_path()


def svg_path(c, d):
    """Just enough of the SVG path language for the backpack: M h v H V a z, arcs of a quarter turn."""
    import re
    x = y = 0
    for op, args in re.findall(r'([MmHhVvAaZz])([^MmHhVvAaZz]*)', d):
        v = [float(t) for t in re.findall(r'-?\d*\.?\d+', args)]
        if op == 'M': x, y = v; c.move_to(x, y)
        elif op == 'h': x += v[0]; c.line_to(x, y)
        elif op == 'v': y += v[0]; c.line_to(x, y)
        elif op == 'H': x = v[0]; c.line_to(x, y)
        elif op == 'V': y = v[0]; c.line_to(x, y)
        elif op == 'z': c.close_path()
        elif op == 'a':
            for q in range(0, len(v), 7):
                r, _, _, _, _, dx, dy = v[q:q + 7]            # clockwise quarter circle
                if dx * dy > 0: c.curve_to(x + (K * dx), y, x + dx, y + (1 - K) * dy, x + dx, y + dy) 
                else: c.curve_to(x, y + K * dy, x + (1 - K) * dx, y + dy, x + dx, y + dy) 
                x += dx; y += dy




def paint(name, n, mono=None):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, n, n); c = cairo.Context(s); c.set_antialias(cairo.ANTIALIAS_BEST)
    stops, sign = FAMILY[name]
    g = cairo.LinearGradient(n * .08, n * .08, n * .92, n * .92)
    for k, h in zip((0, .45, 1), stops): g.add_color_stop_rgb(k, *rgb(mono or h))
    c.set_source(g)
    if name == 'space-tools':
        w = 2.2 if n <= 20 else 2 if n <= 32 else 1.85 if n <= 48 else 1.7
        k = n * .95 / (20 + w); c.translate(n / 2, n / 2); c.scale(k, k); c.translate(-12, -12)
        c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
        # the gradient is meant for the icon, not for the 24-unit grid of the drawing
        g = cairo.LinearGradient(4, 2, 20, 22)
        for q, h in zip((0, .45, 1), stops): g.add_color_stop_rgb(q, *rgb(mono or h))
        c.set_source(g); c.push_group()
        c.set_source(g)
        for d in BACKPACK: c.new_path(); svg_path(c, d); c.stroke()
        c.pop_group_to_source(); c.paint()
    else:
        for q in range(4):                                     # the shape is mirrored, the gradient is not
            c.save(); c.push_group(); c.save()
            c.translate(n if q & 1 else 0, n if q & 2 else 0); c.scale(-1 if q & 1 else 1, -1 if q & 2 else 1)
            c.set_source_rgb(0, 0, 0); draw_bracket(c, n); c.restore(); mask = c.pop_group(); c.set_source(g); c.mask(mask); c.restore()
        if sign: c.set_source_rgb(*rgb(mono or sign)); round_rect(c, *pill(name, n)); c.fill()
    # cairo keeps colours multiplied by alpha; PNG and ICO want them whole, or the edges come out dirty
    raw = Image.frombuffer('RGBa', (n, n), bytes(s.get_data()), 'raw', 'BGRa', s.get_stride(), 1).convert('RGBA')
    return raw


def ico(path, frames):
    """Up to 128 px plain 32-bit bitmaps, which every part of Windows reads; 256 px as PNG."""
    out, blobs = [], []
    for im in frames:
        n = im.width
        if n >= 256: b = io.BytesIO(); im.save(b, 'PNG'); blobs.append(b.getvalue()); continue
        px = im.transpose(Image.FLIP_TOP_BOTTOM); row = ((n + 31) // 32) * 4; mask = bytearray(row * n); al = px.getchannel('A').load()
        for y in range(n):
            for x in range(n):
                if al[x, y] == 0: mask[y * row + x // 8] |= 0x80 >> (x % 8)
        blobs.append(struct.pack('<IiiHHIIiiII', 40, n, n * 2, 1, 32, 0, n * n * 4 + len(mask), 0, 0, 0, 0) + px.tobytes('raw', 'BGRA') + bytes(mask))
    off = 6 + 16 * len(frames)
    for im, b in zip(frames, blobs): out.append(struct.pack('<BBBBHHII', im.width % 256, im.width % 256, 0, 0, 1, 32, len(b), off)); off += len(b)
    open(path, 'wb').write(struct.pack('<HHH', 0, 1, len(frames)) + b''.join(out) + b''.join(blobs))


WHITE, BLACK = '#F2F4F7', '#17181A'


def svg(name, mono=False):
    stops, sign = FAMILY[name]; n = 512; f = lambda v: f'{v:g}'
    if name == 'space-tools':
        w = 1.7; k = n * .95 / (20 + w); st = f'translate(256 256) scale({k:.4f}) translate(-12 -12)'
        grad = 'x1="4" y1="2" x2="20" y2="22"'
        body = f'<g transform="{st}" fill="none" stroke="url(#s)" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"><path d="{" ".join(BACKPACK)}"/></g>'
    else:
        m, s, arm, r, h, i = brackets(n); e = m + arm - h; grad = f'x1="{n * .08}" y1="{n * .08}" x2="{n * .92}" y2="{n * .92}"'
        def one(q):
            X = lambda v: f(n - v if q & 1 else v); Y = lambda v: f(n - v if q & 2 else v); w1 = 1 if q in (0, 3) else 0; w0 = 1 - w1
            return (f'M{X(m + s)} {Y(e)}A{f(h)} {f(h)} 0 0 {w1} {X(m)} {Y(e)}V{Y(m + r)}A{r} {r} 0 0 {w1} {X(m + r)} {Y(m)}H{X(e)}'
                    f'A{f(h)} {f(h)} 0 0 {w1} {X(e)} {Y(m + s)}H{X(m + r)}A{f(i)} {f(i)} 0 0 {w0} {X(m + s)} {Y(m + r)}Z')
        body = f'<path fill="url(#s)" d="{"".join(one(q) for q in range(4))}"/>'
        if sign: x, y, a, b = pill(name, n); body += f'<rect x="{x}" y="{y}" width="{a}" height="{b}" rx="{min(a, b) / 2:g}" fill="{sign}"/>'
    if mono: return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}">{body.replace("url(#s)", "currentColor").replace(str(sign), "currentColor")}</svg>\n'
    g = ''.join(f'<stop offset="{o}" stop-color="{h}"/>' for o, h in zip((0, .45, 1), stops))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}"><defs><linearGradient id="s" gradientUnits="userSpaceOnUse" {grad}>{g}</linearGradient></defs>{body}</svg>\n'


if __name__ == '__main__':
    for name in FAMILY:
        frames = [paint(name, n) for n in SIZES]
        ico(f'{HERE}/{name}.ico', frames); paint(name, 512).save(f'{HERE}/{name}.png')
        open(f'{HERE}/{name}.svg', 'w', newline='\n').write(svg(name))
        for tone, ink in (('white', WHITE), ('black', BLACK)):
            ico(f'{HERE}/{name}-{tone}.ico', [paint(name, n, ink) for n in SIZES]); paint(name, 512, ink).save(f'{HERE}/{name}-{tone}.png')
        open(f'{HERE}/{name}-mono.svg', 'w', newline='\n').write(svg(name, True))

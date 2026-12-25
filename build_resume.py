"""Builds resume.pdf for the process-engineering portfolio.

Usage:  python build_resume.py [portfolio-url]
The QR code and the portfolio links point at the URL (default below). Re-run with the
real GitHub Pages address once the repository exists.
"""
import sys, pathlib
import fitz          # PyMuPDF
import segno         # QR code

URL = sys.argv[1] if len(sys.argv) > 1 else 'https://voidsyntax-dev.github.io/portfolio-process/'
SHOW = URL.replace('https://', '').rstrip('/')
HERE = pathlib.Path(__file__).parent
SRC_PHOTO_PDF = pathlib.Path(r'D:\portfolio\resume.pdf')      # the photo is taken from the existing resume
OUT = HERE / 'resume.pdf'
TMP = HERE / '_body.pdf'

PHONE, EMAIL = '+91-8347484899', 'anantmukherjee.che@gmail.com'
LINKEDIN, GITHUB = 'linkedin.com/in/anant-mukherjee-954b27367', 'github.com/voidsyntax-dev'

# ------------------------------------------------------------------ content
def head(left, right, sub_l=None, sub_r=None, lead=''):
    h = '<table class="e"><tr><td class="l"><b>%s</b>%s</td><td class="r"><b>%s</b></td></tr>' % (left, lead, right)
    if sub_l or sub_r:
        h += '<tr><td class="l"><i>%s</i></td><td class="r"><i>%s</i></td></tr>' % (sub_l or '', sub_r or '')
    return h + '</table>'

def proj(title, tools, bullets, brk=False):
    li = ''.join('<li>%s</li>' % b for b in bullets)
    return '<div class="pj%s"><p class="pt"><b>%s</b> | <i>%s</i></p><ul>%s</ul></div>' % (' brk' if brk else '', title, tools, li)

def section(name): return '<h2>%s</h2>' % name

def skill(label, text): return '<p class="sk"><b>%s:</b> %s</p>' % (label, text)

html = ''
html += section('Summary')
html += ('<p class="just">Chemical engineering undergraduate at NIT Calicut with an interest in refinery and process plant '
         'operations. Built a DWSIM crude and vacuum unit with a costed heat-recovery network, the exchanger design tool used '
         'to size it and a crude-selection study from lab data, and completed plant internships at Reliance, IOCL and '
         'Jubilant Ingrevia. Also applies machine learning to plant data.</p>')

html += section('Experience')
html += head('Reliance Industries Limited, VMD Site', 'Dec 2026', 'Intern, Naphtha Cracker Plant', 'Vadodara, Gujarat')
html += ('<ul><li>Observed how the mother NCP plant sets the operating objectives for the naphtha cracker complex, with each '
         'downstream olefins unit depending on its feed rate and product quality, and how safety and SOP compliance are kept '
         'central to meeting production targets without compromising plant reliability.</li></ul>')
html += head('Indian Oil Corporation Limited (IOCL), Gujarat Refinery', 'May 2026 &ndash; Jul. 2026', 'Refinery Intern', 'Vadodara, Gujarat')
html += ('<ul><li>Studied the configuration and operating objectives of the Crude (CDU), Vacuum (VDU), Hydrocracker, Delayed Coker '
         'and FCC units, and mapped the material flows and product routing between them, tracing how primary distillation and '
         'secondary conversion upgrade crude into fuels and linking each stream to the transportation-fuel and product pools.</li></ul>')
html += head('Jubilant Ingrevia', 'Nov. 2025 &ndash; Dec. 2025', 'Production Intern', 'Savli, Gujarat')
html += ('<ul><li>Analyzed the end-to-end production of aqueous choline chloride in a continuous plant, from raw material '
         'handling through concentration, storage and product dispatch.</li></ul>')

html += section('Process Engineering Projects')
html += proj('Heat-Integrated Crude and Vacuum Refinery Flowsheet', 'DWSIM, Python, Pinch Analysis', [
    'Cut crude furnace heat duty from 150 to 45 MW by reusing hot-product heat: about US$17.7 million a year saved, 1.3-year payback, 200,000 t less CO&#8322; a year (estimates).',
    'Modelled a 100,000 barrel-per-day heavy sour crude and vacuum unit in DWSIM, including desalting, light-ends recovery, amine treating and sulphur recovery.',
    'Designed an 18-exchanger preheat network recovering 107 MW, and split the crude into two paths so that pressure drop stays within what the pumps can supply.',
    'Sized the exchangers with my own design tool (12,748 m&sup2; in 76 shells, about US$22.4 million installed).',
    'Switching to a lighter crude such as Upper Zakum would add about US$1.2 million a year in furnace fuel.',
])
html += proj('Recover or Warn: Fault-Tolerant Plant Supervision', 'Reinforcement Learning, MPC, XGBoost', bullets=[
    'An AI controller prevented a plant shutdown in 80&ndash;97% of serious fault tests, against 65% for advanced process control (MPC) and 45% for basic control loops alone (simulated 48-hour runs, four separate trainings).',
    'When a fault appears, the system detects it, adjusts production rate, purge, levels and temperature to keep the plant running, and tells the operator the chance of recovery and the time left to act.',
    'It still saved 65&ndash;83% of runs when faults were more severe than any it had learned from, and never caused a shutdown on a harmless fault (Tennessee Eastman benchmark plant).',
    'Just cutting production at the alarm saved only 48% of cases; the AI moves several settings together.',
])
html += proj('Which Crudes Need a Full Assay?', 'Python, scikit-learn, Refinery Linear Programming', [
    'Picked the best of five unseen crudes 74% of the time, against 54% using API gravity alone, cutting the value lost from $0.80 to $0.27 a barrel (model refinery).',
    'Predicted product yields and sulphur from four quick lab tests instead of a full assay, learning from 182 published assays of 126 crudes.',
    'Showed which purchases are too uncertain to decide: full assays on the riskiest 30% remove about 60% of the remaining losses.',
])
html += proj('Shell-and-Tube Heat Exchanger Design Tool', 'Python, Bell&ndash;Delaware, TEMA', bullets=[
    'Built a design tool that respects pressure-drop and TEMA limits; used it for 17 preheat-train exchangers.',
    'Checked its results against published textbook examples (Sinnott and Kern), with 205 automated tests.',
])

html += section('Data &amp; Machine Learning Projects')
html += proj('Soft Sensor for Ethylbenzene Production', 'Aspen Dynamics, Python, scikit-learn', [
    'Estimated product compositions continuously from ordinary temperature, pressure, flow and level readings, without waiting for an analyser; predictions closely matched simulated plant data (R&sup2; 0.979 for ethylbenzene, 0.892 for trace diethylbenzene).',
])
html += proj('Predictive Maintenance of a Milling Machine', 'Python, scikit-learn, Gradient Boosting', [
    'Detected 84% of machine failures in unseen records, with 95% of its alarms being genuine, and set the alarm level by the cost of a missed failure against a false alarm.',
])

html += section('Technical Skills')
html += skill('Process Simulation', 'Aspen Plus, Aspen HYSYS, Aspen Dynamics, DWSIM, Peng&ndash;Robinson, crude assay characterisation')
html += skill('Refinery &amp; Plant Units', 'crude and vacuum distillation, light-ends recovery, amine treating, MEROX sweetening, Claus sulphur recovery; studied hydrocracker, delayed coker, FCC and naphtha cracker')
html += skill('Design &amp; Integration', 'pinch analysis, heat exchanger networks, Bell&ndash;Delaware, Kern method, TEMA, capital cost and payback, refinery linear programming')
html += skill('Safety &amp; Practice', 'OSHA safety standards, SOP compliance, mass and energy balances')
html += skill('Process Monitoring &amp; ML', 'soft sensors, fault detection and diagnosis, statistical process monitoring (T&sup2;, SPE), scikit-learn, XGBoost, PyTorch, LSTM autoencoder')
html += skill('Languages &amp; Tools', 'Python, <span style="white-space:nowrap;font-family:sans-serif;font-size:9.4pt">C++</span>, MATLAB, NumPy, Pandas, SciPy, Matplotlib, Jupyter, Git / GitHub, Excel')

html += section('Education')
html += head('National Institute of Technology Calicut', 'May 2028', 'B.Tech, Chemical Engineering &mdash; CGPA: 8.78 / 10', 'Kozhikode, Kerala')
html += head('Green Valley High School', '2024', 'CBSE Class XII &mdash; 93.2%', 'Vadodara, Gujarat')
html += head('Bright Day School', '2022', 'CBSE Class X &mdash; 94.8%', 'Vadodara, Gujarat')

html += section('Certifications')
html += '<table class="e"><tr><td class="l">Excel Basics for Data Analysis</td><td class="r"><i>IBM</i></td></tr>'
html += '<tr><td class="l">Introduction to OSHA: Safety Standards and Compliance</td><td class="r"><i>Coursera</i></td></tr></table>'
html += section('Achievements &amp; Recognition')
html += '<table class="e"><tr><td class="l">Top 50 Projects Across India</td><td class="r"><i>Atal Innovation Mission (AIM), 2022</i></td></tr>'
html += '<tr><td class="l">JEE Mains All India Rank 20,972</td><td class="r"><i>2024</i></td></tr>'
html += '<tr><td class="l">JEE Advanced All India Rank 20,466</td><td class="r"><i>2024</i></td></tr></table>'

css = '''
body{margin:0;padding:0;font-family:serif;font-size:10.33pt;line-height:1.210;color:#000}
h2{font-size:12.5pt;font-weight:normal;margin:10.06pt 0 4.12pt 0;padding-bottom:1.5pt;border-bottom:0.6pt solid #000}
p{margin:0}
.just{text-align:justify}
table.e{width:100%;margin:4.12pt 0 0 0;border-collapse:collapse}
td{padding:0;vertical-align:top}
td.l{text-align:left}
td.r{text-align:right}
p.pt{margin:5.49pt 0 0 0}
.pj{page-break-inside:avoid}
.brk{page-break-before:always}
p.sk{margin:2.56pt 0 0 0;text-align:justify}
ul{margin:2.56pt 0 0 0;padding-left:12pt;list-style-type:disc}
li{margin:0 0 1.83pt 0;text-align:justify}
'''

# ------------------------------------------------------------------ body pages
A4 = fitz.paper_rect('a4')
def rectfn(n, filled):
    return A4, (fitz.Rect(36, 118, 559, 808) if n == 0 else fitz.Rect(36, 36, 559, 808)), None

story = fitz.Story(html=html, user_css=css)
writer = fitz.DocumentWriter(str(TMP))
more, n = 1, 0
story.write(writer, rectfn)
writer.close()

# ------------------------------------------------------------------ header on page 1
doc = fitz.open(str(TMP))
pg = doc[0]
F, FB, FI = 'tiro', 'tibo', 'tiit'

# name in small caps
x = 36
for word_i, word in enumerate(['Anant', 'Mukherjee']):
    for k, ch in enumerate(word):
        size = 24 if k == 0 else 19
        t = ch.upper()
        pg.insert_text((x, 40), t, fontname=F, fontsize=size)
        x += fitz.get_text_length(t, fontname=F, fontsize=size) + 0.4
    x += 8

def icon(kind, cx, cy):
    r = 4.2
    sh = pg.new_shape()
    if kind == 'phone':
        sh.draw_rect(fitz.Rect(cx - 2.6, cy - 4.2, cx + 2.6, cy + 4.2), radius=0.25)
        sh.draw_circle((cx, cy + 2.6), 0.55)
    elif kind == 'mail':
        sh.draw_rect(fitz.Rect(cx - 4.3, cy - 3.1, cx + 4.3, cy + 3.1))
        sh.finish(color=(0, 0, 0), fill=None, width=0.8); sh.commit(); sh = pg.new_shape()
        sh.draw_line((cx - 4.3, cy - 3.1), (cx, cy + 0.6)); sh.draw_line((cx, cy + 0.6), (cx + 4.3, cy - 3.1))
    elif kind == 'globe':
        sh.draw_circle((cx, cy), r)
        sh.draw_oval(fitz.Rect(cx - 1.9, cy - r, cx + 1.9, cy + r))
        sh.draw_line((cx - r, cy), (cx + r, cy))
    sh.finish(color=(0, 0, 0), fill=None, width=0.8)
    sh.commit()
    if kind in ('in', 'gh'):
        sh = pg.new_shape()
        if kind == 'in':
            sh.draw_rect(fitz.Rect(cx - 4.2, cy - 4.2, cx + 4.2, cy + 4.2), radius=0.2)
        else:
            sh.draw_circle((cx, cy), 4.4)
        sh.finish(color=(0, 0, 0), fill=(0, 0, 0)); sh.commit()
        label = 'in' if kind == 'in' else 'G'
        w = fitz.get_text_length(label, fontname='hebo', fontsize=6.2)
        pg.insert_text((cx - w / 2, cy + 2.2), label, fontname='hebo', fontsize=6.2, color=(1, 1, 1))

rows = [('phone', PHONE, None), ('mail', EMAIL, 'mailto:' + EMAIL), ('in', LINKEDIN, 'https://www.' + LINKEDIN),
        ('gh', GITHUB, 'https://' + GITHUB), ('globe', SHOW, URL)]
y = 58
for kind, text, link in rows:
    icon(kind, 41, y - 3.2)
    pg.insert_text((52, y), text, fontname=F, fontsize=9.3)
    if link:
        pg.insert_link({'kind': fitz.LINK_URI, 'from': fitz.Rect(52, y - 9, 52 + fitz.get_text_length(text, fontname=F, fontsize=9.3), y + 2.5), 'uri': link})
    y += 12.8

# QR (vector), pointing at the portfolio
qr = segno.make(URL, error='m', boost_error=False)
mat = [list(r) for r in qr.matrix]
N = len(mat)
quiet = 0
size = 78
cell = size / N
qx, qy = 386, 24
pg.draw_rect(fitz.Rect(qx - 2, qy - 2, qx + size + 2, qy + size + 2), color=None, fill=(1, 1, 1))
sh = pg.new_shape()
for r_i, row in enumerate(mat):
    for c_i, v in enumerate(row):
        if v:
            sh.draw_rect(fitz.Rect(qx + c_i * cell, qy + r_i * cell, qx + (c_i + 1) * cell + 0.15, qy + (r_i + 1) * cell + 0.15))
sh.finish(color=None, fill=(0, 0, 0)); sh.commit()
cap = 'Portfolio'
cw = fitz.get_text_length(cap, fontname=FI, fontsize=8.5)
pg.insert_text((qx + size / 2 - cw / 2, qy + size + 11), cap, fontname=FI, fontsize=8.5)
pg.insert_link({'kind': fitz.LINK_URI, 'from': fitz.Rect(qx, qy, qx + size, qy + size + 14), 'uri': URL})

# photo from the existing resume
src = fitz.open(str(SRC_PHOTO_PDF))
img = max(src[0].get_images(full=True), key=lambda i: i[2] * i[3] if i[5] != 'DeviceGray' else 0)
data = src.extract_image(img[0])['image']
px, py, pw, ph = 490, 24, 69, 89
pg.insert_image(fitz.Rect(px, py, px + pw, py + ph), stream=data, keep_proportion=False)
pg.draw_rect(fitz.Rect(px, py, px + pw, py + ph), color=(0.55, 0.55, 0.55), width=0.6)

# ---- project titles link to their repositories
_GH = 'https://github.com/voidsyntax-dev'
_CHEME = _GH + '/Chemical-Engineering-Projects/tree/main/'
LINKS = {
    'Soft Sensor for Ethylbenzene Production': _CHEME + 'Soft%20Sensor%20for%20Ethylbenzene%20Production',
    'Predictive Maintenance of a Milling Machine': _CHEME + 'Predictive%20Maintenance%20of%20Milling%20Machine',
    'Which Crudes Need a Full Assay?': _CHEME + 'Crude%20Assay%20Predictor',
    'Heat-Integrated Crude and Vacuum Refinery Flowsheet': _CHEME + 'Crude%20and%20Vacuum%20Refinery%20Flowsheet%20with%20Heat%20Integration%20(DWSIM)',
    'Shell-and-Tube Heat Exchanger Design Tool': _CHEME + 'Shell%20and%20Tube%20heat%20exchanger%20design',
    'Recover or Warn: Fault-Tolerant Plant Supervision': _CHEME + 'Tennessee%20Eastman%20recover-or-warn',
}
for _title, _url in LINKS.items():
    _found = 0
    for _pg in doc:
        for _r in _pg.search_for(_title) or _pg.search_for(_title.replace("fi", "\ufb01")):   # the PDF may store fi as one ligature character
            if _r.x0 < 90:                     # only the project heading, which starts at the left margin
                _pg.insert_link({'kind': fitz.LINK_URI, 'from': fitz.Rect(36, _r.y0 + 2.5, _r.x1, _r.y1 - 3), 'uri': _url}); _found += 1
    assert _found == 1, (_title, _found)

doc.set_metadata({'title': 'Anant Mukherjee - Resume', 'author': 'Anant Mukherjee'})
doc.save(str(OUT), garbage=3, deflate=True)
print('pages:', doc.page_count, 'url:', URL)
doc.close(); src.close()
try:
    TMP.unlink()
except OSError:
    pass

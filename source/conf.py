project = 'How to Doc - Technical Documents 2026'
html_title = project
release = '1.0'
html_theme = 'sphinx_rtd_theme'
html_static_path = ['_static']
html_css_files = ['custom_overrides.css']
exclude_patterns = ['**/_static/**', '**/_images/**']
html_logo = '_static/project_logo.svg'
# AutoDoc inline begin
html_css_files = list(globals().get('html_css_files', [])) + ['autodoc-inline.css']
latex_elements = globals().get('latex_elements', {})
latex_elements.update(preamble=latex_elements.get('preamble','') + '\n\\expandafter\\def\\csname DUroleadfmt-bx00635e\\endcsname#1{\\textcolor[HTML]{00635E}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx142e40\\endcsname#1{\\textcolor[HTML]{142E40}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx164e63\\endcsname#1{\\textcolor[HTML]{164E63}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx17324d\\endcsname#1{\\textcolor[HTML]{17324D}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx173a5e\\endcsname#1{\\textcolor[HTML]{173A5E}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx23384b\\endcsname#1{\\textcolor[HTML]{23384B}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx246a8d\\endcsname#1{\\textcolor[HTML]{246A8D}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx263942\\endcsname#1{\\textcolor[HTML]{263942}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bx4f81bd\\endcsname#1{\\textcolor[HTML]{4F81BD}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-bxffffff\\endcsname#1{\\textcolor[HTML]{FFFFFF}{\\textbf{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-ix\\endcsname#1{\\textit{#1}}\n\\expandafter\\def\\csname DUroleadfmt-ix087f8c\\endcsname#1{\\textcolor[HTML]{087F8C}{\\textit{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-ix4f81bd\\endcsname#1{\\textcolor[HTML]{4F81BD}{\\textit{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-ix506070\\endcsname#1{\\textcolor[HTML]{506070}{\\textit{#1}}}\n\\expandafter\\def\\csname DUroleadfmt-x087f8c\\endcsname#1{\\textcolor[HTML]{087F8C}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x142e40\\endcsname#1{\\textcolor[HTML]{142E40}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x17354a\\endcsname#1{\\textcolor[HTML]{17354A}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x193744\\endcsname#1{\\textcolor[HTML]{193744}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x193a4e\\endcsname#1{\\textcolor[HTML]{193A4E}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x233746\\endcsname#1{\\textcolor[HTML]{233746}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x23384b\\endcsname#1{\\textcolor[HTML]{23384B}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x263942\\endcsname#1{\\textcolor[HTML]{263942}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x283744\\endcsname#1{\\textcolor[HTML]{283744}{#1}}\n\\expandafter\\def\\csname DUroleadfmt-x445d70\\endcsname#1{\\textcolor[HTML]{445D70}{#1}}\n')
# AutoDoc inline end

html_js_files = ['spx_toggle.js', 'spx_anim.js', 'spx_img_click.js', 'spx_pdf_download.js', 'autodoc-reader-contrast.js']

latex_engine = 'pdflatex'

latex_toplevel_sectioning = 'section'

# Ensure LaTeX assets are copied to build directory
try:
    latex_additional_files
except NameError:
    latex_additional_files = []
for _p in ['_static/header.png', '_static/footer.png']:
    if _p not in latex_additional_files:
        latex_additional_files.append(_p)

# SPX_ENSURE_BABEL
latex_elements = globals().get('latex_elements', {})
_spx_lang = globals().get('language', 'en') or 'en'
if not isinstance(_spx_lang, str) or not _spx_lang.strip():
    _spx_lang = 'en'
_spx_lang_norm = _spx_lang.strip().lower().replace('_', '-')
_spx_lang_map = {'en': 'english', 'en-us': 'english', 'en-gb': 'british'}
_spx_lang_final = _spx_lang_map.get(_spx_lang_norm, _spx_lang_norm or 'english')
if not latex_elements.get('babel'):
    latex_elements['babel'] = r'\usepackage[' + _spx_lang_final + ']{babel}'

# Prevent even-page blanks and simplify Sphinx maketitle
# AutoDoc: HTML branding
html_show_copyright = True
html_show_sphinx = False
copyright = ', '.join(filter(None, ['2026', 'PHYTEC']))
# End AutoDoc: HTML branding

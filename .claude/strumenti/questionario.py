"""Legge il messaggio WhatsApp del questionario (blocco "— SP-QUESTIONARIO v1 —") e prepara:
- coppia.json con tutte le risposte
- i prompt per Google Flow (acquerello della location e busta con ceralacca)
uso: python3 questionario.py messaggio.txt [cartella_uscita]
"""
import json, re, sys, pathlib

PALETTE = {
    'vendemmia': 'ivory white, sage green, antique gold and a touch of wine red',
    'mediterraneo': 'soft white, ultramarine blue, lemon yellow and olive green',
    'agrumi': 'warm cream, orange, lemon yellow and leaf green',
    'cipria': 'blush pink, dusty rose, ivory and champagne',
    'notte e oro': 'ivory, deep navy, antique gold and eucalyptus green',
    'scegliete voi': 'a light, airy palette that suits the place',
}
LUCE = {
    'mattino': 'fresh clear morning light, pale blue sky',
    'pieno giorno': 'bright daylight, vivid but soft colors',
    'tramonto': 'soft golden sunset sky with apricot and rose tones',
    'sera con luci': 'early evening, lavender dusk sky, warm string lights and candles glowing',
}
CERA = {'blu notte': 'deep navy blue', 'bordeaux': 'deep burgundy', 'verde salvia': 'sage green',
        'oro': 'antique gold', 'bianco perla': 'pearl white', 'rosa cipria': 'dusty rose pink'}


def leggi(testo):
    m = re.search(r'SP-QUESTIONARIO v1 —(.*?)— fine —', testo, re.S)
    if not m:
        raise SystemExit('Blocco SP-QUESTIONARIO non trovato nel messaggio')
    d = {}
    for riga in m.group(1).strip().splitlines():
        if ':' in riga:
            k, v = riga.split(':', 1)
            v = v.strip()
            d[k.strip()] = '' if v == '—' else v
    for k in ('animazione', 'rsvp_chiedi', 'info'):
        d[k] = [x.strip() for x in d.get(k, '').split(',') if x.strip()]
    return d


def prompt_acquerello(d):
    luogo = d.get('luogo_ricevimento') or d.get('luogo_cerimonia')
    if d.get('soggetto') == 'luogo della cerimonia':
        luogo = d.get('luogo_cerimonia')
    extra = []
    if d.get('fiori_simboli'):
        extra.append(f"with {d['fiori_simboli']} (translate to English) in the foreground")
    if d.get('dettaglio_personale'):
        extra.append(f"a small discreet detail: {d['dettaglio_personale']} (translate to English)")
    return (
        "Delicate hand-painted watercolor illustration on textured cold-press paper, vertical 9:16 wedding invitation artwork. "
        f"The wedding venue {luogo}: faithful to the reference photos, focus on {d.get('scorcio', '')} (translate to English). "
        f"{LUCE.get(d.get('luce'), LUCE['tramonto'])}. Palette: {PALETTE.get(d.get('palette'), PALETTE['scegliete voi'])}. "
        f"Mood: {d.get('atmosfera', 'romantic')}. " + ('; '.join(extra) + '. ' if extra else '') +
        "Loose elegant watercolor washes, fine ink details, lots of soft white paper at the top for text. "
        "No people, no text, no letters, no signature.")


def prompt_busta(d):
    ini = d.get('iniziali_sigillo') or ''.join(n.strip()[:1] for n in d.get('nomi', '').split('&'))
    return ("Photorealistic top-down photo, vertical 9:16. A closed ivory cotton paper envelope on a natural linen tablecloth, "
            f"soft warm window light. The flap is sealed with a real {CERA.get(d.get('ceralacca'), 'deep navy blue')} wax seal "
            f"with irregular organic edges and raised relief: an elegant serif monogram with the letters {ini} intertwined, "
            "surrounded by a thin wreath of leaves. A small sprig of flowers next to the seal. No other text, no hands, no people.")


if __name__ == '__main__':
    testo = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
    out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '.')
    out.mkdir(parents=True, exist_ok=True)
    d = leggi(testo)
    d['prompt_acquerello'] = prompt_acquerello(d)
    d['prompt_busta'] = prompt_busta(d)
    (out / 'coppia.json').write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(d, ensure_ascii=False, indent=2))

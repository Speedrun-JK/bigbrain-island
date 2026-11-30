# Usage: python update_seats.py seats.csv EPISODE FUEL_LITRES
# seats.csv columns: Seat,Username,Golden  (the seat table Claude sends each episode; Golden = GOLD or empty)
import csv, json, sys
rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')))
seats = [[int(r['Seat']), '' if r['Username'] in ('', '(reserved)') else r['Username'].strip(), (r.get('Golden') or '').upper() == 'GOLD'] for r in rows]
json.dump({'episode': int(sys.argv[2]), 'followers': sum(1 for s in seats if s[1]), 'fuel': int(sys.argv[3]), 'seats': seats}, open('data/seats.json', 'w'), separators=(',', ':'))
print('saved', len(seats), 'seats')

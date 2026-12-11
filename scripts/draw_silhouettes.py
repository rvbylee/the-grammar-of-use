"""Build original vector silhouettes for the atlas, including fallbacks for unavailable photographs.
These drawings are schematic interpretations, not traced source photographs.
"""
from pathlib import Path
import re
R=Path(__file__).resolve().parents[1]
def p(d): return f'<path d="{d}" fill-rule="evenodd"/>'
def rect(x,y,w,h,r=0):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>'
def circle(x,y,r):return f'<circle cx="{x}" cy="{y}" r="{r}"/>'
def line(x1,y1,x2,y2,sw=5):return f'<path d="M{x1} {y1}L{x2} {y2}" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round"/>'
def path(d):return p(d)
def combine(*s):return ''.join(s)
def outline(x,y,w,h,b=5):return p(f'M{x} {y}h{w}v{h}h-{w}ZM{x+b} {y+b}v{h-b*2}h{w-b*2}v-{h-b*2}Z')
def grid(x,y,n,m,s=6,g=3):return combine(*(rect(x+i*(s+g),y+j*(s+g),s,s,1) for i in range(n) for j in range(m)))
def wheel(x,y,r):return p(f'M{x-r} {y}a{r} {r} 0 1 0 {r*2} 0a{r} {r} 0 1 0 -{r*2} 0Z M{x-r+4} {y}a{r-4} {r-4} 0 1 1 {2*(r-4)} 0a{r-4} {r-4} 0 1 1 -{2*(r-4)} 0Z')
S=[]
S+=[combine(p('M10 24H63L76 34V44H10Z M14 42H29V94H14Z M58 43H72V94H58Z'),circle(68,46,8),line(66,47,92,25,6),line(67,47,89,74,6),line(67,46,40,63,6))]
S+=[combine(outline(28,7,44,86,5),grid(40,22,3,3,5,3),rect(38,57,25,4),rect(44,83,12,3,1))]
S+=[combine(p('M23 9H72L80 20V92H20V32Z M32 24V48H68V24Z M34 61V66H66V61Z M34 76V81H64V76Z'),grid(35,51,4,1,5,2))]
S+=[combine(p('M5 80H26L81 17H96V27H86L31 90H5Z'),p('M6 69H20L76 7H95V12H80L24 75H6Z'),*(line(x,y,x+11,y,2) for x,y in [(25,72),(35,62),(45,50),(55,39),(65,27)]))]
S+=[combine(p('M9 31H91V42H9Z M8 50H92V62H8Z M13 60H21V92H13Z M79 60H87V92H79Z'),line(12,52,12,28,4),line(49,52,49,29,5),line(88,52,88,29,4))]
S+=[combine(p('M22 26Q22 18 32 18H70Q80 18 80 27V92H22Z M34 32V44H68V32Z M35 62V82H67V62Z'),p('M36 62Q50 50 66 62L65 68Q50 58 37 68Z'))]
S+=[combine(p('M11 10Q50 -2 89 10V91H11Z M18 17V84H45V12Z M55 12V84H82V17Z'),line(50,11,50,88,4),line(24,51,76,51,3))]
S+=[combine(p('M17 9H70L76 19V51H26V88H18Z M25 16V42H65V16Z'),p('M23 48H94L99 59H23Z M68 58H91V90H68Z'),rect(12,90,82,5))]
S+=[combine(p('M37 5H70Q78 5 78 13V67Q78 73 70 73H37Q29 73 29 65V13Q29 5 37 5Z M37 14a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M37 35a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z M37 56a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z'),rect(49,72,8,24))]
S+=[combine(p('M11 17Q11 7 22 7H78Q89 7 89 17V94H79V22H21V94H11Z'),circle(50,30,7),p('M44 38H56L61 60L58 89H52L50 64L47 89H40L39 60Z'),line(43,42,29,29,5),line(56,42,70,29,5))]
S+=[combine(rect(47,4,7,90),rect(30,26,40,36,4),circle(50,45,9),rect(35,71,30,5))]
S+=[combine(outline(17,6,66,87,4),rect(49,12,2,74),rect(21,13,28,75),rect(52,13,27,75),rect(86,37,10,21,2))]
S+=[combine(p('M17 4H76L83 18V94H17Z M26 15V45H72V15Z M30 55V60H69V55Z M30 75V82H69V75Z'),grid(28,62,6,1,5,2))]
S+=[combine(p('M38 8H62Q73 8 73 19V58H27V19Q27 8 38 8Z M36 17V34H64V17Z M39 43V49H61V43Z'),rect(46,57,8,37),rect(31,93,38,4))]
S+=[combine(p('M26 6H74Q78 6 79 14L76 91H22L21 14Q22 6 26 6Z M30 15V45H70V15Z'),grid(33,53,3,4,7,4))]
S+=[combine(p('M12 9H88V93H12Z M19 18V29H52V18Z M63 18V29H79V18Z M25 58a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z'),circle(50,58,19))]
S+=[combine(p('M13 5H88V94H13Z M20 15V70H64V15Z M70 19V44H81V19Z M25 80V88H77V80Z'),*(rect(24+i*13,22+j*15,8,12,2) for i in range(3) for j in range(3)))]
S+=[combine(p('M21 14H70L82 35V90H21Z M28 22V48H72V22Z'),rect(32,57,35,4),rect(40,68,19,13,2))]
S+=[combine(wheel(25,72,19),wheel(82,72,15),line(25,72,44,40,4),line(44,40,59,71,4),line(59,71,25,72,4),line(59,71,76,40,4),line(76,40,82,72,4),line(44,40,76,40,4),line(34,37,47,37,5),line(74,27,86,27,5),rect(6,88,91,6),rect(9,48,7,40))]
S+=[combine(p('M5 84L80 29H96V92H5Z'),line(5,69,79,13,4),line(79,13,97,13,4),line(20,58,20,81,3),line(48,35,48,61,3),line(78,14,78,32,3))]
S+=[combine(outline(8,8,84,84,4),p('M14 14H40V86H14Z M60 14H86V86H60Z'),line(45,50,30,50,3),line(55,50,70,50,3))]
S+=[combine(circle(36,50,21),rect(31,37,49,15,7),rect(75,40,15,9,3),circle(36,50,6))]
S+=[combine(p('M5 92V75H24V59H42V42H60V26H78V9H96V92Z'),combine(line(10,68,82,3,4),line(27,52,27,64,3),line(64,20,64,33,3)))]
S+=[combine(p('M25 12H72L77 20V55H23V19Z M22 56H79V66H22Z M25 65H33V94H25Z M68 65H76V94H68Z'),line(16,48,25,55,4),line(85,48,77,55,4))]
S+=[combine(p('M18 29H83V48Q83 55 72 59H55V93H38V59H28Q18 59 18 48Z'),line(61,28,61,15,5),line(61,15,78,15,5),rect(29,44,43,5))]
S+=[combine(outline(12,6,76,89,4),rect(18,10,58,80),circle(70,54,4),rect(83,18,7,70))]
S+=[combine(p('M8 26L42 12L52 20V91H8Z M63 21L88 29V91H63Z'),p('M24 28L45 19L45 30L24 39Z'),line(43,42,70,42,5),line(43,44,62,68,5))]
S+=[combine(p('M13 25L72 12L84 18V57L24 72L13 63Z M16 29V58L23 62V31Z'),rect(72,17,17,39,2),line(25,66,36,86,5),line(36,86,13,86,5),circle(82,37,5))]
S+=[combine(p('M29 6H71Q77 6 77 15V85Q77 94 70 94H29Q23 94 23 85V15Q23 6 29 6Z M37 24a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z M39 69a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z'))]
S+=[combine(p('M21 42Q21 18 50 15Q79 18 79 42L82 77Q80 91 50 94Q20 91 18 77Z'),rect(43,26,14,3),rect(41,84,18,2))]
S+=[combine(p('M27 5H74V63H27Z M32 12V46H69V12Z'),circle(50,53,4),rect(46,63,8,28),rect(29,91,42,5))]
S+=[combine(p('M30 9H72V90H30Z M37 17V45H65V17Z M37 59V64H65V59Z'),rect(43,66,16,15,3))]
S+=[combine(outline(12,8,76,86,9),rect(20,12,9,80),rect(71,12,9,80),rect(67,22,13,8))]
S+=[combine(p('M37 24H66Q72 24 72 32V89H30V32Q30 24 37 24Z M37 38V60H65V38Z'),rect(44,6,13,21),rect(41,68,18,9,4))]
S+=[combine(p('M18 15L71 8L85 20L68 45L44 45L34 89H21L17 80L26 44L14 35Z M25 20L69 15L76 22L66 33L24 36Z'),line(25,88,15,96,4))]
S+=[combine(p('M18 8H83V60H18Z M24 14V48H77V14Z'),p('M25 60H76L82 91H18Z'),rect(12,91,77,5))]
S+=[combine(outline(4,24,92,54,3),grid(10,30,10,4,6,2),rect(27,64,42,6,1))]
S+=[combine(p('M50 8Q76 8 79 44V69Q76 91 50 92Q24 91 21 69V44Q24 8 50 8Z'),rect(47,15,6,25,2),line(50,8,50,0,2))]
S+=[combine(outline(29,4,42,92,5),circle(50,89,2),rect(43,8,14,2))]
S+=[combine(p('M13 36Q13 27 23 27H77Q87 27 87 36V80H13Z M23 39V62H77V39Z'),rect(23,79,9,9),rect(69,79,9,9))]
S+=[combine(p('M37 6H63Q69 6 69 13V88Q69 94 63 94H37Q31 94 31 88V13Q31 6 37 6Z'),circle(50,21,7),grid(40,35,3,6,5,3))]
S+=[combine(p('M5 25H95V78H5Z M11 31V70H72V31Z M78 32V44H90V32Z'),circle(84,58,5),rect(14,79,8,5),rect(79,79,8,5))]
S+=[combine(p('M28 21Q29 13 40 13H62Q71 13 72 22L76 75H18L24 34L9 24L9 15L28 29Z M75 27Q94 19 95 39V57Q94 71 76 68V62Q88 63 88 54V40Q88 30 75 34Z'),rect(15,75,66,11,2),rect(37,8,28,6,2))]
S+=[combine(p('M31 33H69V92H31Z M42 20H60V33H42Z'),rect(46,10,31,8,2),rect(44,12,8,15),rect(69,13,10,10,2))]
S+=[combine(p('M18 10H83Q91 10 91 20V67Q91 76 81 76H19Q9 76 9 67V20Q9 10 18 10Z M20 58V66H80V58Z'),rect(24,79,52,5))]
S+=[combine(p('M19 13L28 7L86 82L77 89Z M13 18L22 12L80 87L71 93Z'),rect(69,70,24,22,4),rect(74,75,14,7,2))]
S+=[combine(p('M8 18H24L40 75H87L91 82H33L17 25H8Z M26 31H97L87 67H37Z'),*(line(x,34,x+8,65,2) for x in [42,55,68,81]),wheel(41,89,7),wheel(84,89,7))]
S+=[combine(p('M19 11H82V94H19Z M28 32V45H73V32Z M28 53V59H73V53Z'),rect(33,64,35,6))]
S+=[combine(p('M16 26Q16 8 35 8H67Q86 8 86 26V58H16Z M23 30V41H78V30Z'),rect(46,58,9,36),rect(33,93,35,4))]
S+=[combine(p('M5 45Q7 11 50 7Q92 11 95 45Q83 34 68 45Q58 34 50 45Q40 34 27 45Q15 34 5 45Z'),line(50,5,50,88,4),p('M48 85Q48 94 57 94Q67 94 67 83H62Q62 89 57 89Q53 89 53 85Z'))]
# Flatten the one stair-case entry, which was declared as a tuple of two SVG pieces.
# S must contain exactly 50; stairs was added as two list entries, combine those.

assert len(S)==50,len(S)
rows=[x.split('\t') for x in (R/'scripts/artifacts.tsv').read_text().splitlines()]
for row,sh in zip(rows,S):
    slug=re.sub(r'[^a-z0-9]+','-',row[0].lower()).strip('-')
    (R/'assets/silhouettes'/f'{slug}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="#ff0000" color="#ff0000">{sh}</svg>')
print('50 original outline drawings created')

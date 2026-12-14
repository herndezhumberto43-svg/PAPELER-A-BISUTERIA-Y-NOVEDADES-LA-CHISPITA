# Genera los 15 anuncios de diciembre en HTML (1080 x 1350, formato vertical 4:5).
# Uso:  python3 anuncios.py && node render.js
import base64, pathlib

AQUI = pathlib.Path(__file__).parent
LOGO = "data:image/jpeg;base64," + base64.b64encode((AQUI / "logo.jpg").read_bytes()).decode()

FONTS = ("https://fonts.googleapis.com/css2?family=Lilita+One&family=Fredoka:wght@500;600;700"
         "&family=Pacifico&family=Caveat:wght@700&family=Bebas+Neue&family=Noto+Color+Emoji&display=block")

BASE_CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Fredoka','Noto Color Emoji',sans-serif;color:#fff;position:relative;background:#0A0A0D}
.e{font-family:'Noto Color Emoji';line-height:1}
.lil{font-family:'Lilita One','Noto Color Emoji';font-weight:400;letter-spacing:.5px}
.pac{font-family:'Pacifico','Noto Color Emoji'}
.cav{font-family:'Caveat','Noto Color Emoji'}
.beb{font-family:'Bebas Neue','Noto Color Emoji';letter-spacing:2px}
.abs{position:absolute}
.abs:not(i){z-index:5}
.sub{text-shadow:0 2px 8px rgba(0,0,0,.25)}
.center{text-align:center}
.foot{position:absolute;left:0;right:0;bottom:0;height:170px;background:#0A0A0D;border-top:6px solid #FF1E8A;
  display:flex;align-items:center;gap:26px;padding:0 44px;z-index:20}
.foot img{width:132px;height:119px;border-radius:22px;object-fit:cover;border:4px solid #fff}
.foot .t{font-size:25px;line-height:1.35;color:#F6F3F8;font-weight:600}
.foot .t b{color:#FF4DA6}
.foot .wa{margin-left:auto;background:#25D366;color:#06210F;border-radius:999px;padding:16px 26px;font-weight:700;font-size:30px;white-space:nowrap}
.pill{display:inline-block;border-radius:999px;padding:12px 30px;font-weight:700}
.snow{position:absolute;border-radius:50%;background:#fff;opacity:.55}
"""

FOOT = f"""<div class="foot"><img src="{LOGO}" alt="">
<div class="t"><b>La Chispita</b> · Papelería, Bisutería y Novedades<br>📍 C. 134 x 55 y 53, Col. El Porvenir, Mérida</div>
<div class="wa">💬 999 228 1699</div></div>"""


def nieve(n, seed, area=(1080, 1180), tam=(6, 18), color="#fff", op=.5):
    # puntos pseudoaleatorios reproducibles
    x = seed
    out = []
    for _ in range(n):
        x = (x * 1103515245 + 12345) % 2**31
        a = x % area[0]
        x = (x * 1103515245 + 12345) % 2**31
        b = x % area[1]
        x = (x * 1103515245 + 12345) % 2**31
        s = tam[0] + x % (tam[1] - tam[0])
        out.append(f'<i class="snow" style="left:{a}px;top:{b}px;width:{s}px;height:{s}px;background:{color};opacity:{op}"></i>')
    return "".join(out)


def confeti(n, seed, colores=("#FF1E8A", "#FFD23F", "#3BD6C6", "#fff", "#FF8A00"), op=.9):
    x = seed
    out = []
    for i in range(n):
        x = (x * 1103515245 + 12345) % 2**31; a = x % 1080
        x = (x * 1103515245 + 12345) % 2**31; b = x % 1180
        x = (x * 1103515245 + 12345) % 2**31; r = x % 180
        c = colores[i % len(colores)]
        out.append(f'<i class="abs" style="left:{a}px;top:{b}px;width:14px;height:30px;border-radius:4px;background:{c};transform:rotate({r}deg);opacity:{op}"></i>')
    return "".join(out)


ADS = []

def ad(nombre, css, body):
    ADS.append((nombre, css, body))

# 01 — 15 dic: arranque de temporada
ad("01-temporada-de-regalos", """
body{background:radial-gradient(900px 700px at 50% 35%,#FF4DA6,#C2005F 60%,#5A0030)}
.h{top:90px;left:0;right:0;font-size:118px;line-height:1;text-shadow:0 8px 0 #0A0A0D}
.h span{display:block;color:#FFE27A}
.gifts{top:470px;left:0;right:0;font-size:150px;letter-spacing:10px}
.sub{top:690px;left:60px;right:60px;font-size:40px;font-weight:600;line-height:1.4}
.tag{top:860px;left:0;right:0}
.tag .pill{background:#0A0A0D;color:#fff;font-size:46px;border:4px solid #FFE27A}
.tag .pill b{color:#FFE27A}
.note{top:1000px;left:0;right:0;font-size:36px;font-weight:600;opacity:.95}
""", nieve(45, 7) + """
<div class="abs center h lil">¡LLEGÓ LA<span>TEMPORADA</span>DE REGALOS!</div>
<div class="abs center gifts e">🎁🧸🎄🎁</div>
<div class="abs center sub">Juguetes · Peluches · Bisutería<br>Papelería · Novedades</div>
<div class="abs center tag"><span class="pill lil">Todo para el <b>24</b> y el <b>31</b> ✨</span></div>
<div class="abs center note">Ven a escogerlos o pídelos por WhatsApp</div>
""")

# 02 — 16 dic: posadas / intercambio
ad("02-intercambio-de-regalos", """
body{background:#0A0A0D}
.stripe{top:0;left:0;right:0;height:22px;background:repeating-linear-gradient(90deg,#FF1E8A 0 60px,#FFD23F 60px 120px,#3BD68A 120px 180px)}
.k{top:90px;left:0;right:0;font-size:44px;color:#FFD23F;letter-spacing:6px}
.h{top:150px;left:40px;right:40px;font-size:112px;line-height:1}
.h em{font-style:normal;color:#FF1E8A}
.paper{top:430px;left:200px;width:680px;height:330px;background:#FFF8E7;color:#222;border-radius:12px;
  transform:rotate(-4deg);box-shadow:0 20px 40px rgba(0,0,0,.6);padding:40px 50px;
  background-image:repeating-linear-gradient(#FFF8E7 0 58px,#E9D9B5 58px 60px)}
.paper .a{font-size:42px;color:#777}
.paper .n{font-size:110px;color:#C2005F;line-height:1.05}
.paper .e2{position:absolute;right:30px;bottom:24px;font-size:80px}
.sub{top:840px;left:80px;right:80px;font-size:42px;line-height:1.35;font-weight:600}
.sub b{color:#FFD23F}
.pos{top:1040px;left:0;right:0;font-size:36px;color:#FF4DA6;font-weight:700}
""", """
<div class="abs stripe"></div>
<div class="abs center k beb">TEMPORADA DE POSADAS</div>
<div class="abs center h lil">¿TE TOCÓ <em>INTERCAMBIO?</em></div>
<div class="abs paper"><div class="a">Me tocó...</div><div class="n cav">¡¿Quién es?! 😅</div><div class="e2 e">🎁</div></div>
<div class="abs center sub">Aunque no lo conozcas bien,<br>aquí encuentras <b>el regalo perfecto</b><br>para cualquier presupuesto</div>
<div class="abs center pos">🧸 Peluches · 💍 Bisutería · 📒 Papelería · ✨ Novedades</div>
""")

# 03 — 17 dic: juguetes
ad("03-juguetes", """
body{background:#FFD23F}
.h{top:60px;left:30px;right:30px;font-size:96px;line-height:1;color:#0A0A0D}
.h span{color:#FF1E8A;display:block}
.grid{top:350px;left:70px;right:70px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px}
.grid div{background:#fff;border-radius:34px;height:200px;display:flex;align-items:center;justify-content:center;
  font-size:120px;box-shadow:0 10px 0 #0A0A0D;border:5px solid #0A0A0D}
.grid div:nth-child(odd){background:#FF4DA6}
.grid div:nth-child(3n){background:#3BD6C6}
.sub{top:870px;left:60px;right:60px;font-size:48px;color:#0A0A0D;font-weight:700;line-height:1.25}
.cta{top:1040px;left:0;right:0}
.cta .pill{background:#0A0A0D;color:#FFD23F;font-size:44px}
""", """
<div class="abs center h lil">JUGUETES QUE<span>ENCIENDEN SONRISAS</span></div>
<div class="abs grid e"><div>🧸</div><div>🚗</div><div>🪀</div><div>🎲</div><div>🦖</div><div>🪁</div><div>⚽</div><div>🧩</div></div>
<div class="abs center sub">El regalo que van a recordar<br>este 24 y 31 🎄</div>
<div class="abs center cta"><span class="pill lil">¡Ven a verlos en tienda!</span></div>
""")

# 04 — 18 dic: peluches
ad("04-peluches", """
body{background:linear-gradient(180deg,#FFE3F0,#FFB8D9)}
.hearts{font-size:56px;opacity:.6}
.h{top:70px;left:0;right:0;font-size:116px;color:#C2005F;line-height:1.15}
.big{top:330px;left:0;right:0;font-size:390px;filter:drop-shadow(0 25px 25px rgba(194,0,95,.35))}
.sub{top:830px;left:60px;right:60px;font-size:50px;color:#5A0030;font-weight:700;line-height:1.3}
.sub b{color:#FF1E8A}
.tag{top:1020px;left:0;right:0}
.tag .pill{background:#FF1E8A;color:#fff;font-size:40px}
""", """
<div class="abs e hearts" style="left:70px;top:380px">💗</div><div class="abs e hearts" style="right:90px;top:340px">💕</div>
<div class="abs e hearts" style="left:130px;top:690px">💖</div><div class="abs e hearts" style="right:120px;top:700px">💗</div>
<div class="abs center h pac">Abrazos que<br>se regalan</div>
<div class="abs center big e">🧸</div>
<div class="abs center sub">Peluches y llaveros <b>suavecitos</b><br>para los que más quieres</div>
<div class="abs center tag"><span class="pill">🎀 Un regalo que nunca falla</span></div>
""")

# 05 — 19 dic: bisutería
ad("05-bisuteria", """
body{background:radial-gradient(800px 600px at 50% 40%,#2A1020,#0A0A0D 70%)}
.k{top:110px;left:0;right:0;font-size:52px;color:#E8C26A;letter-spacing:10px}
.h{top:170px;left:0;right:0;font-size:150px;line-height:.95;
  background:linear-gradient(180deg,#FFF3C4,#E8C26A 45%,#B8862E);-webkit-background-clip:text;color:transparent}
.h span{display:block;background:linear-gradient(180deg,#FF8CC6,#FF1E8A);-webkit-background-clip:text;color:transparent}
.ring{top:520px;left:0;right:0;font-size:120px;letter-spacing:30px}
.line{top:690px;left:340px;width:400px;height:3px;background:linear-gradient(90deg,transparent,#E8C26A,transparent)}
.sub{top:740px;left:60px;right:60px;font-size:46px;line-height:1.4;font-weight:600}
.sub b{color:#FF4DA6}
.wink{top:960px;left:0;right:0;font-size:38px;color:#E8C26A}
""", nieve(70, 21, tam=(3, 9), color="#E8C26A", op=.8) + """
<div class="abs center k beb">BISUTERÍA</div>
<div class="abs center h lil">REGALOS<span>QUE BRILLAN</span></div>
<div class="abs center ring e">💍💎📿</div>
<div class="abs line"></div>
<div class="abs center sub">Aretes, collares, pulseras y anillos<br>para <b>mamá, tu novia, tu amiga</b>...</div>
<div class="abs center wink">...y hasta para tu suegra 😉✨</div>
""")

# 06 — 20 dic: papelería creativa
ad("06-pequenos-artistas", """
body{background:#FFFDF6}
.crayons{top:0;left:0;right:0;height:60px;background:repeating-linear-gradient(90deg,#FF1E8A 0 90px,#FF8A00 90px 180px,#FFD23F 180px 270px,#3BD68A 270px 360px,#3BA4FF 360px 450px,#9B5BFF 450px 540px)}
.k{top:110px;left:0;right:0;font-size:44px;color:#777;font-weight:700}
.h{top:170px;left:20px;right:20px;font-size:132px;line-height:1}
.h b{font-weight:400}
.e1{top:450px;left:0;right:0;font-size:150px;letter-spacing:24px}
.box{top:670px;left:90px;right:90px;border:6px dashed #FF1E8A;border-radius:40px;padding:34px;font-size:44px;color:#222;line-height:1.45;font-weight:600}
.sub{top:1030px;left:0;right:0;font-size:42px;color:#C2005F;font-weight:700}
""", """
<div class="abs crayons"></div>
<div class="abs center k">REGALOS PARA</div>
<div class="abs center h lil"><b style="color:#FF1E8A">P</b><b style="color:#FF8A00">E</b><b style="color:#E8B800">Q</b><b style="color:#2FB86F">U</b><b style="color:#3BA4FF">E</b><b style="color:#9B5BFF">Ñ</b><b style="color:#FF1E8A">O</b><b style="color:#FF8A00">S</b><br><b style="color:#0A0A0D">ARTISTAS</b></div>
<div class="abs center e1 e">🎨🖍️✏️📒</div>
<div class="abs center box">Colores · Plumones · Cuadernos<br>Stickers · Washi tape · ¡y más!</div>
<div class="abs center sub">Que su creatividad no se apague 🔥</div>
""")

# 07 — 21 dic: cómo pedir por WhatsApp
ad("07-pide-por-whatsapp", """
body{background:linear-gradient(160deg,#0A0A0D 55%,#3A0020)}
.h{top:80px;left:40px;right:40px;font-size:100px;line-height:1}
.h span{color:#25D366}
.k{top:310px;left:0;right:0;font-size:42px;color:#FF4DA6;font-weight:700}
.steps{top:400px;left:80px;right:80px;display:flex;flex-direction:column;gap:30px}
.st{display:flex;align-items:center;gap:30px;background:#1A1A23;border:3px solid rgba(255,77,166,.45);border-radius:36px;padding:26px 34px}
.st .n{flex:none;width:110px;height:110px;border-radius:50%;background:#FF1E8A;font-size:70px;display:flex;align-items:center;justify-content:center}
.st .tx{font-size:42px;font-weight:600;line-height:1.2}
.st .tx small{display:block;font-size:30px;color:#A8A1B4;font-weight:500}
.st .ic{margin-left:auto;font-size:80px}
""", """
<div class="abs center h lil">REGALOS SIN FILAS<br><span>NI ESTRÉS</span></div>
<div class="abs center k">Así de fácil haces tu pedido 👇</div>
<div class="abs steps">
 <div class="st"><div class="n lil">1</div><div class="tx">Elige tus regalos<small>en nuestra app o en tienda</small></div><div class="ic e">🛍️</div></div>
 <div class="st"><div class="n lil">2</div><div class="tx">Mándanos tu pedido<small>por WhatsApp</small></div><div class="ic e">💬</div></div>
 <div class="st"><div class="n lil">3</div><div class="tx">Recoge en tienda<small>o recíbelo en casa (desde $150)</small></div><div class="ic e">🎁</div></div>
</div>
""")

# 08 — 22 dic: lista de regalos (hoja de cuaderno)
ad("08-lista-de-regalos", """
body{background:#FFFDF2;background-image:repeating-linear-gradient(#FFFDF2 0 78px,#9CC7F0 78px 81px);color:#1C2A4A}
.margin{top:0;bottom:0;left:150px;width:4px;background:#FF4D5E}
.holes i{position:absolute;left:46px;width:46px;height:46px;border-radius:50%;background:#E5E0D0;box-shadow:inset 0 4px 6px rgba(0,0,0,.25)}
.h{top:50px;left:190px;right:150px;font-size:112px;color:#C2005F;transform:rotate(-2deg);white-space:nowrap}
.list{top:200px;left:200px;right:40px;font-size:76px;line-height:81px}
.list div{height:162px;display:flex;align-items:center;gap:26px}
.cb{width:62px;height:62px;border:5px solid #1C2A4A;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:70px;color:#2FB86F;flex:none}
.done{text-decoration:line-through;text-decoration-color:#FF4D5E;opacity:.55}
.stk{top:1000px;left:440px;width:600px;background:#FF1E8A;color:#fff;transform:rotate(-3deg);padding:20px 26px;border-radius:14px;font-size:44px;line-height:1.2;font-weight:700;box-shadow:0 12px 24px rgba(0,0,0,.25)}
""", """
<div class="abs margin"></div>
<div class="holes"><i style="top:200px"></i><i style="top:600px"></i><i style="top:1000px"></i></div>
<div class="abs h cav">Mi lista de regalos</div><div class="abs e" style="top:50px;right:40px;font-size:110px">🎄</div>
<div class="abs list cav">
 <div><span class="cb">✓</span><span class="done">Mamá</span></div>
 <div><span class="cb">✓</span><span class="done">Papá</span></div>
 <div><span class="cb"></span>Los niños 🧸</div>
 <div><span class="cb"></span>Mi novi@ 💍</div>
 <div><span class="cb"></span>El intercambio 😬</div>
</div>
<div class="abs stk center">¿Te faltan? ¡Táchalos todos<br>en La Chispita! ✨</div>
""")

# 09 — 23 dic: envolturas y detalles
ad("09-envolver-regalos", """
body{background:#C2005F;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.10) 0 40px,transparent 40px 80px)}
.rv{top:0;bottom:170px;left:460px;width:160px;background:linear-gradient(90deg,#E8B800,#FFE27A,#E8B800)}
.rh{top:520px;left:0;right:0;height:160px;background:linear-gradient(180deg,#E8B800,#FFE27A,#E8B800)}
.bow{top:430px;left:0;right:0;font-size:300px;line-height:1;z-index:2}
.card{top:70px;left:90px;right:90px;background:#fff;color:#0A0A0D;border-radius:40px;padding:40px 30px;z-index:3;box-shadow:0 18px 0 #0A0A0D}
.card .h{font-size:92px;line-height:1}
.card .h span{color:#FF1E8A}
.card .s{font-size:36px;margin-top:14px;font-weight:600;color:#444}
.list{top:790px;left:90px;right:90px;z-index:3;background:#0A0A0D;border-radius:40px;padding:36px;font-size:44px;line-height:1.5;font-weight:600}
.list b{color:#FFE27A}
""", """
<div class="abs rv"></div><div class="abs rh"></div>
<div class="abs center bow e">🎀</div>
<div class="abs center card"><div class="h lil">YA TIENES EL REGALO…<br><span>¿Y LA ENVOLTURA?</span></div><div class="s">Que se vea tan bonito por fuera como por dentro</div></div>
<div class="abs center list">🛍️ Bolsas de regalo · 🎈 Globos<br>💌 Tarjetas · ✨ <b>¡y los últimos detalles!</b></div>
""")

# 10 — 24 dic: Nochebuena, último momento
ad("10-nochebuena-aun-a-tiempo", """
body{background:radial-gradient(900px 800px at 50% 30%,#E0001B,#7A0010 65%,#2A0006)}
.k{top:80px;left:0;right:0;font-size:58px;letter-spacing:8px;color:#FFE27A}
.h{top:150px;left:0;right:0;font-size:150px;line-height:.95;text-shadow:0 10px 0 #0A0A0D}
.clock{top:480px;left:0;right:0;font-size:220px}
.sub{top:770px;left:0;right:0;font-size:84px;line-height:1.05}
.sub span{color:#FFE27A}
.box{top:990px;left:120px;right:120px;background:#fff;color:#C2005F;border-radius:999px;padding:22px;font-size:42px;font-weight:700}
""", nieve(55, 99) + """
<div class="abs center k beb">HOY ES NOCHEBUENA</div>
<div class="abs center h lil">¿AÚN TE<br>FALTA UNO?</div>
<div class="abs center clock e">⏰🎁</div>
<div class="abs center sub lil">¡TODAVÍA<br><span>ESTÁS A TIEMPO!</span></div>
<div class="abs center box">Pasa hoy o escríbenos por WhatsApp</div>
""")

# 11 — 26 dic: ¿Santa se olvidó de alguien?
ad("11-santa-se-olvido", """
body{background:linear-gradient(180deg,#0F2A4A,#0A0A0D)}
.moon{top:70px;right:80px;width:170px;height:170px;border-radius:50%;background:#FFF3C4;box-shadow:0 0 80px #FFF3C4}
.santa{top:120px;left:80px;font-size:250px;transform:rotate(-10deg)}
.q{top:150px;left:360px;background:#fff;color:#0A0A0D;font-size:80px;border-radius:50px;padding:10px 40px;transform:rotate(6deg)}
.h{top:430px;left:20px;right:20px;font-size:104px;line-height:1.02;white-space:nowrap}
.h span{color:#FF4DA6}
.sub{top:690px;left:70px;right:70px;font-size:46px;line-height:1.35;font-weight:600}
.sub b{color:#FFE27A}
.tag{top:960px;left:0;right:0}
.tag .pill{background:#FF1E8A;font-size:46px}
""", nieve(60, 3, tam=(3, 8), op=.8) + """
<div class="abs moon"></div>
<div class="abs santa e">🎅</div>
<div class="abs q lil">¡Ups!</div>
<div class="abs center h lil">¿SANTA SE OLVIDÓ<br><span>DE ALGUIEN?</span></div>
<div class="abs center sub">Nosotros le echamos la mano 😉<br>Todavía hay <b>juguetes y regalos</b><br>para los que llegaron tarde a la lista</div>
<div class="abs center tag"><span class="pill lil">🎁 Faltan 5 días para el 31</span></div>
""")

# 12 — 27 dic: entrega a domicilio
ad("12-te-lo-llevamos", """
body{background:#FF1E8A}
.h{top:80px;left:30px;right:30px;font-size:130px;line-height:.95;color:#fff;text-shadow:0 9px 0 #0A0A0D}
.road{top:560px;left:0;right:0;height:200px;background:#0A0A0D}
.road i{position:absolute;top:92px;height:16px;width:110px;background:#FFE27A;border-radius:8px}
.moto{top:420px;left:250px;font-size:250px;transform:scaleX(-1)}
.gift{top:470px;left:600px;font-size:110px}
.lines{top:540px;left:70px;width:160px}
.lines b{display:block;height:10px;background:#fff;border-radius:5px;margin:22px 0;opacity:.8}
.sub{top:820px;left:0;right:0;font-size:52px;font-weight:700;line-height:1.3}
.price{top:960px;left:0;right:0}
.price .pill{background:#0A0A0D;color:#fff;font-size:52px;border:5px solid #FFE27A}
.price b{color:#FFE27A}
""", """
<div class="abs center h lil">TE LO LLEVAMOS<br>A CASA 🏠</div>
<div class="abs road"><i style="left:40px"></i><i style="left:240px"></i><i style="left:440px"></i><i style="left:640px"></i><i style="left:840px"></i><i style="left:1040px"></i></div>
<div class="abs lines"><b></b><b style="width:70%"></b><b></b></div>
<div class="abs moto e">🛵</div>
<div class="abs gift e">🎁</div>
<div class="abs center sub">Haz tu pedido por WhatsApp<br>y recibe tus regalos sin salir</div>
<div class="abs center price"><span class="pill lil">En pedidos desde <b>$150</b></span></div>
""")

# 13 — 28 dic: Día de los Santos Inocentes
ad("13-no-es-inocentada", """
body{background:#FFD23F}
.tape{left:-60px;right:-60px;height:110px;background:repeating-linear-gradient(-45deg,#0A0A0D 0 50px,#FFD23F 50px 100px);border-top:8px solid #0A0A0D;border-bottom:8px solid #0A0A0D}
.k{top:200px;left:0;right:0;font-size:48px;color:#0A0A0D;font-weight:700;letter-spacing:2px}
.h{top:270px;left:30px;right:30px;font-size:132px;line-height:.95;color:#0A0A0D}
.h span{color:#FF1E8A}
.em{top:560px;left:0;right:0;font-size:150px}
.box{top:770px;left:80px;right:80px;background:#0A0A0D;border-radius:36px;padding:36px;font-size:46px;line-height:1.35;font-weight:600}
.box b{color:#FFD23F}
""", """
<div class="abs tape" style="top:40px;transform:rotate(-3deg)"></div>
<div class="abs tape" style="top:1050px;transform:rotate(3deg)"></div>
<div class="abs center k">⚠️ 28 DE DICIEMBRE ⚠️</div>
<div class="abs center h lil">ESTO NO ES UNA<br><span>INOCENTADA</span></div>
<div class="abs center em e">🤭🎁</div>
<div class="abs center box">De verdad tenemos <b>juguetes, peluches,<br>bisutería y novedades</b><br>para regalar este 31 🎉</div>
""")

# 14 — 30 dic: fiesta de Año Nuevo
ad("14-brilla-ano-nuevo", """
body{background:#0A0A0D}
.yr{top:300px;left:0;right:0;font-size:380px;line-height:1;
  background:linear-gradient(180deg,#FFF3C4,#E8C26A 50%,#B8862E);-webkit-background-clip:text;color:transparent;opacity:.95}
.k{top:110px;left:0;right:0;font-size:56px;letter-spacing:10px;color:#FF4DA6}
.h{top:170px;left:0;right:0;font-size:110px;line-height:1}
.e1{top:690px;left:0;right:0;font-size:120px;letter-spacing:20px}
.sub{top:870px;left:70px;right:70px;font-size:46px;line-height:1.35;font-weight:600}
.sub b{color:#E8C26A}
""", confeti(70, 11, ("#FF1E8A", "#E8C26A", "#fff", "#FF4DA6"), op=.45) + """
<div class="abs center k beb">FIESTA DEL 31</div>
<div class="abs center h lil">BRILLA ESTE</div>
<div class="abs center yr lil">2027</div>
<div class="abs center e1 e">🎈💎🎉</div>
<div class="abs center sub">Accesorios, globos y detalles<br>para tu cena y tus <b>regalos de fin de año</b></div>
""")

# 15 — 31 dic: último regalo del año + gracias
ad("15-ultimo-regalo-del-ano", """
body{background:radial-gradient(900px 900px at 50% 40%,#FF4DA6,#C2005F 55%,#3A0020)}
.k{top:80px;left:0;right:0;font-size:56px;letter-spacing:8px;color:#FFE27A}
.h{top:150px;left:30px;right:30px;font-size:124px;line-height:.98;text-shadow:0 9px 0 #0A0A0D}
.logo{top:430px;left:340px;width:400px;height:360px;border-radius:50px;object-fit:cover;border:10px solid #fff;box-shadow:0 20px 50px rgba(0,0,0,.45);transform:rotate(-3deg)}
.sub{top:850px;left:0;right:0;font-size:70px;line-height:1.1}
.sub2{top:1010px;left:60px;right:60px;font-size:40px;font-weight:600;line-height:1.35}
""", confeti(50, 77, op=.5) + f"""
<div class="abs center k beb">31 DE DICIEMBRE</div>
<div class="abs center h lil">¡EL ÚLTIMO<br>REGALO DEL AÑO!</div>
<img class="abs logo" src="{LOGO}" alt="">
<div class="abs center sub pac">Gracias por este 2026 💖</div>
<div class="abs center sub2">Pasa por tu último detalle y nos vemos en 2027 ✨</div>
""")


out = AQUI / "html"
out.mkdir(exist_ok=True)
for nombre, css, body in ADS:
    html = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="{FONTS}"><style>{BASE_CSS}{css}</style></head>
<body>{body}{FOOT}</body></html>"""
    (out / f"{nombre}.html").write_text(html, encoding="utf-8")
print(len(ADS), "anuncios generados")

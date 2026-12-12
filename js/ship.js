
"use strict";

const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
const coords=document.getElementById("coords");
const fishCounter=document.getElementById("fishCounter");

const SCALE=3;
const CELL=14;
let W=0,H=0,pixelRatio=1;

const LAKE={centerX:0,centerY:-1000,radiusX:2000,radiusY:1000};

let worldX=0,worldY=-145;
let cameraX=0,cameraY=0;
let angle=0,speed=0;
let time=0,lastTime=0;
let keys={};
let joyX=0,joyY=0,joyActive=false;
let foam=[],foamTimer=0;
let selectedShip=0;
let activeOverlay=false;
let interactionBlockedUntilExit=false;
let gameEnded=false;

const shipInventory={};

var harbor={shoreY:0,pierStart:-115,pierWidth:21};
window.harbor=harbor;

function getCameraZoom(){return innerWidth<=768?2/3:1}

function resize(){
 W=Math.ceil(innerWidth/SCALE);
 H=Math.ceil(innerHeight/SCALE);
 pixelRatio=Math.min(window.devicePixelRatio||1,3);
 canvas.width=Math.round(W*pixelRatio);
 canvas.height=Math.round(H*pixelRatio);
 canvas.style.width="100%";
 canvas.style.height="100%";
 ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
 ctx.imageSmoothingEnabled=false;
}
addEventListener("resize",resize);
resize();

/* =========================================================
   12 TEKNENİN ORTAK ÇİZİM ARAÇLARI
========================================================= */

function rect(c,x,y,w,h,color){
 c.fillStyle=color;
 c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));
}

const ships = [
 {"name":"Klasik Ahşap Balıkçı","desc":"Uzun ahşap gövde, ön güverte, makara ve ekipmanlar.","scale":0.72,"maxSpeed":1.00,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w2\" width=\"10\" height=\"13\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V13 M7 0V13\" stroke=\"#795332\"/><path d=\"M0 7H10\" stroke=\"#c18b56\"/></pattern></defs>\n <g stroke=\"#30251e\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 15 Q55 50 52 104 L49 220 Q51 251 68 260H112Q129 251 131 220L128 104Q125 50 90 15Z\" fill=\"#4d3525\"/>\n <path d=\"M90 23Q61 54 59 107L56 218Q58 242 71 250H109Q122 242 124 218L121 107Q119 54 90 23Z\" fill=\"url(#w2)\" stroke=\"#c69a68\" stroke-width=\"3\"/>\n <path d=\"M70 58Q90 40 110 58L116 91H64Z\" fill=\"#956a43\"/>\n <path d=\"M67 65Q90 49 113 65 M64 79H116 M62 91H118\" stroke=\"#493324\" stroke-width=\"3\" fill=\"none\"/>\n <path d=\"M63 99H117V121H63Z\" fill=\"#6b4a30\"/><path d=\"M68 103H88V118H68Z\" fill=\"#405f69\" stroke=\"#d2b58a\"/><path d=\"M94 103H113V119H94Z\" fill=\"#9a744b\"/>\n <path d=\"M70 129H110V165H70Z\" fill=\"#a47b50\"/><path d=\"M75 135H94V157H75Z\" fill=\"#41616b\" stroke=\"#d7c29b\"/><path d=\"M99 135H108V158H99Z\" fill=\"#795235\"/>\n <circle cx=\"106\" cy=\"83\" r=\"9\" fill=\"#8b603c\"/><circle cx=\"106\" cy=\"83\" r=\"5\" fill=\"none\" stroke=\"#d6ae78\"/>\n <path d=\"M67 176H113 M65 189H115 M63 202H117\" stroke=\"#5c3d29\" stroke-width=\"3\"/><path d=\"M75 180H105V211H75Z\" fill=\"#88603e\"/>\n <path d=\"M85 247H95L99 269H81Z\" fill=\"#637780\" stroke=\"#26343a\" stroke-width=\"3\"/><path d=\"M85 257H95 M84 264H96\" stroke=\"#d1d1c5\"/>\n <path d=\"M90 269V279\" stroke=\"#829196\" stroke-width=\"3\"/><path d=\"M90 15V8\" stroke=\"#d2a36e\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Brandalı Ahşap Tekne","desc":"Krem branda, yan donanımlar ve açık ahşap güverte.","scale":0.8,"maxSpeed":1.36,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w3\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#755033\"/><path d=\"M0 6H9\" stroke=\"#bd8955\"/></pattern></defs>\n <g stroke=\"#30251e\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 10Q52 47 49 105L47 222Q50 255 68 265H112Q130 255 133 222L131 105Q128 47 90 10Z\" fill=\"#493021\"/>\n <path d=\"M90 19Q59 52 56 108L54 220Q57 245 72 255H108Q123 245 126 220L124 108Q121 52 90 19Z\" fill=\"url(#w3)\" stroke=\"#c99c6c\" stroke-width=\"3\"/>\n <path d=\"M65 59Q90 40 115 59L119 92H61Z\" fill=\"#93673f\"/><path d=\"M66 72H114 M62 87H118\" stroke=\"#4d3424\" stroke-width=\"3\"/>\n <path d=\"M58 94H122V130H58Z\" fill=\"#b18a5c\"/><path d=\"M62 99L118 99V135L62 135Z\" fill=\"#e7d8b1\" stroke=\"#7b694e\" stroke-width=\"3\"/>\n <path d=\"M67 104L113 104 M67 129H113\" stroke=\"#b9a47b\" stroke-width=\"2\"/>\n <path d=\"M70 146H110V183H70Z\" fill=\"#a57a4e\"/><path d=\"M76 150H104V178H76Z\" fill=\"#765133\"/>\n <path d=\"M55 94L35 70L37 127L50 154 M125 94L145 70L143 127L130 154\" fill=\"none\" stroke=\"#7e8a87\" stroke-width=\"3\"/>\n <path d=\"M35 70L29 145 M145 70L151 145\" stroke=\"#c3c8bd\" stroke-width=\"2\"/>\n <path d=\"M27 145L33 150L37 142Z M149 145L155 150L153 139Z\" fill=\"#b5bcb6\"/>\n <circle cx=\"151\" cy=\"120\" r=\"9\" fill=\"#aab1aa\"/><circle cx=\"151\" cy=\"120\" r=\"4\" fill=\"#4a5355\"/>\n <path d=\"M85 252H95L99 274H81Z\" fill=\"#657982\" stroke-width=\"3\"/><path d=\"M90 274V284\" stroke=\"#8b9896\" stroke-width=\"3\"/><path d=\"M90 10V3\" stroke=\"#b18b5b\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Beyaz Ahşap Tekne","desc":"Açık renk gövde, merkez direk, ağ sepeti ve kıç güverte kasası.","scale":0.88,"maxSpeed":1.73,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w4\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#795536\"/><path d=\"M0 6H9\" stroke=\"#c59a68\"/></pattern></defs>\n <g stroke=\"#343333\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 14Q51 53 50 112L49 224Q51 258 69 267H111Q129 258 131 224L130 112Q129 53 90 14Z\" fill=\"#ddd9c8\"/>\n <path d=\"M90 22Q59 58 57 114L56 220Q58 249 73 257H107Q122 249 124 220L123 114Q121 58 90 22Z\" fill=\"url(#w4)\" stroke=\"#f1eee0\" stroke-width=\"3\"/>\n <path d=\"M68 62Q90 40 112 62L117 107H63Z\" fill=\"#eee9d9\"/><path d=\"M70 70H110 M66 88H114\" stroke=\"#a18b6e\" stroke-width=\"3\"/>\n <path d=\"M63 105H117V133H63Z\" fill=\"#9c7853\"/><path d=\"M68 109H88V128H68Z\" fill=\"#355c69\"/><path d=\"M92 109H112V128H92Z\" fill=\"#46545a\"/>\n <path d=\"M68 145H112V207H68Z\" fill=\"#a77d51\"/><path d=\"M72 151H104V172H72Z\" fill=\"#557c72\" stroke=\"#302c23\"/>\n <path d=\"M72 178H108V204H72Z\" fill=\"#385b55\"/><path d=\"M75 181L105 201 M105 181L75 201\" stroke=\"#a3b18b\" stroke-width=\"2\"/>\n <circle cx=\"109\" cy=\"161\" r=\"11\" fill=\"#99754d\"/><circle cx=\"109\" cy=\"161\" r=\"6\" fill=\"none\" stroke=\"#d2b58a\"/>\n <path d=\"M90 17V105\" stroke=\"#5a4835\" stroke-width=\"4\"/><path d=\"M84 43H96 M82 52H98\" stroke=\"#b5a17e\" stroke-width=\"2\"/>\n <path d=\"M82 252H98L100 272H80Z\" fill=\"#687982\" stroke-width=\"2\"/><path d=\"M90 257V276\" stroke=\"#6b7a80\" stroke-width=\"4\"/>\n <path d=\"M65 227H115\" stroke=\"#d6d3c7\" stroke-width=\"4\"/><path d=\"M56 231H124\" stroke=\"#8d443b\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Mavi Gövdeli Balıkçı","desc":"Mavi dış kaplama, ahşap güverte, kapalı ön kabin ve sağ yan bomlar.","scale":0.96,"maxSpeed":2.09,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w5\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#765034\"/><path d=\"M0 6H9\" stroke=\"#bd8955\"/></pattern></defs>\n <g stroke=\"#26343a\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 8Q47 47 44 112L42 226Q45 265 67 276H113Q135 265 138 226L136 112Q133 47 90 8Z\" fill=\"#315c79\"/>\n <path d=\"M90 17Q55 54 52 114L50 223Q53 253 71 264H109Q127 253 130 223L128 114Q125 54 90 17Z\" fill=\"url(#w5)\" stroke=\"#a5c3c8\" stroke-width=\"3\"/>\n <path d=\"M60 70Q90 44 120 70L123 111H57Z\" fill=\"#b7d0d7\" stroke=\"#354e5a\" stroke-width=\"3\"/><path d=\"M66 76L114 76L116 101L64 101Z\" fill=\"#d8e7e8\"/>\n <path d=\"M61 119H119V146H61Z\" fill=\"#8a6746\"/><path d=\"M66 123H87V142H66Z\" fill=\"#49616a\"/><path d=\"M93 123H114V142H93Z\" fill=\"#3e5662\"/>\n <path d=\"M63 151H117V220H63Z\" fill=\"url(#w5)\"/><path d=\"M73 163H107V190H73Z\" fill=\"#b1a17e\"/><path d=\"M77 167H103V186H77Z\" fill=\"#d0c3a4\"/>\n <path d=\"M120 158L161 121L166 125L127 177Z M126 184L162 151L166 155L132 201Z\" fill=\"#56656a\"/>\n <path d=\"M161 125L171 184 M166 155L175 213\" stroke=\"#c4c8bd\" stroke-width=\"2\"/>\n <path d=\"M169 184L174 189L178 182 M173 213L178 218L180 211\" fill=\"none\" stroke=\"#c4c8bd\"/>\n <circle cx=\"53\" cy=\"143\" r=\"7\" fill=\"#738a91\"/><circle cx=\"127\" cy=\"143\" r=\"7\" fill=\"#738a91\"/>\n <path d=\"M82 263H98L101 283H79Z\" fill=\"#667b83\"/><path d=\"M90 282V293\" stroke=\"#b7c2bb\" stroke-width=\"3\"/><path d=\"M90 8V1\" stroke=\"#a8c3cb\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Krem Kabinli Ağ Teknesi","desc":"Geniş açık renkli kabin, yeşil ağ sepeti, yan makaralar ve güverte ekipmanları.","scale":1.05,"maxSpeed":2.45,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w6\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#765034\"/><path d=\"M0 6H9\" stroke=\"#bd8955\"/></pattern></defs>\n <g stroke=\"#303638\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 8Q46 48 43 110L41 230Q45 267 66 278H114Q135 267 139 230L137 110Q134 48 90 8Z\" fill=\"#a8aaa0\"/>\n <path d=\"M90 17Q54 56 51 113L49 226Q52 257 70 267H110Q128 257 131 226L129 113Q126 56 90 17Z\" fill=\"#c3a77e\" stroke=\"#eee9da\" stroke-width=\"3\"/>\n <path d=\"M58 65Q90 38 122 65L125 113H55Z\" fill=\"#e4dfce\" stroke=\"#5a5145\" stroke-width=\"3\"/><path d=\"M67 74H113V99H67Z\" fill=\"#49616b\" stroke=\"#303b40\"/>\n <path d=\"M60 119H120V151H60Z\" fill=\"#8a6747\"/><path d=\"M65 123H87V145H65Z M93 123H115V145H93Z\" fill=\"#425b65\"/>\n <path d=\"M70 157H110V215H70Z\" fill=\"url(#w6)\"/><path d=\"M72 174H108V205H72Z\" fill=\"#a47d52\"/><path d=\"M77 179H103V200H77Z\" fill=\"#c2ae86\"/>\n <path d=\"M59 166Q75 150 88 169L88 184L62 190Z\" fill=\"#426f5c\"/><path d=\"M61 173Q75 158 85 174\" fill=\"none\" stroke=\"#9cb38a\" stroke-width=\"3\"/>\n <circle cx=\"119\" cy=\"159\" r=\"11\" fill=\"#d95a3f\"/><circle cx=\"119\" cy=\"159\" r=\"5\" fill=\"#eee0bd\"/>\n <path d=\"M90 19V54\" stroke=\"#5b4a38\" stroke-width=\"4\"/><path d=\"M84 31H96\" stroke=\"#c2b18a\" stroke-width=\"3\"/>\n <path d=\"M58 217H122\" stroke=\"#6c4e34\" stroke-width=\"3\"/><path d=\"M81 263H99L102 284H78Z\" fill=\"#667982\"/><path d=\"M90 284V294\" stroke=\"#b7c2bd\" stroke-width=\"3\"/>\n <path d=\"M46 190L40 200L45 208 M134 190L140 200L135 208\" fill=\"none\" stroke=\"#e4e3d5\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Geniş Bomlu Balıkçı","desc":"Yanlara açılan iki uzun trol bomu, kabin, ağ ve çoklu güverte kasaları.","scale":1.15,"maxSpeed":2.82,"svg":"<svg xmlns=\"http://www.w3.org/200\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w7\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#765034\"/><path d=\"M0 6H9\" stroke=\"#bd8955\"/></pattern></defs>\n <g stroke=\"#303638\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 7Q47 45 43 109L40 231Q44 270 65 282H115Q136 270 140 231L137 109Q133 45 90 7Z\" fill=\"#a6aaa3\"/>\n <path d=\"M90 17Q55 52 51 112L48 227Q52 259 69 270H111Q128 259 132 227L129 112Q125 52 90 17Z\" fill=\"url(#w7)\" stroke=\"#eee8d8\" stroke-width=\"3\"/>\n <path d=\"M60 65Q90 38 120 65L124 113H56Z\" fill=\"#ece6d6\"/><path d=\"M68 74H112V101H68Z\" fill=\"#506b73\"/>\n <path d=\"M61 120H119V151H61Z\" fill=\"#8e6b48\"/><path d=\"M66 124H87V145H66Z M93 124H114V145H93Z\" fill=\"#435d66\"/>\n <path d=\"M68 155H112V221H68Z\" fill=\"#ae8b5e\"/><path d=\"M73 159H107V184H73Z\" fill=\"#416b5c\"/>\n <path d=\"M77 164L103 180 M103 164L77 180\" stroke=\"#a9b78b\" stroke-width=\"2\"/>\n <path d=\"M73 193H107V216H73Z\" fill=\"#47636c\"/><path d=\"M77 197H103V212H77Z\" fill=\"#9ab0ae\"/>\n <path d=\"M53 137L8 120L5 126L48 157Z M127 137L172 120L175 126L132 157Z\" fill=\"#59666a\"/>\n <path d=\"M9 123L46 192 M171 123L134 192\" stroke=\"#b8c0b9\" stroke-width=\"2\"/>\n <path d=\"M8 120L48 157L48 192 M172 120L132 157L132 192\" fill=\"none\" stroke=\"#303638\" stroke-width=\"2\"/>\n <path d=\"M12 123L3 116 M168 123L177 116\" stroke=\"#c2c8c0\" stroke-width=\"2\"/>\n <path d=\"M90 270H90L99 290H81Z\" fill=\"#697d82\"/><path d=\"M90 290V298\" stroke=\"#bfc5bb\" stroke-width=\"3\"/>\n </g></svg>"},
 {"name":"Turuncu Detaylı Trol Teknesi","desc":"Turuncu kabin çerçevesi, büyük yeşil ağ tamburu ve kıç çalışma platformu.","scale":1.25,"maxSpeed":3.18,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w8\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#765034\"/><path d=\"M0 6H9\" stroke=\"#bd8955\"/></pattern><pattern id=\"net8\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0L7 7M7 0L0 7\" stroke=\"#9db18a\" stroke-width=\"1\"/></pattern></defs>\n <g stroke=\"#303638\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 5Q42 45 39 110L37 236Q40 276 63 288H117Q140 276 143 236L141 110Q138 45 90 5Z\" fill=\"#777f7c\"/>\n <path d=\"M90 15Q50 53 47 113L45 232Q49 265 68 276H112Q131 265 135 232L133 113Q130 53 90 15Z\" fill=\"url(#w8)\" stroke=\"#d7ded7\" stroke-width=\"3\"/>\n <path d=\"M55 69Q90 39 125 69L128 119H52Z\" fill=\"#d7c6a2\" stroke=\"#e57e36\" stroke-width=\"6\"/>\n <path d=\"M63 78H117V105H63Z\" fill=\"#e6dfc9\"/><path d=\"M68 86H112V99H68Z\" fill=\"#4d626a\"/>\n <path d=\"M60 126H120V158H60Z\" fill=\"#9a7951\"/><path d=\"M66 131H87V151H66Z M93 131H114V151H93Z\" fill=\"#4c6870\"/>\n <path d=\"M65 165H115V226H65Z\" fill=\"#b08b5e\"/><circle cx=\"72\" cy=\"163\" r=\"10\" fill=\"#d45c3d\"/><circle cx=\"72\" cy=\"163\" r=\"5\" fill=\"#ded3b6\"/>\n <rect x=\"88\" y=\"173\" width=\"29\" height=\"24\" fill=\"#687d77\"/><path d=\"M91 177H114V193H91Z\" fill=\"#b3a37d\"/>\n <path d=\"M59 204H121V230H59Z\" fill=\"#56665f\"/><rect x=\"65\" y=\"207\" width=\"50\" height=\"18\" fill=\"url(#net8)\" stroke=\"#33433e\"/>\n <path d=\"M55 234H125V267H55Z\" fill=\"#7d8580\"/><path d=\"M62 239H118V263H62Z\" fill=\"#b0b7ad\"/>\n <path d=\"M65 241V261 M75 241V261 M85 241V261 M95 241V261 M105 241V261 M115 241V261\" stroke=\"#67757a\"/>\n <path d=\"M90 278H90L99 297H81Z\" fill=\"#6b7c83\"/>\n <path d=\"M44 211L34 218V243L44 249 M136 211L146 218V243L136 249\" fill=\"#55766f\" stroke=\"#303638\"/>\n <path d=\"M90 5V0\" stroke=\"#c2c7bd\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Büyük Mavi Trol Teknesi","desc":"Uzun mavi gövde, geniş yan bomlar, kabin ve trol donanımı.","scale":1.36,"maxSpeed":3.55,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"w9\" width=\"9\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M2 0V12 M7 0V12\" stroke=\"#765034\"/><path d=\"M0 6H9\" stroke=\"#bd8955\"/></pattern></defs>\n <g stroke=\"#27363b\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 4Q40 44 36 112L33 240Q37 280 61 292H119Q143 280 147 240L144 112Q140 44 90 4Z\" fill=\"#244e6c\"/>\n <path d=\"M90 14Q48 53 44 115L41 235Q45 270 66 281H114Q135 270 139 235L136 115Q132 53 90 14Z\" fill=\"url(#w9)\" stroke=\"#9bb6bd\" stroke-width=\"3\"/>\n <path d=\"M57 67Q90 37 123 67L128 125H52Z\" fill=\"#e3dfcf\" stroke=\"#d2d7d0\" stroke-width=\"3\"/><path d=\"M68 77H112V103H68Z\" fill=\"#526a72\"/>\n <path d=\"M62 130H118V157H62Z\" fill=\"#8b6949\"/><path d=\"M67 134H87V153H67Z M93 134H113V153H93Z\" fill=\"#4b6570\"/>\n <path d=\"M61 164H119V231H61Z\" fill=\"#a9895d\"/><path d=\"M68 170H112V197H68Z\" fill=\"#476c60\"/>\n <path d=\"M72 174L108 193 M108 174L72 193\" stroke=\"#b5c19b\" stroke-width=\"2\"/>\n <path d=\"M73 204H107V226H73Z\" fill=\"#566d72\"/><path d=\"M78 208H102V222H78Z\" fill=\"#aab7b2\"/>\n <path d=\"M52 140L5 112L2 118L46 162Z M128 140L175 112L178 118L134 162Z\" fill=\"#4e6068\"/>\n <path d=\"M6 115L48 194 M174 115L132 194\" stroke=\"#c1c7bf\" stroke-width=\"2\"/>\n <path d=\"M5 112L48 162L48 194 M175 112L132 162L132 194\" fill=\"none\" stroke=\"#29373b\" stroke-width=\"3\"/>\n <path d=\"M90 281H90L101 300H79Z\" fill=\"#677b84\"/><path d=\"M90 4V0\" stroke=\"#b6c4c5\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Gri Profesyonel Balıkçı","desc":"Gri metal gövde, kapalı köprü, kıç ağ makarası ve sancak vinci.","scale":1.48,"maxSpeed":3.91,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"m10\" width=\"8\" height=\"8\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0H8M0 4H8\" stroke=\"#9ca8a5\" stroke-width=\"1\"/></pattern><pattern id=\"n10\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0L7 7M7 0L0 7\" stroke=\"#9bb18b\" stroke-width=\"1\"/></pattern></defs>\n <g stroke=\"#26353b\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 3Q38 43 34 113L31 242Q35 281 60 294H120Q145 281 149 242L146 113Q142 43 90 3Z\" fill=\"#455a66\"/>\n <path d=\"M90 13Q47 51 42 116L39 238Q43 270 65 282H115Q137 270 141 238L138 116Q133 51 90 13Z\" fill=\"#667983\" stroke=\"#c0c8c3\" stroke-width=\"3\"/>\n <path d=\"M57 66Q90 39 123 66L127 125H53Z\" fill=\"#e2dfd1\" stroke=\"#aeb9b6\" stroke-width=\"3\"/><path d=\"M64 77H116V105H64Z\" fill=\"#4b6570\"/>\n <path d=\"M60 130H120V164H60Z\" fill=\"#697b80\"/><path d=\"M66 135H87V156H66Z M93 135H114V156H93Z\" fill=\"#293f49\"/>\n <path d=\"M58 169H122V236H58Z\" fill=\"#75868a\"/><path d=\"M69 174H111V199H69Z\" fill=\"#9b825d\"/><path d=\"M74 179H106V194H74Z\" fill=\"#536d66\"/>\n <path d=\"M63 205H117V232H63Z\" fill=\"#4d6269\"/><path d=\"M67 208H113V229H67Z\" fill=\"url(#n10)\" stroke=\"#263b3b\" stroke-width=\"3\"/>\n <path d=\"M124 158L163 126L168 131L133 176Z\" fill=\"#67777b\"/><path d=\"M164 130L170 193\" stroke=\"#c4c9c1\" stroke-width=\"2\"/><circle cx=\"170\" cy=\"194\" r=\"3\" fill=\"#d4d2c6\"/>\n <path d=\"M49 237H131V264H49Z\" fill=\"#54676e\"/><path d=\"M59 242H121V258H59Z\" fill=\"#a7b0a8\"/><path d=\"M67 245H113V255H67Z\" fill=\"#344b53\"/>\n <path d=\"M78 280H102L105 299H75Z\" fill=\"#627b84\"/><path d=\"M40 184H33V211H40 M140 184H147V211H140\" fill=\"none\" stroke=\"#d0d4c8\" stroke-width=\"4\"/>\n <path d=\"M90 3V0\" stroke=\"#c2c9c3\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Çift Vinçli Büyük Tekne","desc":"Geniş gri gövde, üst kumanda kabini, yardımcı sandal ve çift yan vinç.","scale":1.62,"maxSpeed":4.27,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"m11\" width=\"8\" height=\"8\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0H8M0 4H8\" stroke=\"#9ba7a4\" stroke-width=\"1\"/></pattern><pattern id=\"n11\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0L7 7M7 0L0 7\" stroke=\"#9db18b\" stroke-width=\"1\"/></pattern></defs>\n <g stroke=\"#25343a\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 2Q34 43 30 113L27 244Q31 286 58 298H122Q149 286 153 244L150 113Q146 43 90 2Z\" fill=\"#526875\"/>\n <path d=\"M90 12Q43 51 38 116L35 239Q39 274 63 286H117Q141 274 145 239L142 116Q137 51 90 12Z\" fill=\"#75868b\" stroke=\"#c2cbc5\" stroke-width=\"3\"/>\n <path d=\"M53 70Q90 39 127 70L132 143H48Z\" fill=\"#e5e2d4\" stroke=\"#aeb8b4\" stroke-width=\"3\"/><path d=\"M60 81H120V118H60Z\" fill=\"#f0eee2\"/><path d=\"M69 90H111V110H69Z\" fill=\"#4b6570\"/>\n <path d=\"M55 148H125V179H55Z\" fill=\"#61757c\"/><path d=\"M62 153H87V171H62Z M93 153H118V171H93Z\" fill=\"#314b56\"/>\n <path d=\"M54 184H126V241H54Z\" fill=\"#87918a\"/><path d=\"M69 190H111V216H69Z\" fill=\"#b9a27a\"/><path d=\"M77 193H103V213H77Z\" fill=\"#687a7a\"/>\n <path d=\"M82 217Q90 202 98 217L103 250H77Z\" fill=\"#d1c5a5\" stroke=\"#37464a\" stroke-width=\"3\"/><path d=\"M85 220H95V244H85Z\" fill=\"#6d858a\"/>\n <path d=\"M51 163L8 198L3 192L44 151Z M129 163L172 198L177 192L136 151Z\" fill=\"#56676e\"/><path d=\"M8 195L2 225 M172 195L178 225\" stroke=\"#c3c9c2\" stroke-width=\"2\"/>\n <path d=\"M47 238H133V271H47Z\" fill=\"#4e626b\"/><path d=\"M60 244H120V263H60Z\" fill=\"#a48b5f\"/><path d=\"M66 249H114V260H66Z\" fill=\"url(#n11)\"/>\n <path d=\"M55 181L13 219L8 214L46 171Z M125 181L167 219L172 214L134 171Z\" fill=\"#63767d\"/><path d=\"M13 219V238 M167 219V238\" stroke=\"#c4c9c0\" stroke-width=\"2\"/>\n <path d=\"M77 285H103L107 300H73Z\" fill=\"#617981\"/><path d=\"M90 2V0\" stroke=\"#c2c9c3\" stroke-width=\"4\"/>\n </g></svg>"},
 {"name":"Mavi Endüstriyel Trol Gemisi","desc":"Geniş mavi gövde, büyük köprü, çift ağ tamburu ve turuncu yan donanımlar.","scale":1.72,"maxSpeed":4.64,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"m12\" width=\"8\" height=\"8\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0H8M0 4H8\" stroke=\"#9ba9a8\" stroke-width=\"1\"/></pattern><pattern id=\"n12\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0L7 7M7 0L0 7\" stroke=\"#9eb48e\" stroke-width=\"1\"/></pattern></defs>\n <g stroke=\"#25343a\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 1Q27 40 23 112L20 247Q24 289 53 299H127Q156 289 160 247L157 112Q153 40 90 1Z\" fill=\"#294b63\"/>\n <path d=\"M90 10Q37 49 32 115L29 241Q33 277 58 289H122Q147 277 151 241L148 115Q143 49 90 10Z\" fill=\"#647b87\" stroke=\"#b9c7c7\" stroke-width=\"4\"/>\n <path d=\"M51 66Q90 31 129 66L137 151H43Z\" fill=\"#d7ded9\" stroke=\"#aab9ba\" stroke-width=\"4\"/>\n <path d=\"M57 78Q90 49 123 78L128 126H52Z\" fill=\"#e8e8dc\"/><path d=\"M68 89H112V115H68Z\" fill=\"#526c77\"/>\n <path d=\"M62 132H118V148H62Z\" fill=\"#bbc3bd\"/><path d=\"M48 155H132V185H48Z\" fill=\"#4e6570\"/><path d=\"M56 160H124V178H56Z\" fill=\"#9caeaa\"/>\n <path d=\"M43 191H137V246H43Z\" fill=\"#71858b\"/><path d=\"M55 196H125V224H55Z\" fill=\"#4c5c61\"/><path d=\"M62 200H118V219H62Z\" fill=\"#a9b2a9\"/>\n <path d=\"M59 229H121V263H59Z\" fill=\"#354c55\"/><path d=\"M65 233H115V258H65Z\" fill=\"url(#n12)\" stroke=\"#263d3d\" stroke-width=\"3\"/>\n <path d=\"M51 269H129V285H51Z\" fill=\"#344d5b\"/><path d=\"M58 273H122V281H58Z\" fill=\"#8e9c9a\"/>\n <path d=\"M43 171L8 205L3 199L39 159Z M137 171L172 205L177 199L141 159Z\" fill=\"#5d737b\"/><path d=\"M8 205L3 232 M172 205L177 232\" stroke=\"#c2cbc5\" stroke-width=\"3\"/>\n <path d=\"M36 192H47V255H36Z M133 192H144V255H133Z\" fill=\"#df7a31\" stroke=\"#553e30\" stroke-width=\"3\"/><path d=\"M39 198H44V248H39Z M136 198H141V248H136Z\" fill=\"#f2a04b\"/>\n <path d=\"M53 146H127V157H53Z\" fill=\"#aebbb7\"/><path d=\"M67 148H113V155H67Z\" fill=\"#526a73\"/><path d=\"M74 181H106V190H74Z\" fill=\"#3d5963\"/>\n <path d=\"M90 1V0\" stroke=\"#c5d0ca\" stroke-width=\"5\"/><path d=\"M74 286H106L110 300H70Z\" fill=\"#435f70\"/><path d=\"M62 282L58 296 M118 282L122 296\" stroke=\"#c3cbc5\" stroke-width=\"3\"/>\n </g></svg>"},
 {"name":"Açık Deniz Kaptan Gemisi","desc":"12. sınıf en hızlı tekne; maksimum hız (5.00) ile gölü keşfet.","scale":1.8,"maxSpeed":5.00,"svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 300\" shape-rendering=\"crispEdges\">\n <defs><pattern id=\"m13\" width=\"8\" height=\"8\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0H8M0 4H8\" stroke=\"#9ba9a8\" stroke-width=\"1\"/></pattern><pattern id=\"n13\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0L7 7M7 0L0 7\" stroke=\"#9eb48e\" stroke-width=\"1\"/></pattern></defs>\n <g stroke=\"#25343a\" stroke-width=\"2\" stroke-linejoin=\"miter\">\n <path d=\"M90 1Q27 40 23 112L20 247Q24 289 53 299H127Q156 289 160 247L157 112Q153 40 90 1Z\" fill=\"#1e455c\"/>\n <path d=\"M90 10Q37 49 32 115L29 241Q33 277 58 289H122Q147 277 151 241L148 115Q143 49 90 10Z\" fill=\"#5d7682\" stroke=\"#c9d6d6\" stroke-width=\"4\"/>\n <path d=\"M51 66Q90 31 129 66L137 151H43Z\" fill=\"#dfe5e0\" stroke=\"#b3c2c3\" stroke-width=\"4\"/>\n <path d=\"M57 78Q90 49 123 78L128 126H52Z\" fill=\"#f0efe4\"/><path d=\"M68 89H112V115H68Z\" fill=\"#496570\"/>\n <path d=\"M62 132H118V148H62Z\" fill=\"#c2cac4\"/><path d=\"M48 155H132V185H48Z\" fill=\"#465e69\"/><path d=\"M56 160H124V178H56Z\" fill=\"#a4b5b0\"/>\n <path d=\"M43 191H137V246H43Z\" fill=\"#6c8187\"/><path d=\"M55 196H125V224H55Z\" fill=\"#47585d\"/><path d=\"M62 200H118V219H62Z\" fill=\"#b2bbb2\"/>\n <path d=\"M59 229H121V263H59Z\" fill=\"#2f4650\"/><path d=\"M65 233H115V258H65Z\" fill=\"url(#n13)\" stroke=\"#263d3d\" stroke-width=\"3\"/>\n <path d=\"M51 269H129V285H51Z\" fill=\"#2e4654\"/><path d=\"M58 273H122V281H58Z\" fill=\"#95a3a1\"/>\n <path d=\"M43 171L8 205L3 199L39 159Z M137 171L172 205L177 199L141 159Z\" fill=\"#566d75\"/><path d=\"M8 205L3 232 M172 205L177 232\" stroke=\"#c9d2cc\" stroke-width=\"3\"/>\n <path d=\"M36 192H47V255H36Z M133 192H144V255H133Z\" fill=\"#e38239\" stroke=\"#553e30\" stroke-width=\"3\"/><path d=\"M39 198H44V248H39Z M136 198H141V248H136Z\" fill=\"#f7aa56\"/>\n <path d=\"M53 146H127V157H53Z\" fill=\"#b5c2be\"/><path d=\"M67 148H113V155H67Z\" fill=\"#4c646d\"/><path d=\"M74 181H106V190H74Z\" fill=\"#37535d\"/>\n <path d=\"M90 1V0\" stroke=\"#cdd8d2\" stroke-width=\"5\"/><path d=\"M74 286H106L110 300H70Z\" fill=\"#3b5869\"/><path d=\"M62 282L58 296 M118 282L122 296\" stroke=\"#c9d2cc\" stroke-width=\"3\"/>\n </g></svg>"}
];

ships.forEach((ship,i)=>{
 ship.maxSpeed=1+(i*(4/(ships.length-1)));
 const image=new Image();
 image.decoding="async";
 image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(ship.svg);
 ship.image=image;
});

function drawShipSvg(c,ship,x,y,angle,scale){
 const image=ship.image;
 if(!image || !image.complete || !image.naturalWidth) return;
 c.save();
 c.translate(x,y);
 c.rotate(angle);
 c.imageSmoothingEnabled=false;
 c.drawImage(image,-90*scale,-150*scale,180*scale,300*scale);
 c.restore();
}

/* =========================================================
   DÜNYA VE GÖL
========================================================= */

function hash(x,y){
 let n=Math.sin(x*127.1+y*311.7)*43758.5453;
 return n-Math.floor(n);
}
function isInsideLake(x,y){
 const nx=(x-LAKE.centerX)/(LAKE.radiusX-38);
 const ny=(y-LAKE.centerY)/(LAKE.radiusY-38);
 return nx*nx+ny*ny<=1;
}
function collidesWithPier(x,y){
 const boatRadius=15;
 const pierLeft=-harbor.pierWidth/2;
 const pierRight=harbor.pierWidth/2;
 const pierTop=harbor.pierStart-5;
 const pierBottom=harbor.shoreY+4;
 return(
  x+boatRadius>pierLeft&&x-boatRadius<pierRight&&
  y+boatRadius>pierTop&&y-boatRadius<pierBottom
 );
}

function drawLake(){
 ctx.fillStyle="#667d55";
 ctx.fillRect(0,0,W,H);
 const startX=Math.floor(cameraX/CELL)-2;
 const startY=Math.floor(cameraY/CELL)-2;
 const cols=Math.ceil(W/CELL)+5;
 const rows=Math.ceil(H/CELL)+5;

 for(let gy=0;gy<rows;gy++){
  for(let gx=0;gx<cols;gx++){
   const wx=startX+gx,wy=startY+gy;
   const x=wx*CELL-cameraX,y=wy*CELL-cameraY;
   const v=hash(wx+700,wy+300);
   if(v>.78){
    rect(ctx,x+3,y+4,3,2,"#718b5b");
    rect(ctx,x+5,y+2,2,2,"#819967");
   }else if(v<.12)rect(ctx,x+5,y+5,4,2,"#596f4d");
   if(hash(wx+200,wy+800)>.965)rect(ctx,x+7,y+8,2,3,"#87966a");
  }
 }

 const cx=LAKE.centerX-cameraX,cy=LAKE.centerY-cameraY;
 ctx.beginPath();ctx.ellipse(cx,cy,2028,1028,0,0,Math.PI*2);ctx.fillStyle="#a9946e";ctx.fill();
 ctx.beginPath();ctx.ellipse(cx,cy,2011,1011,0,0,Math.PI*2);ctx.fillStyle="#81936a";ctx.fill();
 ctx.beginPath();ctx.ellipse(cx,cy,2000,1000,0,0,Math.PI*2);ctx.fillStyle="#174e70";ctx.fill();

 ctx.save();
 ctx.beginPath();ctx.ellipse(cx,cy,2000,1000,0,0,Math.PI*2);ctx.clip();

 const currentX=time*.004,currentY=time*.0018;
 const viewX=cameraX+currentX,viewY=cameraY+currentY;
 const sx=Math.floor(viewX/CELL)-2,sy=Math.floor(viewY/CELL)-2;
 const waterCols=Math.ceil(W/CELL)+5,waterRows=Math.ceil(H/CELL)+5;

 for(let gy=0;gy<waterRows;gy++){
  for(let gx=0;gx<waterCols;gx++){
   const wx=sx+gx,wy=sy+gy;
   const x=wx*CELL-viewX,y=wy*CELL-viewY,v=hash(wx,wy);
   if(v>.77)rect(ctx,x,y,CELL,CELL,"#1a5273");
   else if(v<.14)rect(ctx,x,y,CELL,CELL,"#15496a");
   if(hash(wx+90,wy-40)>.955)rect(ctx,x+3,y+7,7,1,"#39718a");
   if(hash(wx+20,wy+50)>.985)rect(ctx,x+5,y+3,2,1,"#4b8194");
  }
 }
 ctx.restore();

 for(let i=0;i<360;i+=4){
  const a=i*Math.PI/180;
  const wx=Math.cos(a)*2020,wy=LAKE.centerY+Math.sin(a)*1020;
  const x=wx-cameraX,y=wy-cameraY,v=hash(i,91);
  if(v>.3){
   const size=3+hash(i,92)*5;
   rect(ctx,x,y,size,size*.65,"#65766c");
   rect(ctx,x+1,y-1,size*.55,2,"#8b9884");
  }
  if(v>.78){
   rect(ctx,x+5,y-4,3,5,"#59774e");
   rect(ctx,x+7,y-6,3,3,"#78935c");
  }
 }
 for(let i=0;i<360;i+=7){
  const a=i*Math.PI/180;
  const wx=Math.cos(a)*2040,wy=LAKE.centerY+Math.sin(a)*1040;
  const x=wx-cameraX,y=wy-cameraY;
  if(hash(i,123)>.25){
   rect(ctx,x,y,2,5,"#55744c");
   rect(ctx,x+3,y-2,2,4,"#78915b");
   rect(ctx,x+5,y+1,2,3,"#647f50");
  }
 }
}

function drawPier(){
 const sx=-cameraX,sy=harbor.pierStart-cameraY;
 const shore=harbor.shoreY-cameraY,pw=harbor.pierWidth;
 rect(ctx,sx-pw/2+4,sy+3,pw,shore-sy,"#103c50");
 rect(ctx,sx-pw/2,sy,pw,shore-sy,"#755b3d");
 rect(ctx,sx-pw/2+2,sy,pw-4,shore-sy,"#a17b50");
 for(let y=sy+3;y<shore;y+=5){
  rect(ctx,sx-pw/2+2,y,pw-4,1,"#604a35");
  rect(ctx,sx-pw/2+3,y+1,2,1,"#c09a67");
 }
 rect(ctx,sx-pw/2,sy,2,shore-sy,"#594632");
 rect(ctx,sx+pw/2-2,sy,2,shore-sy,"#594632");
 for(let y=sy+5;y<shore;y+=15){
  rect(ctx,sx-pw/2-3,y,4,7,"#493e32");
  rect(ctx,sx+pw/2-1,y,4,7,"#493e32");
  rect(ctx,sx-pw/2-3,y,4,2,"#8b7555");
  rect(ctx,sx+pw/2-1,y,4,2,"#8b7555");
 }
 rect(ctx,sx-pw/2-4,sy-2,5,5,"#594632");
 rect(ctx,sx+pw/2-1,sy-2,5,5,"#594632");
 rect(ctx,sx-pw/2-3,sy-3,3,2,"#b59a70");
 rect(ctx,sx+pw/2,sy-3,3,2,"#b59a70");
 ctx.strokeStyle="#d0bd8c";ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(sx-pw/2-2,sy+5);ctx.lineTo(sx-13,sy+9);ctx.stroke();
 ctx.beginPath();ctx.moveTo(sx+pw/2+2,sy+5);ctx.lineTo(sx+13,sy+9);ctx.stroke();
}
function drawDockingBox(){
 const x=48-cameraX,y=-62-cameraY;
 const pulse=(Math.sin(time*.003)+1)*.5;
 ctx.save();
 ctx.globalAlpha=.45+pulse*.25;
 ctx.strokeStyle="#d8e7bd";ctx.lineWidth=2;
 ctx.setLineDash([5,4]);ctx.strokeRect(x-22,y-33,44,66);ctx.setLineDash([]);
 ctx.globalAlpha=.8;
 rect(ctx,x-2,y-2,4,4,"#d8e7bd");
 ctx.restore();
}
function drawHarbor(){
 const shore=harbor.shoreY-cameraY;
 rect(ctx,-32-cameraX,shore-2,64,5,"#a9946e");
 rect(ctx,-24-cameraX,shore+3,48,3,"#81936a");
 for(let x=-190;x<=190;x+=13){
  if(Math.abs(x)<24)continue;
  const v=hash(x,777);
  if(v>.38){
   const y=harbor.shoreY+8+hash(x,778)*17-cameraY;
   rect(ctx,x-cameraX,y,3,6,"#54764d");
   rect(ctx,x+3-cameraX,y-3,4,5,"#77935b");
   rect(ctx,x+5-cameraX,y,3,4,"#627f50");
  }
 }
 for(let x=-155;x<=155;x+=45){
  if(Math.abs(x)<30)continue;
  const y=harbor.shoreY+5+hash(x,900)*8-cameraY;
  rect(ctx,x-cameraX,y,8,5,"#66766c");
  rect(ctx,x+2-cameraX,y-2,4,3,"#929b85");
 }
}

/* =========================================================
   TEKNE KÖPÜĞÜ
========================================================= */

function addFoam(){
 const rearX=worldX-Math.sin(angle)*30;
 const rearY=worldY+Math.cos(angle)*30;
 for(let i=0;i<2;i++){
  const side=(Math.random()-.5)*7;
  foam.push({
   x:rearX+Math.cos(angle)*side+(Math.random()-.5)*4,
   y:rearY+Math.sin(angle)*side+(Math.random()-.5)*4,
   size:Math.random()*2+1.5,life:1,fade:.008+Math.random()*.008,
   driftX:(Math.random()-.5)*.12,driftY:(Math.random()-.5)*.12
  });
 }
}
function updateFoam(dt){
 for(let i=foam.length-1;i>=0;i--){
  const p=foam[i];p.life-=p.fade*dt/16;
  p.x+=p.driftX*dt/16;p.y+=p.driftY*dt/16;
  if(p.life<=0)foam.splice(i,1);
 }
}
function drawFoam(){
 for(const p of foam){
  const sx=p.x-cameraX,sy=p.y-cameraY;
  ctx.globalAlpha=Math.max(0,p.life)*.8;
  rect(ctx,sx,sy,p.size,p.size,"#d6eeee");
  if(p.size>2.5)rect(ctx,sx+2,sy+1,2,1,"#a9d5dc");
 }
 ctx.globalAlpha=1;
}

/* =========================================================
   7 FOTOĞRAF VE GÖL ÜZERİNDE HER BİRİNDEN 5 RASTGELE NOKTA
========================================================= */

const PHOTO_ITEMS=[
 {id:"photo1",name:"Fotoğraf 1",pageUrl:"https://hizliresim.com/jvlm6zwb",code:"jvlm6zwb",speed:1.00,jitter:0.55},
 {id:"photo2",name:"Fotoğraf 2",pageUrl:"https://hizliresim.com/mqepulhq",code:"mqepulhq",speed:1.10,jitter:0.60},
 {id:"photo3",name:"Fotoğraf 3",pageUrl:"https://hizliresim.com/zmpssrkw",code:"zmpssrkw",speed:1.15,jitter:0.65},
 {id:"photo4",name:"Fotoğraf 4",pageUrl:"https://hizliresim.com/7bykhs5l",code:"7bykhs5l",speed:1.20,jitter:0.70},
 {id:"photo5",name:"Fotoğraf 5",pageUrl:"https://hizliresim.com/0hgpafrs",code:"0hgpafrs",speed:1.25,jitter:0.75},
 {id:"photo6",name:"Fotoğraf 6",pageUrl:"https://hizliresim.com/pqsavgfg",code:"pqsavgfg",speed:1.30,jitter:0.80},
 {id:"photo7",name:"Fotoğraf 7",pageUrl:"https://hizliresim.com/iy8u5vop",code:"iy8u5vop",speed:1.35,jitter:0.85}
];

function createFallbackDataUrl(label){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" fill="#174e70"/>
  <rect x="14" y="14" width="212" height="212" rx="14" fill="#0f354d" stroke="#9cffad" stroke-width="6"/>
  <text x="120" y="112" text-anchor="middle" fill="#e8f5f5" font-family="monospace" font-size="24" font-weight="bold">${label}</text>
  <text x="120" y="148" text-anchor="middle" fill="#9cffad" font-family="monospace" font-size="16">LAKE EXPLORER</text>
 </svg>`;
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}

PHOTO_ITEMS.forEach(item=>{
 const candidates=[
  `https://i.hizliresim.com/${item.code}.jpg`,
  `https://i.hizliresim.com/${item.code}.png`,
  `https://i.hizliresim.com/${item.code}.jpeg`,
  `https://i.hizliresim.com/${item.code}.webp`,
  item.pageUrl
 ];
 item.img=new Image();
 item.resolvedUrl=candidates[0];
 let idx=0;
 const tryNext=()=>{
  if(idx>=candidates.length){
   item.resolvedUrl=createFallbackDataUrl(item.name);
   item.img.src=item.resolvedUrl;
   return;
  }
  const url=candidates[idx++];
  item.resolvedUrl=url;
  item.img.src=url;
 };
 item.img.onerror=tryNext;
 tryNext();
});

const COPIES_PER_PHOTO=5;
let photoSpots=[];
const collectedPhotoIds=new Set();

function randomPointInLake(existing){
 for(let attempt=0;attempt<400;attempt++){
  const a=Math.random()*Math.PI*2;
  const r=Math.sqrt(Math.random());
  const x=LAKE.centerX+Math.cos(a)*(LAKE.radiusX-110)*r;
  const y=LAKE.centerY+Math.sin(a)*(LAKE.radiusY-110)*r;

  if(Math.hypot(x-0,y-(-145))<170)continue;
  if(Math.hypot(x-48,y-(-62))<130)continue;
  if(!isInsideLake(x,y)||collidesWithPier(x,y))continue;

  let tooClose=false;
  for(const p of existing){
   if(Math.hypot(x-p.x,y-p.y)<125){
    tooClose=true;
    break;
   }
  }
  if(!tooClose)return{x,y};
 }
 return{x:LAKE.centerX+(Math.random()-.5)*1200,y:LAKE.centerY+(Math.random()-.5)*600};
}

function generatePhotoSpots(){
 const list=[];
 for(const item of PHOTO_ITEMS){
  for(let copy=0;copy<COPIES_PER_PHOTO;copy++){
   const pt=randomPointInLake(list);
   list.push({
    x:pt.x,
    y:pt.y,
    phase:Math.random()*Math.PI*2,
    photo:item
   });
  }
 }
 photoSpots=list;
}
generatePhotoSpots();

function drawPhotoSpots(){
 for(const spot of photoSpots){
  const x=spot.x-cameraX,y=spot.y-cameraY;
  if(x<-50||x>W+50||y<-50||y>H+50)continue;

  const t=time*.001;
  const wave=(Math.sin(t*2.8+spot.phase)+1)*.5;
  const wave2=(Math.sin(t*4.1+spot.phase+1.7)+1)*.5;
  const pulse=5+wave*5;
  const bob=Math.sin(t*3.2+spot.phase)*1.6;

  ctx.save();
  ctx.globalAlpha=.26+wave*.22;
  ctx.strokeStyle="#d4f1ed";ctx.lineWidth=1.5;
  ctx.beginPath();ctx.ellipse(x,y+5,pulse*2.6,pulse*1.05,0,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=.45+wave2*.25;
  ctx.beginPath();ctx.ellipse(x,y+5,pulse*1.6,pulse*.68,0,0,Math.PI*2);ctx.stroke();

  const boxW=18,boxH=18;
  const bx=Math.round(x-boxW/2);
  const by=Math.round(y-boxH/2+bob);

  ctx.globalAlpha=0.95;
  rect(ctx,bx-2,by-2,boxW+4,boxH+4,"#f5f2e6");
  rect(ctx,bx-1,by-1,boxW+2,boxH+2,"#18364a");

  if(spot.photo.img && spot.photo.img.complete && spot.photo.img.naturalWidth>0){
   ctx.drawImage(spot.photo.img,bx,by,boxW,boxH);
  }else{
   rect(ctx,bx,by,boxW,boxH,"#2c7da0");
   rect(ctx,bx+4,by+4,boxW-8,boxH-8,"#9cffad");
  }

  ctx.globalAlpha=.55+wave2*.45;
  rect(ctx,bx+boxW-1,by-3,2,2,"#ffffff");
  ctx.restore();
 }
}

canvas.addEventListener("pointerdown",e=>{
 if(activeOverlay||gameEnded)return;
 const rectCanvas=canvas.getBoundingClientRect();
 const screenX=(e.clientX-rectCanvas.left)/SCALE;
 const screenY=(e.clientY-rectCanvas.top)/SCALE;
 const zoom=getCameraZoom();
 const worldClickX=cameraX+W/2+(screenX-W/2)/zoom;
 const worldClickY=cameraY+H/2+(screenY-H/2)/zoom;

 for(const spot of photoSpots){
  if(Math.hypot(worldClickX-spot.x,worldClickY-spot.y)<=26){
   openFishing(spot);
   break;
  }
 }
});

/* =========================================================
   7 SLOTLU TEKİL FOTOĞRAF ENVANTERİ
========================================================= */

function addPhotoToInventory(photo){
 if(!shipInventory[photo.id]){
  shipInventory[photo.id]=photo;
 }
 collectedPhotoIds.add(photo.id);
 fishCounter.textContent="TOPLANAN FOTOĞRAF: "+collectedPhotoIds.size+" / "+PHOTO_ITEMS.length;
 if(document.getElementById("inventoryPanel").classList.contains("open")){
  renderInventory();
 }
}

function renderInventory(){
 const listEl=document.getElementById("inventoryList");
 const remainingEl=document.getElementById("inventoryRemaining");

 let slotsHtml="";
 for(let i=0;i<PHOTO_ITEMS.length;i++){
  const baseItem=PHOTO_ITEMS[i];
  const collectedItem=shipInventory[baseItem.id];
  if(collectedItem){
   slotsHtml+=`
    <div class="invSlot" data-inv-photo="${collectedItem.id}">
     <span class="invCount">✓</span>
     <img class="invThumb" src="${collectedItem.resolvedUrl}" alt="${collectedItem.name}">
     <div class="invName">${collectedItem.name}</div>
    </div>
   `;
  }else{
   slotsHtml+=`<div class="invSlot empty"></div>`;
  }
 }
 listEl.innerHTML='<div class="invGrid">'+slotsHtml+'</div>';

 const remainingCount=Math.max(0,PHOTO_ITEMS.length-collectedPhotoIds.size);
 remainingEl.textContent=remainingCount>0
  ? remainingCount+" FOTOĞRAF KALDI"
  : "TÜM FOTOĞRAFLAR TOPLANDI";

 listEl.querySelectorAll("[data-inv-photo]").forEach(el=>{
  el.addEventListener("click",()=>{
   const item=shipInventory[el.dataset.invPhoto];
   if(item){
    closeOverlay("inventoryPanel");
    showFullscreenPhotoReveal(item,false,false);
   }
  });
 });
}

/* =========================================================
   TAM EKRAN FOTOĞRAF GÖSTERİMİ + 5 SN KİLİT + DENEME YAZISI
========================================================= */

const photoRevealOverlay=document.getElementById("photoRevealOverlay");
const photoRevealImg=document.getElementById("photoRevealImg");
const denemeText=document.getElementById("denemeText");
const revealHint=document.getElementById("revealHint");
const gameEndOverlay=document.getElementById("gameEndOverlay");

let denemeShowTimer=null;
let denemeHideTimer=null;
let unlockTimer=null;
let pendingEndAfterReveal=false;
let revealLocked=false;
let canDismissReveal=false;

function clearRevealTimers(){
 if(denemeShowTimer){clearTimeout(denemeShowTimer);denemeShowTimer=null;}
 if(denemeHideTimer){clearTimeout(denemeHideTimer);denemeHideTimer=null;}
 if(unlockTimer){clearTimeout(unlockTimer);unlockTimer=null;}
}

function showFullscreenPhotoReveal(photo,checkEndOnClose=true,useFiveSecondLock=true){
 clearRevealTimers();
 pendingEndAfterReveal=checkEndOnClose && (collectedPhotoIds.size>=PHOTO_ITEMS.length);

 activeOverlay=true;
 speed=0;
 releaseJoystick();

 denemeText.classList.remove("show");
 revealHint.classList.remove("show");
 photoRevealOverlay.classList.remove("expanded","dismissable");
 photoRevealImg.src=photo.resolvedUrl;
 photoRevealOverlay.classList.add("open");

 // 1. Önce fotoğraf yavaşça büyüyerek tam ekran olsun
 requestAnimationFrame(()=>{
  requestAnimationFrame(()=>{
   photoRevealOverlay.classList.add("expanded");
  });
 });

 if(useFiveSecondLock){
  revealLocked=true;
  canDismissReveal=false;

  // 2. 1 saniye sonra ekranda büyük ve yeşil DENEME yazısı çıksın
  denemeShowTimer=setTimeout(()=>{
   denemeText.classList.add("show");

   // 3. Yazı çıktıktan 3 saniye sonra (4. saniyede) kaybolsun
   denemeHideTimer=setTimeout(()=>{
    denemeText.classList.remove("show");
   },3000);
  },1000);

  // 4. 5 saniye dolduğunda kilit kalksın ve göle dönüş aktif olsun
  unlockTimer=setTimeout(()=>{
   revealLocked=false;
   canDismissReveal=true;
   photoRevealOverlay.classList.add("dismissable");
   revealHint.textContent="Göle dönmek için ekrana dokun";
   revealHint.classList.add("show");
  },5000);
 }else{
  revealLocked=false;
  canDismissReveal=true;
  photoRevealOverlay.classList.add("dismissable");
  revealHint.textContent="Kapatmak için ekrana dokun";
  revealHint.classList.add("show");
 }
}

photoRevealOverlay.addEventListener("pointerdown",e=>{
 e.preventDefault();
 e.stopPropagation();
 if(revealLocked || !canDismissReveal || denemeText.classList.contains("show")){
  return;
 }

 clearRevealTimers();
 canDismissReveal=false;
 denemeText.classList.remove("show");
 revealHint.classList.remove("show");
 photoRevealOverlay.classList.remove("expanded","dismissable","open");
 activeOverlay=false;
 interactionBlockedUntilExit=true;
 speed=0;
 releaseJoystick();

 if(pendingEndAfterReveal || collectedPhotoIds.size>=PHOTO_ITEMS.length){
  gameEnded=true;
  activeOverlay=true;
  gameEndOverlay.classList.add("open");
 }
});

/* =========================================================
   ÇUBUK TUTMA MİNİ OYUNU
========================================================= */

const TRACK_H=300;
const BAR_H=74;
const FISH_HALF=13;

const fishingTitleEl=document.getElementById("fishingTitle");
const fishingBarEl=document.getElementById("fishingBar");
const fishingFishEl=document.getElementById("fishingFish");
const fishingMeterEl=document.getElementById("fishingMeterFill");
const fishingStatusEl=document.getElementById("fishingStatus");
const fishingRetryEl=document.getElementById("fishingRetry");
const fishingStageEl=document.getElementById("fishingStage");

let fishGame={
 active:false,
 phase:"idle",
 photo:PHOTO_ITEMS[0],
 barBottom:120,
 barVel:0,
 fishY:150,
 fishVel:0,
 fishTarget:150,
 fishTimer:0,
 progress:28,
 holding:false
};

function resetFishingMinigame(photoInfo){
 if(photoInfo)fishGame.photo=photoInfo;
 fishGame.active=true;
 fishGame.phase="playing";
 fishGame.barBottom=115;
 fishGame.barVel=0;
 fishGame.fishY=160;
 fishGame.fishVel=0;
 fishGame.fishTarget=90+Math.random()*140;
 fishGame.fishTimer=0.6;
 fishGame.progress=28;
 fishGame.holding=false;

 fishingTitleEl.textContent=fishGame.photo.name.toLocaleUpperCase("tr-TR");
 fishingFishEl.innerHTML=`<img src="${fishGame.photo.resolvedUrl}" alt="${fishGame.photo.name}">`;
 fishingRetryEl.style.display="none";
 fishingStatusEl.textContent=fishGame.photo.name+" almak için yeşil alan içinde tut!";
 renderFishingMinigame();
}

function stopFishingMinigame(){
 fishGame.active=false;
 fishGame.holding=false;
}

function updateFishingMinigame(dtSec){
 if(!fishGame.active || fishGame.phase!=="playing")return;

 const accel=fishGame.holding ? 920 : -760;
 fishGame.barVel+=accel*dtSec;
 fishGame.barVel*=Math.pow(0.08,dtSec);
 fishGame.barBottom+=fishGame.barVel*dtSec;

 if(fishGame.barBottom<0){
  fishGame.barBottom=0;
  if(fishGame.barVel<0)fishGame.barVel=0;
 }
 if(fishGame.barBottom>TRACK_H-BAR_H){
  fishGame.barBottom=TRACK_H-BAR_H;
  if(fishGame.barVel>0)fishGame.barVel=0;
 }

 const spd=fishGame.photo.speed||1;
 const jtr=fishGame.photo.jitter||0.6;

 fishGame.fishTimer-=dtSec;
 if(fishGame.fishTimer<=0){
  const margin=24;
  fishGame.fishTarget=margin+Math.random()*(TRACK_H-margin*2);
  fishGame.fishTimer=Math.max(0.16,(0.25+Math.random()*0.65)/jtr);
 }
 const diff=fishGame.fishTarget-fishGame.fishY;
 fishGame.fishVel+=diff*(11.5*spd)*dtSec;
 fishGame.fishVel*=Math.pow(0.18,dtSec);
 fishGame.fishY+=fishGame.fishVel*dtSec;

 if(fishGame.fishY<FISH_HALF){
  fishGame.fishY=FISH_HALF;
  fishGame.fishVel=Math.abs(fishGame.fishVel)*0.5;
 }
 if(fishGame.fishY>TRACK_H-FISH_HALF){
  fishGame.fishY=TRACK_H-FISH_HALF;
  fishGame.fishVel=-Math.abs(fishGame.fishVel)*0.5;
 }

 const fishBottomFromBottom=TRACK_H-fishGame.fishY;
 const inside=
  fishBottomFromBottom+FISH_HALF>=fishGame.barBottom &&
  fishBottomFromBottom-FISH_HALF<=fishGame.barBottom+BAR_H;

 if(inside){
  fishGame.progress+=30*dtSec;
  fishingStatusEl.textContent=fishGame.photo.name+" odaklanıyor... Bar doluyor!";
 }else{
  fishGame.progress-=21*dtSec;
  fishingStatusEl.textContent=fishGame.photo.name+" kayıyor! Yeşil çubuğu üzerine getir.";
 }

 fishGame.progress=Math.max(0,Math.min(100,fishGame.progress));

 if(fishGame.progress>=100){
  fishGame.phase="won";
  fishGame.holding=false;

  const wonPhoto=fishGame.photo;
  photoSpots=photoSpots.filter(s=>s.photo.id!==wonPhoto.id);
  addPhotoToInventory(wonPhoto);

  stopFishingMinigame();
  document.getElementById("fishingPanel").classList.remove("open");
  showFullscreenPhotoReveal(wonPhoto,true,true);
  return;
 }else if(fishGame.progress<=0){
  fishGame.phase="lost";
  fishGame.holding=false;
  fishingStatusEl.textContent=fishGame.photo.name+" kaçtı! Tekrar deneyebilirsin.";
  fishingRetryEl.style.display="inline-block";
 }

 renderFishingMinigame();
}

function renderFishingMinigame(){
 fishingBarEl.style.bottom=fishGame.barBottom+"px";
 fishingFishEl.style.top=fishGame.fishY+"px";
 fishingMeterEl.style.height=fishGame.progress+"%";
 if(fishGame.progress>65)fishingMeterEl.style.backgroundColor="#6ef588";
 else if(fishGame.progress>30)fishingMeterEl.style.backgroundColor="#d9e864";
 else fishingMeterEl.style.backgroundColor="#eb6b56";
}

fishingStageEl.addEventListener("pointerdown",e=>{
 if(revealLocked)return;
 if(e.target.closest("button"))return;
 if(fishGame.phase==="playing")fishGame.holding=true;
});
addEventListener("pointerup",()=>{fishGame.holding=false;});
addEventListener("pointercancel",()=>{fishGame.holding=false;});

fishingRetryEl.addEventListener("click",()=>{
 if(revealLocked)return;
 resetFishingMinigame();
});
document.getElementById("fishingLeave").addEventListener("click",()=>{
 if(revealLocked)return;
 stopFishingMinigame();
 closeOverlay("fishingPanel",true);
});

/* =========================================================
   MENÜ VE ETKİLEŞİMLER
========================================================= */

function openOverlay(id){
 if(gameEnded||revealLocked)return;
 activeOverlay=true;
 document.getElementById(id).classList.add("open");
}
function closeOverlay(id,blockInteraction=false){
 if(revealLocked)return;
 document.getElementById(id).classList.remove("open");
 const anyOpen=[...document.querySelectorAll("#shipPanel,#dockPanel,#shopPanel,#fishingPanel,#inventoryPanel")]
  .some(el=>el.classList.contains("open")) || photoRevealOverlay.classList.contains("open") || gameEnded;
 activeOverlay=anyOpen;
 if(blockInteraction){
  interactionBlockedUntilExit=true;
  speed=0;
  releaseJoystick();
 }
}
function openDock(){
 if(activeOverlay||gameEnded||revealLocked)return;
 openOverlay("dockPanel");speed=0;releaseJoystick();
}
function openFishing(spot){
 if(activeOverlay||gameEnded||revealLocked)return;
 openOverlay("fishingPanel");speed=0;releaseJoystick();
 resetFishingMinigame(spot&&spot.photo);
}
function checkInteractions(){
 if(activeOverlay||gameEnded||revealLocked)return;
 const dockDistance=Math.hypot(worldX-48,worldY+62);
 let nearestPhotoDistance=Infinity;
 for(const spot of photoSpots){
  const d=Math.hypot(worldX-spot.x,worldY-spot.y);
  if(d<nearestPhotoDistance)nearestPhotoDistance=d;
 }
 if(interactionBlockedUntilExit){
  if(dockDistance>52&&nearestPhotoDistance>52)interactionBlockedUntilExit=false;
  else return;
 }
 if(dockDistance<31){openDock();return;}
 for(const spot of photoSpots){
  if(Math.hypot(worldX-spot.x,worldY-spot.y)<32){openFishing(spot);return;}
 }
}

/* =========================================================
   HAREKET
========================================================= */

function update(dt){
 if(gameEnded||revealLocked)return;
 if(fishGame.active){
  updateFishingMinigame(dt/1000);
 }
 if(activeOverlay){speed=0;return;}
 const currentMaxSpeed=(ships[selectedShip]&&ships[selectedShip].maxSpeed)||1.00;
 let dx=0,dy=0;
 if(keys.ArrowUp||keys.w)dy--;
 if(keys.ArrowDown||keys.s)dy++;
 if(keys.ArrowLeft||keys.a)dx--;
 if(keys.ArrowRight||keys.d)dx++;
 dx+=joyX;dy+=joyY;
 const len=Math.hypot(dx,dy);
 if(len>1){dx/=len;dy/=len;}
 const moving=Math.hypot(dx,dy)>.08;
 if(moving){
  const target=Math.atan2(dy,dx)+Math.PI/2;
  let diff=target-angle;
  diff=Math.atan2(Math.sin(diff),Math.cos(diff));
  angle+=diff*Math.min(1,dt*.009);
  speed+=(currentMaxSpeed-speed)*Math.min(1,dt*.0025);
 }else speed*=Math.pow(.94,dt/16);

 const moveX=Math.sin(angle)*speed*dt*.045;
 const moveY=-Math.cos(angle)*speed*dt*.045;
 const nextX=worldX+moveX,nextY=worldY+moveY;
 if(speed>.01){
  if(isInsideLake(nextX,nextY)&&!collidesWithPier(nextX,nextY)){
   worldX=nextX;worldY=nextY;
  }else speed=0;
 }
 cameraX=worldX-W/2;
 cameraY=worldY-H/2;
 if(speed>.2){
  foamTimer+=dt;
  if(foamTimer>Math.max(25,90/speed)){addFoam();foamTimer=0;}
 }else foamTimer=0;
 updateFoam(dt);
 checkInteractions();
}

function loop(timestamp){
 const dt=Math.min(timestamp-lastTime||16,40);
 lastTime=timestamp;time=timestamp;
 update(dt);
 ctx.clearRect(0,0,W,H);
 ctx.fillStyle="#667d55";ctx.fillRect(0,0,W,H);
 const zoom=getCameraZoom();
 ctx.save();
 ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-W/2,-H/2);
 drawLake();drawHarbor();drawPier();drawDockingBox();
 drawPhotoSpots();drawFoam();

 drawShipSvg(ctx,ships[selectedShip],W/2,H/2,angle,.18*ships[selectedShip].scale);

 ctx.restore();
 coords.textContent="X: "+Math.round(worldX)+" / Y: "+Math.round(worldY);
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

addEventListener("keydown",e=>{
 if(gameEnded||revealLocked)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 keys[k]=true;
 if(fishGame.active && fishGame.phase==="playing" && (k===" "||k==="ArrowUp"||k==="w")){
  e.preventDefault();
  fishGame.holding=true;
 }
 if(k.startsWith("Arrow"))e.preventDefault();
});
addEventListener("keyup",e=>{
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 keys[k]=false;
 if(k===" "||k==="ArrowUp"||k==="w"){
  fishGame.holding=false;
 }
});

const joystick=document.getElementById("joystick");
const stick=document.getElementById("stick");

function moveJoystick(e){
 const r=joystick.getBoundingClientRect();
 let dx=e.clientX-(r.left+r.width/2);
 let dy=e.clientY-(r.top+r.height/2);
 const max=37,len=Math.hypot(dx,dy);
 if(len>max){dx=dx/len*max;dy=dy/len*max;}
 joyX=dx/max;joyY=dy/max;
 stick.style.left=(34+dx)+"px";
 stick.style.top=(34+dy)+"px";
}
joystick.addEventListener("pointerdown",e=>{
 if(activeOverlay||gameEnded||revealLocked)return;
 joyActive=true;joystick.setPointerCapture(e.pointerId);moveJoystick(e);
});
joystick.addEventListener("pointermove",e=>{if(joyActive)moveJoystick(e);});
function releaseJoystick(){
 joyActive=false;joyX=0;joyY=0;
 stick.style.left="34px";stick.style.top="34px";
}
joystick.addEventListener("pointerup",releaseJoystick);
joystick.addEventListener("pointercancel",releaseJoystick);

/* =========================================================
   12 GEMİLİK SEÇİM MENÜSÜ
========================================================= */

const list=document.getElementById("shipList");

function drawPreview(preview,ship){
 const c=preview.getContext("2d");
 c.imageSmoothingEnabled=false;
 c.clearRect(0,0,preview.width,preview.height);
 c.fillStyle="#174e70";
 c.fillRect(0,0,preview.width,preview.height);
 for(let i=0;i<5;i++){
  rect(c,10+i*43,24+(i%2)*30,24,1,"#39718a");
  rect(c,20+i*39,100-(i%2)*22,18,1,"#39718a");
 }
 if(!ship.image.complete || !ship.image.naturalWidth){
  ship.image.addEventListener("load",()=>drawPreview(preview,ship),{once:true});
  return;
 }
 drawShipSvg(c,ship,preview.width/2,preview.height/2,0,.244*ship.scale);
}

function buildShipMenu(){
 list.innerHTML="";
 ships.forEach((ship,index)=>{
  const card=document.createElement("div");
  card.className="shipCard"+(index===selectedShip?" selected":"");
  const preview=document.createElement("canvas");
  preview.className="shipPreview";
  preview.width=240;preview.height=150;
  const name=document.createElement("div");
  name.className="shipName";
  name.textContent=String(index+1).padStart(2,"0")+". "+ship.name;
  const desc=document.createElement("div");
  desc.className="shipDesc";
  desc.textContent=ship.desc+" · Hız "+ship.maxSpeed.toFixed(2);
  const button=document.createElement("button");
  button.textContent=index===selectedShip?"SEÇİLİ TEKNE":"BU TEKNEYİ SEÇ";
  button.addEventListener("click",()=>{
   selectedShip=index;
   buildShipMenu();
   closeOverlay("shipPanel");
  });
  card.append(preview,name,desc,button);
  list.appendChild(card);
  drawPreview(preview,ship);
 });
}

document.getElementById("inventoryButton").addEventListener("click",()=>{
 if(activeOverlay||gameEnded||revealLocked)return;
 renderInventory();
 openOverlay("inventoryPanel");
 speed=0;
 releaseJoystick();
});
document.getElementById("closeInventory").addEventListener("click",()=>{
 closeOverlay("inventoryPanel");
});
document.getElementById("shipsButton").addEventListener("click",()=>{
 if(activeOverlay||gameEnded||revealLocked)return;
 buildShipMenu();openOverlay("shipPanel");
});
document.getElementById("closePanel").addEventListener("click",()=>{
 closeOverlay("shipPanel");
});
document.getElementById("closeDock").addEventListener("click",()=>{
 closeOverlay("dockPanel",true);
});
document.getElementById("closeFishing").addEventListener("click",()=>{
 stopFishingMinigame();
 closeOverlay("fishingPanel",true);
});
document.getElementById("closeShop").addEventListener("click",()=>{
 closeOverlay("shopPanel");openOverlay("dockPanel");
});

document.querySelectorAll("[data-shop]").forEach(button=>{
 button.addEventListener("click",()=>{
  const name=button.dataset.shop;
  closeOverlay("dockPanel");
  document.getElementById("shopTitle").textContent=name;
  const messages={
   "FOTOĞRAFÇI":"Fotoğrafçılık malzemeleri dükkânı.<br><br>Gölde 7 farklı fotoğrafın her birinden 5 kopya bulunuyor. Birini bulduğunda diğer 4 kopyası da haritadan kalkar.",
   "TAMİRHANE":"Tekne bakım ve onarım bölümü.<br><br>Teknenin gövdesi ve motoru iyi durumda.",
   "TAKAS":"Topladığın "+collectedPhotoIds.size+" / "+PHOTO_ITEMS.length+" fotoğraf sağ üstteki albümde saklanıyor.",
   "TEKNECİ":"Tekne hızları 1.00 ile 5.00 arasında kademeli olarak ayarlandı."
  };
  document.getElementById("shopMessage").innerHTML=messages[name]||"Bu dükkân yakında açılacak.";
  openOverlay("shopPanel");
 });
});

buildShipMenu();

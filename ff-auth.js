(function(){try{var h=location.hash,i=h.indexOf('ffsync=');if(i<0||window.__ffSyncIn||location.hostname!=='frenchfries777mc.github.io')return;window.__ffSyncIn=1;var raw=h.slice(i+7),rest=h.slice(0,i).replace(/[#&]+$/,'');history.replaceState(null,'',location.pathname+location.search+rest);if(!/^https:\/\/frenchfries777\.com\//.test(document.referrer||''))return;var o=JSON.parse(decodeURIComponent(escape(atob(raw.replace(/-/g,'+').replace(/_/g,'/'))))),ok=function(k){return !/^(sb-|ffSso|ffSync|ffLoginLock)/.test(k)},k;for(k in (o.s||{}))if(Object.prototype.hasOwnProperty.call(o.s,k)&&ok(k)){try{localStorage.setItem(k,String(o.s[k]))}catch(e){}}(o.d||[]).forEach(function(k){if(ok(k))localStorage.removeItem(k)});localStorage.setItem('ffSyncBase',JSON.stringify(o.b||{}));}catch(e){}})();   /* github.io: frenchfries777.com 과 맞춘 기기 저장값을 받아요 (ff-auth.js 의 저장 맞추기) */
try{if(!/^\/(hub\/)?log-in\//.test(location.pathname))addEventListener('pagehide',function(){try{if(!window.__ffPull)localStorage.setItem('ffSyncT',String(Date.now()))}catch(e){}})}catch(e){}   /* 이 주소를 마지막으로 쓴 때 (두 주소의 저장이 서로 다를 때 더 최근 것을 고르는 데 써요) */
if(location.hostname==='frenchfries777mc.github.io'&&!window.__ffRedir){var s=document.createElement('script');s.src='https://frenchfries777.com/games/ff-redirect.js';(document.head||document.documentElement).appendChild(s);}
/* Frenchfries777 계정 로그인 (허브 · 게임 사이트 공용)
   쓰는 법 (사이트 HTML에):
     <span data-ff-account></span>                         ← 로그인 버튼 / 닉네임이 들어갈 자리 (여러 개 가능)
     <script src="https://frenchfries777.com/games/ff-auth.js"></script>
   - frenchfries777.com/ 아래의 모든 페이지는 로그인 정보를 같이 써요. 여기서 로그인하면 Stickseum · Beaconfall 게임은
     따로 할 것 없이 로그인된 채로 열려요 (supabase-js 기본 저장 위치 sb-<프로젝트>-auth-token 을 그대로 쓰기 때문).
   - 닉네임을 누르면 공용 프로필 카드(ff-profile.js)와 로그아웃이 나와요.
   - 스크립트로 쓰고 싶으면: FFAuth.ready.then(sb=>...), FFAuth.user(), FFAuth.onChange(fn), FFAuth.openLogin(), FFAuth.openProfile(), FFAuth.signOut()
   - 페이지에 이미 같은 프로젝트의 supabase 클라이언트가 있으면 이 스크립트보다 먼저 window.FFAuthClient = sb; 로 넘겨 주세요. */
(function(){
'use strict';
if(window.FFAuth) return;
var SB_URL='https://kebsbuvuutilitwlvxzv.supabase.co', SB_KEY='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf';
var SB_LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js', SB_SRI='sha384-GFr3yTh5lJznCbZfpTtXnwboFsxqtTQoeTZCRHhE0579KrRmlCzen5AA8ohaB5ug';
var me=document.currentScript, BASE=(me&&me.src)?me.src.replace(/[^\/]*$/,''):'https://frenchfries777.com/games/';

var L={
 ko:{login:'로그인',signup:'계정 만들기',logout:'로그아웃',card:'🪪 프로필 카드',ach:'🏆 도전과제',id:'아이디 (영문/숫자, 3~16자)',pw:'비밀번호 (10자 이상, 영문+숫자)',busy:'처리 중...',
     title:'Frenchfries777 계정',sub:'Frenchfries777계정을 만들거나 Google/Github로 로그인 하세요. 로그인한 사람은 게임 기록이 저장되고 허브 코인과 친구 기능을 사용할 수 있습니다.',more:'자세히 알아보기',
     badId:'아이디는 영문/숫자/밑줄 3~16자로 해주세요.',badPw:'비밀번호는 10자 이상이고 영문과 숫자를 모두 넣어 주세요.',taken:'이미 있는 아이디예요.',cred:'아이디 또는 비밀번호가 틀렸어요.',
     rate:'로그인을 너무 많이 시도했어요. 몇 분 뒤에 다시 해 주세요.',net:'서버에 연결하지 못했어요. 인터넷을 확인해 주세요.',fail:'로그인하지 못했어요.',
     noAcc:'계정이 없나요?',hasAcc:'이미 계정이 있나요?',close:'닫기',hi:'{0}님',hub:'허브',hubT:'Frenchfries777 허브로 돌아가기'},
 en:{login:'Log in',signup:'Create account',logout:'Log out',card:'🪪 Profile card',ach:'🏆 Achievements',id:'Username (letters/numbers, 3–16)',pw:'Password (10+ characters, letters + numbers)',busy:'Working...',
     title:'Frenchfries777 account',sub:'Create a Frenchfries777 account or sign in with Google/GitHub. Signed-in players get saved game records, Hub Coins and friends.',more:'Learn more',
     badId:'Use 3–16 letters, numbers or underscores.',badPw:'Use at least 10 characters with letters and numbers.',taken:'That username is taken.',cred:'Wrong username or password.',
     rate:'Too many tries. Please wait a few minutes.',net:'Could not reach the server. Check your connection.',fail:'Could not log in.',
     noAcc:'No account yet?',hasAcc:'Already have an account?',close:'Close',hi:'{0}',hub:'Hub',hubT:'Back to the Frenchfries777 hub'},
 es:{login:'Iniciar sesión',signup:'Crear cuenta',logout:'Cerrar sesión',card:'🪪 Tarjeta de perfil',id:'Usuario (letras/números, 3–16)',pw:'Contraseña (10+ caracteres, letras + números)',busy:'Procesando...',
     title:'Cuenta Frenchfries777',sub:'Create a Frenchfries777 account or sign in with Google/GitHub. Signed-in players get saved game records, Hub Coins and friends.',more:'Learn more',
     badId:'Usa de 3 a 16 letras, números o guiones bajos.',badPw:'Usa al menos 6 caracteres.',taken:'Ese usuario ya existe.',cred:'Usuario o contraseña incorrectos.',
     rate:'Demasiados intentos. Espera unos minutos.',net:'No se pudo conectar con el servidor.',fail:'No se pudo iniciar sesión.',
     noAcc:'¿No tienes cuenta?',hasAcc:'¿Ya tienes cuenta?',close:'Cerrar',hi:'{0}',hub:'Inicio',hubT:'Volver al inicio de Frenchfries777'},
 fr:{login:'Se connecter',signup:'Créer un compte',logout:'Se déconnecter',card:'🪪 Carte de profil',id:'Identifiant (lettres/chiffres, 3–16)',pw:'Mot de passe (10+ caractères, lettres + chiffres)',busy:'Traitement...',
     title:'Compte Frenchfries777',sub:'Create a Frenchfries777 account or sign in with Google/GitHub. Signed-in players get saved game records, Hub Coins and friends.',more:'Learn more',
     badId:'Utilise 3 à 16 lettres, chiffres ou tirets bas.',badPw:'Au moins 6 caractères.',taken:'Cet identifiant est déjà pris.',cred:'Identifiant ou mot de passe incorrect.',
     rate:'Trop de tentatives. Réessaie dans quelques minutes.',net:'Impossible de joindre le serveur.',fail:'Connexion impossible.',
     noAcc:'Pas encore de compte ?',hasAcc:'Déjà un compte ?',close:'Fermer',hi:'{0}',hub:'Accueil',hubT:'Retour à l’accueil Frenchfries777'},
 de:{login:'Anmelden',signup:'Konto erstellen',logout:'Abmelden',card:'🪪 Profilkarte',id:'Benutzername (Buchstaben/Zahlen, 3–16)',pw:'Passwort (mind. 10 Zeichen, Buchstaben + Zahlen)',busy:'Wird bearbeitet...',
     title:'Frenchfries777-Konto',sub:'Create a Frenchfries777 account or sign in with Google/GitHub. Signed-in players get saved game records, Hub Coins and friends.',more:'Learn more',
     badId:'3–16 Buchstaben, Zahlen oder Unterstriche.',badPw:'Mindestens 6 Zeichen.',taken:'Dieser Name ist vergeben.',cred:'Benutzername oder Passwort falsch.',
     rate:'Zu viele Versuche. Bitte ein paar Minuten warten.',net:'Server nicht erreichbar.',fail:'Anmeldung fehlgeschlagen.',
     noAcc:'Noch kein Konto?',hasAcc:'Schon ein Konto?',close:'Schließen',hi:'{0}',hub:'Start',hubT:'Zurück zur Frenchfries777-Startseite'},
 ja:{login:'ログイン',signup:'アカウント作成',logout:'ログアウト',card:'🪪 プロフィールカード',id:'ID（英数字、3〜16文字）',pw:'パスワード（10文字以上、英字+数字）',busy:'処理中...',
     title:'Frenchfries777アカウント',sub:'Create a Frenchfries777 account or sign in with Google/GitHub. Signed-in players get saved game records, Hub Coins and friends.',more:'Learn more',
     badId:'IDは英数字とアンダーバーで3〜16文字にしてください。',badPw:'パスワードは6文字以上にしてください。',taken:'そのIDはすでに使われています。',cred:'IDまたはパスワードが違います。',
     rate:'試行回数が多すぎます。数分後にもう一度お試しください。',net:'サーバーに接続できませんでした。',fail:'ログインできませんでした。',
     noAcc:'アカウントがありませんか？',hasAcc:'すでにアカウントがありますか？',close:'閉じる',hi:'{0}さん',hub:'ハブ',hubT:'Frenchfries777 ハブに戻る'},
 zh:{"login":"登录","signup":"创建账号","logout":"退出登录","card":"🪪 个人资料卡","id":"用户名（字母/数字，3–16位）","pw":"密码（至少10位，字母+数字）","busy":"处理中...","title":"Frenchfries777 账号","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash 共用一个账号。在这里登录后，进入游戏时也会保持登录。","badId":"请使用3–16位字母、数字或下划线。","badPw":"密码至少需要6位。","taken":"该用户名已被使用。","cred":"用户名或密码错误。","rate":"尝试次数过多，请几分钟后再试。","net":"无法连接服务器，请检查网络。","fail":"无法登录。","noAcc":"还没有账号？","hasAcc":"已有账号？","close":"关闭","hi":"{0}","hub":"主页","hubT":"返回 Frenchfries777 主页"},
 pt:{"login":"Entrar","signup":"Criar conta","logout":"Sair","card":"🪪 Cartão de perfil","id":"Usuário (letras/números, 3–16)","pw":"Senha (10+ caracteres, letras + números)","busy":"Processando...","title":"Conta Frenchfries777","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash usam a mesma conta. Entre aqui e os jogos já começam com você conectado.","badId":"Use de 3 a 16 letras, números ou sublinhados.","badPw":"Use pelo menos 6 caracteres.","taken":"Esse usuário já existe.","cred":"Usuário ou senha incorretos.","rate":"Tentativas demais. Espere alguns minutos.","net":"Não foi possível conectar ao servidor. Verifique sua conexão.","fail":"Não foi possível entrar.","noAcc":"Ainda não tem conta?","hasAcc":"Já tem conta?","close":"Fechar","hi":"{0}","hub":"Início","hubT":"Voltar ao início da Frenchfries777"},
 ru:{"login":"Войти","signup":"Создать аккаунт","logout":"Выйти","card":"🪪 Карточка профиля","id":"Логин (буквы/цифры, 3–16)","pw":"Пароль (от 10 символов, буквы + цифры)","busy":"Обработка...","title":"Аккаунт Frenchfries777","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash используют один аккаунт. Войдите здесь, и игры тоже откроются с входом.","badId":"Используйте 3–16 букв, цифр или подчёркиваний.","badPw":"Минимум 6 символов.","taken":"Этот логин уже занят.","cred":"Неверный логин или пароль.","rate":"Слишком много попыток. Подождите несколько минут.","net":"Не удалось связаться с сервером. Проверьте подключение.","fail":"Не удалось войти.","noAcc":"Ещё нет аккаунта?","hasAcc":"Уже есть аккаунт?","close":"Закрыть","hi":"{0}","hub":"Хаб","hubT":"Вернуться в хаб Frenchfries777"},
 tr:{"login":"Giriş yap","signup":"Hesap oluştur","logout":"Çıkış yap","card":"🪪 Profil kartı","id":"Kullanıcı adı (harf/rakam, 3–16)","pw":"Şifre (en az 10 karakter, harf + rakam)","busy":"İşleniyor...","title":"Frenchfries777 hesabı","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash tek bir hesabı paylaşır. Buradan giriş yaparsan oyunlar da giriş yapılmış olarak açılır.","badId":"3–16 harf, rakam veya alt çizgi kullan.","badPw":"En az 6 karakter kullan.","taken":"Bu kullanıcı adı alınmış.","cred":"Kullanıcı adı veya şifre yanlış.","rate":"Çok fazla deneme. Birkaç dakika bekle.","net":"Sunucuya bağlanılamadı. Bağlantını kontrol et.","fail":"Giriş yapılamadı.","noAcc":"Henüz hesabın yok mu?","hasAcc":"Zaten hesabın var mı?","close":"Kapat","hi":"{0}","hub":"Merkez","hubT":"Frenchfries777 merkezine dön"},
 it:{"login":"Accedi","signup":"Crea account","logout":"Esci","card":"🪪 Scheda profilo","id":"Nome utente (lettere/numeri, 3–16)","pw":"Password (10+ caratteri, lettere + numeri)","busy":"Attendere...","title":"Account Frenchfries777","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash condividono un account. Accedi qui e anche i giochi partono con l'accesso.","badId":"Usa 3–16 lettere, numeri o trattini bassi.","badPw":"Usa almeno 6 caratteri.","taken":"Quel nome utente è già preso.","cred":"Nome utente o password errati.","rate":"Troppi tentativi. Aspetta qualche minuto.","net":"Impossibile raggiungere il server. Controlla la connessione.","fail":"Impossibile accedere.","noAcc":"Non hai ancora un account?","hasAcc":"Hai già un account?","close":"Chiudi","hi":"{0}","hub":"Hub","hubT":"Torna all'hub di Frenchfries777"},
 pl:{"login":"Zaloguj się","signup":"Załóż konto","logout":"Wyloguj się","card":"🪪 Karta profilu","id":"Nazwa użytkownika (litery/cyfry, 3–16)","pw":"Hasło (min. 10 znaków, litery + cyfry)","busy":"Przetwarzanie...","title":"Konto Frenchfries777","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash mają wspólne konto. Zaloguj się tutaj, a gry też uruchomią się zalogowane.","badId":"Użyj 3–16 liter, cyfr lub podkreśleń.","badPw":"Użyj co najmniej 6 znaków.","taken":"Ta nazwa użytkownika jest zajęta.","cred":"Błędna nazwa użytkownika lub hasło.","rate":"Zbyt wiele prób. Poczekaj kilka minut.","net":"Nie można połączyć się z serwerem. Sprawdź połączenie.","fail":"Nie udało się zalogować.","noAcc":"Nie masz jeszcze konta?","hasAcc":"Masz już konto?","close":"Zamknij","hi":"{0}","hub":"Hub","hubT":"Wróć do huba Frenchfries777"},
 ar:{"login":"تسجيل الدخول","signup":"إنشاء حساب","logout":"تسجيل الخروج","card":"🪪 بطاقة الملف الشخصي","id":"اسم المستخدم (حروف/أرقام، 3–16)","pw":"كلمة المرور (10 أحرف أو أكثر، حروف + أرقام)","busy":"جارٍ العمل...","title":"حساب Frenchfries777","sub":"تشترك Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash في حساب واحد. سجّل الدخول هنا وستبدأ الألعاب وأنت مسجّل.","badId":"استخدم 3–16 حرفًا أو رقمًا أو شرطة سفلية.","badPw":"استخدم 6 أحرف على الأقل.","taken":"اسم المستخدم هذا مأخوذ.","cred":"اسم المستخدم أو كلمة المرور غير صحيحة.","rate":"محاولات كثيرة. انتظر بضع دقائق من فضلك.","net":"تعذر الوصول إلى الخادم. تحقق من اتصالك.","fail":"تعذر تسجيل الدخول.","noAcc":"ليس لديك حساب بعد؟","hasAcc":"لديك حساب بالفعل؟","close":"إغلاق","hi":"{0}","hub":"المركز","hubT":"العودة إلى مركز Frenchfries777"},
 nw:{"login":"Selfgive","signup":"Make partymember file","logout":"Unselfgive","card":"🪪 Partymember card","id":"Comradename (speakwrite/counts, 3–16)","pw":"Thinkkey (10+ comrades, speakwrite + counts)","busy":"Ministry working...","title":"Frenchfries777 partymember file","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash share one partymember file. Login here and the games start logged in. The Party sees all.","badId":"Do 3–16 speakwrite, counts or underscores.","badPw":"Do at doubleunplus 6 comrades.","taken":"That comradename is getted.","cred":"Ungood comradename or thinkkey.","rate":"Too many tries. Thinkpol has been informed. Wait a few minutes.","net":"Server unreachable. Check your telescreen.","fail":"Could unselfgive.","noAcc":"No partymember file yet?","hasAcc":"Already a partymember?","close":"Unopen","hi":"{0}","hub":"Hub","hubT":"Back to the Frenchfries777 Ministry"},
 gk:{"login":"통나무 안에","signup":"창조하다 계좌","logout":"통나무 밖으로","card":"🪪 옆얼굴 카드","id":"사용자 이름 (편지들/숫자들, 3–16)","pw":"통과 단어 (10+ 성격들, 편지들 + 숫자들)","busy":"일하하는 중...","title":"Frenchfries777 계좌","sub":"Stickseum, SeumArena, Crown Envoy, Beaconfall, Isleport, Vowkeep, Tumble Crown, Dummy Party, Gatecrash 주식 하나 계좌. 통나무 안에 여기 그리고 그 사냥감들 시작하다 벌목된 안에 또한.","badId":"사용하다 3–16 편지들, 숫자들 또는 underscores.","badPw":"사용하다 에서 최소한 6 성격들.","taken":"저것 사용자 이름 이다 잡힌.","cred":"틀린 사용자 이름 또는 통과 단어.","rate":"또한 많은 시도하다들. 제발 기다리다 하나의 몇몇 회의록.","net":"할 수 있었다 아니다 도달하다 그 섬기는 사람. 수표 당신의 연줄.","fail":"할 수 있었다 아니다 통나무 안에.","noAcc":"아니요 계좌 아직?","hasAcc":"이미 가지다 하나의 계좌?","close":"가까운","hi":"{0}님","hub":"바퀴통","hubT":"등 에게 그 Frenchfries777 바퀴통"}
};
/* 계정 메뉴의 도전과제 버튼 (나중에 들어온 문구) */
(function(){ var A={es:'🏆 Logros',fr:'🏆 Succès',de:'🏆 Erfolge',ja:'🏆 実績',zh:'🏆 成就',pt:'🏆 Conquistas',ru:'🏆 Достижения',tr:'🏆 Başarımlar',it:'🏆 Obiettivi',pl:'🏆 Osiągnięcia',ar:'🏆 الإنجازات',nw:'🏆 Plusdoings',gk:'🏆 업적들'}; for(var l in A) if(L[l]&&!L[l].ach) L[l].ach=A[l]; })();
function lang(){ var c=[]; try{ var s=localStorage.getItem('arenaClashLang'); if(s) c.push(s); }catch(e){} try{ c=c.concat(navigator.languages||[navigator.language||'']); }catch(e){}
  for(var i=0;i<c.length;i++){ var b=String(c[i]||'').toLowerCase().split('-')[0]; if(b!=='zh'&&L[b]) return b; } return 'en'; }
var T=L[lang()];
/* 로그인은 frenchfries777.com/log-in/ 한 곳에서 해요. 사이트의 로그인 버튼은 그 페이지로 보냈다가, 끝나면 원래 있던 곳으로 돌려보내요 */
var LOGIN_URL='https://frenchfries777.com/log-in/', onLP=/^\/log-in\/?/.test(location.pathname||'')&&/(^|\.)frenchfries777\.com$/.test(location.hostname), lpBusy=false;
/* 로그인 왕복 표(state): 나갈 때 만든 값이 돌아올 때 같아야 로그인표를 받아요 (남이 만든 #ffsso= 링크로 내 브라우저가 남의 계정에 로그인되는 걸 막아요) */
function ssoSt(){ var v=''; try{ var a=new Uint8Array(12); (window.crypto||window.msCrypto).getRandomValues(a); for(var i=0;i<a.length;i++) v+=('0'+a[i].toString(16)).slice(-2); sessionStorage.setItem('ffSsoSt',v); }catch(e){ v=''; } return v?'&st='+v:''; }
/* Taloric 주소(taloric·trlc·github.io/taloric/)의 로그인은 항상 chat 인증 화면(업데이트 소식으로 코드)을 거쳐요 */
var TAL_AUTH='https://chat.frenchfries777.com/auth/';
function talHost(){ var h=location.hostname; return h==='taloric.frenchfries777.com'||h==='trlc.frenchfries777.com'||(h==='frenchfries777mc.github.io'&&/^\/taloric(\/|$)/.test(location.pathname||'')); }
function loginUrl(){ return talHost()?TAL_AUTH:LOGIN_URL; }
function lpNext(){ try{ var n=new URLSearchParams(location.search).get('next'), u=new URL(n,location.href); if(/^https:$/.test(u.protocol)&&(/(^|\.)frenchfries777\.com$/.test(u.hostname)||u.hostname==='frenchfries777mc.github.io')&&!/^\/(hub\/)?log-in\//.test(u.pathname)) return u.href; }catch(e){} return 'https://frenchfries777.com/'; }
/* 서브도메인(chat.frenchfries777.com)은 저장소가 따로라서, 로그인 페이지가 한 번만 쓰는 표를 받아 넘겨주고 서브도메인이 그 표로 자기 세션을 만들어요 */
var SSO_HOSTS=['chat.frenchfries777.com','frenchfries777mc.github.io'].concat(['games','tools','educations','wiki','prototypes','lounge','community','setting','edu','proto','dd','comm','dumbduck','settings','taloric','trlc','patatas'].map(function(x){ return x+'.frenchfries777.com'; })), ssoSub=SSO_HOSTS.indexOf(location.hostname)>=0, lpSso=onLP&&/[?&]sso=1(&|$)/.test(location.search), lpGoing=false;
/* 기기 저장 맞추기: github.io 와 frenchfries777.com 은 브라우저 저장소가 따로라서, github.io 가 로그인 페이지를 다녀올 때 두 쪽의 저장값을 주고받아 같게 만들어요.
   마지막으로 맞춘 뒤 한쪽만 바뀐 값은 그쪽 것을, 둘 다 바뀐 값은 더 최근에 쓴 주소의 것을 써요. 로그인 정보(sb-...)와 400KB 를 넘는 부분은 빼요. */
var GH='frenchfries777mc.github.io', SYNC_MAX=400000;
function syncOk(k){ return !/^(sb-|ffSso|ffSync|ffLoginLock|arenaClashPw)/.test(k); }
function syncH(s){ var h=2166136261; for(var i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619)>>>0; return s.length+':'+h; }
function syncEnc(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_'); }
function syncDec(t){ return JSON.parse(decodeURIComponent(escape(atob(String(t).replace(/-/g,'+').replace(/_/g,'/'))))); }
function syncAll(){ var d={}; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i), v=localStorage.getItem(k); if(syncOk(k)&&v!==null) d[k]=v; } return d; }
function syncPack(){ var d=syncAll(), n=0, x=[], b={}, k; for(k in d) n+=k.length+d[k].length;
  var ks=Object.keys(d).sort(function(a,c){ return d[c].length-d[a].length; });
  for(var i=0;n>SYNC_MAX&&i<ks.length;i++){ n-=ks[i].length+d[ks[i]].length; delete d[ks[i]]; x.push(ks[i]); }
  try{ b=JSON.parse(localStorage.getItem('ffSyncBase')||'{}')||{}; }catch(e){ b={}; }
  return syncEnc({d:d,x:x,b:b,t:+localStorage.getItem('ffSyncT')||0}); }
function syncMerge(o){ var G=o.d||{}, B=o.b||{}, X=o.x||[], C=syncAll(), out={s:{},d:[],b:{}}, n=0, seen={}, k;
  var gNew=(+o.t||0)>=(+localStorage.getItem('ffSyncT')||0);
  X.forEach(function(k){ seen[k]=1; if(B[k]!==undefined) out.b[k]=B[k]; });
  function one(k){ if(seen[k]||!syncOk(k)) return; seen[k]=1;
    var g=Object.prototype.hasOwnProperty.call(G,k)?String(G[k]):undefined, c=Object.prototype.hasOwnProperty.call(C,k)?C[k]:undefined;
    if(g===c){ out.b[k]=syncH(g); return; }
    var hg=g===undefined?null:syncH(g), hc=c===undefined?null:syncH(c), hb=B[k]===undefined?null:B[k];
    var useG=g===undefined?false:(c===undefined?true:(hc===hb?true:(hg===hb?false:gNew)));   /* 한쪽에만 있는 값은 지우지 않고 없는 쪽으로 가져와요 */
    if(useG){ try{ if(g===undefined) localStorage.removeItem(k); else{ localStorage.setItem(k,g); out.b[k]=hg; } }catch(e){ if(hb!==null) out.b[k]=hb; } }
    else if(c===undefined) out.d.push(k);
    else if(n+k.length+c.length<=SYNC_MAX){ n+=k.length+c.length; out.s[k]=c; out.b[k]=hc; }
    else if(hb!==null) out.b[k]=hb; }
  for(k in G) one(k); for(k in C) one(k);
  return syncEnc(out); }
var lpSyncIn=null; if(onLP){ try{ var hm=/[#&]ffsync=([^&]*)/.exec(location.hash||''); if(hm&&/^https:\/\/frenchfries777mc\.github\.io\//.test(document.referrer||'')) lpSyncIn=syncDec(hm[1]); }catch(e){ lpSyncIn=null; } }
/* frenchfries777.com 에 처음 들어온 브라우저는 한 번 github.io 를 다녀와서 거기 있던 저장을 가져와요 (github.io/hub/log-in/?pull=1 이 자기 저장을 들고 로그인 페이지로 와요) */
var ffPull=false;
/* github.io 를 쓴 적이 있는 브라우저(ffSyncPull=2)는 탭을 새로 열 때마다, 아니면 한 번만 다녀와요 */
function ffPullDue(){ var f=localStorage.getItem('ffSyncPull'); return f==='2'?!sessionStorage.getItem('ffSyncPulled'):f!=='3'; }
try{ if(location.hostname===GH&&/^\/hub\/log-in\//.test(location.pathname)&&/[?&]pull=1(&|$)/.test(location.search)&&/^https:\/\/frenchfries777\.com\//.test(document.referrer||'')){ ffPull=true;
    location.replace(LOGIN_URL+'?sso=1&tok=0'+ssoSt()+'&next='+encodeURIComponent(new URLSearchParams(location.search).get('next')||'https://frenchfries777.com/')+'#ffsync='+syncPack()); }
  else if(location.hostname==='frenchfries777.com'&&!onLP&&window.top===window&&!navigator.webdriver&&!/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent||'')&&ffPullDue()){
    localStorage.setItem('ffSyncPull','3'); sessionStorage.setItem('ffSyncPulled','1'); ffPull=true; window.__ffPull=1;
    location.replace('https://'+GH+'/hub/log-in/?pull=1&next='+encodeURIComponent(location.href.replace(/#.*$/,''))); } }catch(e){}
async function lpGo(){ if(lpGoing) return; lpGoing=true; var n=lpNext();
  try{ var nh=new URL(n).hostname; if(lpSyncIn&&/(^|\.)frenchfries777\.com$/.test(nh)){ try{ syncMerge(lpSyncIn); if(+lpSyncIn.t>0) localStorage.setItem('ffSyncPull','2'); }catch(e){} }
    if(SSO_HOSTS.indexOf(nh)>=0){ var t='', sy='';
    if(nh===GH&&lpSyncIn){ try{ sy='&ffsync='+syncMerge(lpSyncIn); }catch(e){ sy=''; } }
    try{ if(user&&sb&&!/[?&]tok=0(&|$)/.test(location.search)){ var s=(await sb.auth.getSession()).data.session, r=await fetch(SB_URL+'/functions/v1/dynamic-action',{method:'POST',headers:{Authorization:'Bearer '+s.access_token,apikey:SB_KEY}}), j=r.ok?await r.json():null; t=(j&&j.t)||''; } }catch(e){}
    var stq=''; try{ var stv=new URLSearchParams(location.search).get('st'); if(stv&&/^[0-9a-f]{8,64}$/.test(stv)) stq='&st='+stv; }catch(e){}
    n=n.replace(/#.*$/,'')+'#ffsso='+(t||0)+stq+sy; } }catch(e){}
  location.replace(n); }
async function ssoIn(u){ if(/[?&]dedicated=1(&|$)/.test(location.search||'')) return u||null;   /* 서버의 전용 방장(화면 없는 브라우저)은 로그인 페이지를 다녀오지 않아요: 다녀오면 방장 창이 계속 끊겨요 */
  if(!u&&location.hostname!=='frenchfries777mc.github.io'&&!/^#ffsso=/.test(location.hash||'')&&/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent||'')) return null;   /* 검색 로봇은 로그인 페이지를 왔다 갔다 하지 않아요 */
  var m=/^#ffsso=([^&]*)/.exec(location.hash||''), gh=location.hostname===GH&&!talHost(), auto=false, off=false;
  try{ auto=sessionStorage.getItem('ffSsoAuto')==='1'; sessionStorage.removeItem('ffSsoAuto'); off=!!localStorage.getItem('ffSsoOff'); }catch(e){}
  if(ffPull) return u||null;
  var stOk=false; if(m){ try{ var sm=/[#&]st=([0-9a-f]+)/.exec(location.hash||''), sv=sessionStorage.getItem('ffSsoSt'); stOk=!!(sm&&sv&&sm[1]===sv); sessionStorage.removeItem('ffSsoSt'); }catch(e){} }   /* 표가 없거나 다르면 로그인표를 쓰지 않아요 */
  if(m){ try{ history.replaceState(null,'',location.pathname+location.search); sessionStorage.setItem('ffSsoTried','1'); }catch(e){} }
  if(u&&(m||!gh)) return u;
  if(m){ if(m[1]&&m[1]!=='0'&&stOk&&!(auto&&off)){ try{ var r=await sb.auth.verifyOtp({token_hash:m[1],type:'magiclink'}); if(r.error) r=await sb.auth.verifyOtp({token_hash:m[1],type:'email'});
      if(r.data&&r.data.session){ try{ localStorage.removeItem('ffSsoOff'); localStorage.setItem(mfaKey(r.data.session.user.id),String(Date.now())); }catch(e){} return r.data.session.user; }   /* 허브에서 2단계 인증을 통과해야 받는 표라서, 이 서브도메인에서는 다시 묻지 않아요 */ }catch(e){} }
    return null; }
  /* github.io 는 로그인돼 있거나 일부러 로그아웃했어도 탭마다 한 번은 다녀와요 (기기 저장 맞추기). 그때는 로그인 표를 새로 받지 않거나, 받아도 쓰지 않아요 */
  try{ if(sessionStorage.getItem('ffSsoTried')||(off&&!gh)) return u||null; sessionStorage.setItem('ffSsoTried','1'); sessionStorage.setItem('ffSsoAuto','1'); }catch(e){ return u||null; }
  var sy=''; if(gh){ try{ sy='#ffsync='+syncPack(); }catch(e){ sy=''; } }
  location.replace(loginUrl()+'?sso=1'+(u||off?'&tok=0':'')+ssoSt()+'&next='+encodeURIComponent(location.href.replace(/#.*$/,''))+sy); return u||null; }
function lpMine(){ return !onLP&&(/(^|\.)frenchfries777\.com$/.test(location.hostname)||location.hostname==='frenchfries777mc.github.io'); }
var ACHL={es:'🏆 Logros',fr:'🏆 Succès',de:'🏆 Erfolge',ja:'🏆 実績',zh:'🏆 成就',pt:'🏆 Conquistas',ru:'🏆 Достижения',tr:'🏆 Başarımlar',it:'🏆 Obiettivi',pl:'🏆 Osiągnięcia',ar:'🏆 الإنجازات',nw:'🏆 Plusdoings',gk:'🏆 업적'};   // 도전과제 버튼 이름 (ko/en은 위 사전에 있어요)
/* the shared language setting (ff-lang.js): pages that load only this script still keep the games' language keys in step */
if(!window.FFLang){ try{ var ls=document.createElement('script'); ls.src=BASE+'ff-lang.js'; document.head.appendChild(ls); }catch(e){} }
function fmt(s,a){ return String(s).replace('{0}',a); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

function loadScript(src, test, sri){ return new Promise(function(res){ if(test()) return res(true); var s=document.createElement('script'); s.src=src; if(sri){ s.integrity=sri; s.crossOrigin='anonymous'; }   /* 내용이 달라지면(CDN 침해) 브라우저가 실행하지 않아요 */
   s.onload=function(){ res(test()); }; s.onerror=function(){ res(false); }; document.head.appendChild(s); }); }

var sb=null, user=null, prof=null, subs=[];
var ready=(async function(){
  try{
    if(window.FFAuthClient) sb=window.FFAuthClient;
    else if(await loadScript(SB_LIB, function(){ return !!(window.supabase&&window.supabase.createClient); }, SB_SRI)) sb=window.supabase.createClient(SB_URL, SB_KEY);
  }catch(e){ sb=null; }
  if(!sb){ paint(); return null; }
  try{ var r=await sb.auth.getSession(), u0=r&&r.data&&r.data.session&&r.data.session.user; if(ssoSub) u0=await ssoIn(u0); await setUser(u0); }catch(e){ await setUser(null); }
  sb.auth.onAuthStateChange(function(ev, session){ var u=session&&session.user; if((u&&u.id)!==(user&&user.id)) setTimeout(function(){ setUser(u); },0); });   // never await Supabase calls inside this callback (it can lock up)
  try{ var sp=document.createElement('script'); sp.src='https://frenchfries777.com/games/ff-stock-ping.js?v=20261203a'; sp.onload=function(){ try{ FFStockPing.start(sb); }catch(e){} }; document.head.appendChild(sp); }catch(e){}      /* 주식: 머문 시간 */
  return sb;
})();

/* 2단계 인증 (허브 로그인): 계정에 2단계 인증이 켜져 있으면 이 기기에서 처음 로그인할 때 이메일 코드나 백업 코드를 확인해요.
   한 번 통과하면 이 기기에서 30일 동안 다시 묻지 않고, 로그아웃하면 다시 물어요. (supabase-ff-hub-mfa-2026-12-14.sql)
   상태를 못 읽거나 SQL이 아직 없으면 막지 않고 그대로 들어가요. */
/* 2단계 인증 문구 (언어별). 번역 표: MFAT */
var MFAT={ko:{title:"2단계 인증",m_email:"이 계정은 2단계 인증이 켜져 있어요. 이메일로 받은 코드 또는 백업 코드로 본인 확인을 해 주세요.",m_back:"이 계정은 2단계 인증이 켜져 있어요. 백업 코드로 본인 확인을 해 주세요. 이메일 코드를 쓰려면 로그인한 뒤 계정 설정의 2단계 인증에서 이메일을 등록해 주세요.",ph_email:"이메일 코드 6자리 또는 백업 코드",ph_back:"백업 코드 (xxxxx-xxxxx)",ok:"확인",ask:"이메일로 코드 받기",out:"취소하고 로그아웃",sent:"코드를 보냈어요. 메일함을 확인해 주세요.",wrong:"코드가 달라요.",fallback:"지금은 확인할 수 없어요. 잠시 뒤에 다시 해 주세요.",err:{wait:"조금 뒤에 다시 보내 주세요.",limit:"요청이 너무 많아요. 1시간 뒤에 다시 해 주세요.",expired:"코드가 만료됐어요. 새 코드를 받아 주세요.",locked:"틀린 횟수가 넘었어요. 잠시 뒤에 다시 해 주세요.",nocode:"먼저 이메일로 코드를 받아 주세요.",noemail:"등록된 이메일이 없어요.",nokey:"메일 보내기가 아직 준비되지 않았어요.",send:"메일을 보내지 못했어요. 잠시 뒤에 다시 해 주세요."}},
en:{title:"Two-step check",m_email:"This account has two-step verification on. Confirm it with the code sent to your email or a backup code.",m_back:"This account has two-step verification on. Confirm it with a backup code. To use email codes, log in, then register your email under Two-step verification in account settings.",ph_email:"6-digit email code or backup code",ph_back:"Backup code (xxxxx-xxxxx)",ok:"Confirm",ask:"Email me a code",out:"Cancel and log out",sent:"We sent a code. Check your inbox.",wrong:"That code is wrong.",fallback:"Cannot check right now. Please try again later.",err:{wait:"Please wait a moment and try again.",limit:"Too many requests. Try again in 1 hour.",expired:"The code has expired. Request a new one.",locked:"Too many wrong tries. Please try again later.",nocode:"Request a code by email first.",noemail:"No email is registered.",nokey:"Email sending is not ready yet.",send:"Could not send the email. Please try again later."}},
es:{title:"Verificación en dos pasos",m_email:"Esta cuenta tiene la verificación en dos pasos activada. Confírmala con el código que recibiste por correo o con un código de respaldo.",m_back:"Esta cuenta tiene la verificación en dos pasos activada. Confírmala con un código de respaldo. Para usar códigos por correo, inicia sesión y registra tu correo en la verificación en dos pasos de los ajustes de la cuenta.",ph_email:"Código de 6 dígitos del correo o código de respaldo",ph_back:"Código de respaldo (xxxxx-xxxxx)",ok:"Confirmar",ask:"Enviarme un código por correo",out:"Cancelar y cerrar sesión",sent:"Te enviamos un código. Revisa tu bandeja de entrada.",wrong:"El código no es correcto.",fallback:"No se puede comprobar ahora. Inténtalo más tarde.",err:{wait:"Espera un momento y vuelve a intentarlo.",limit:"Hay demasiadas solicitudes. Inténtalo de nuevo dentro de 1 hora.",expired:"El código ha caducado. Pide uno nuevo.",locked:"Se superó el número de intentos fallidos. Inténtalo más tarde.",nocode:"Primero pide un código por correo.",noemail:"No hay ningún correo registrado.",nokey:"El envío de correos todavía no está listo.",send:"No se pudo enviar el correo. Inténtalo más tarde."}},
fr:{title:"Vérification en deux étapes",m_email:"La vérification en deux étapes est activée pour ce compte. Confirmez votre identité avec le code reçu par e-mail ou avec un code de secours.",m_back:"La vérification en deux étapes est activée pour ce compte. Confirmez votre identité avec un code de secours. Pour utiliser les codes par e-mail, connectez-vous puis enregistrez votre e-mail dans la vérification en deux étapes des paramètres du compte.",ph_email:"Code à 6 chiffres par e-mail ou code de secours",ph_back:"Code de secours (xxxxx-xxxxx)",ok:"Confirmer",ask:"Recevoir un code par e-mail",out:"Annuler et se déconnecter",sent:"Le code a été envoyé. Vérifiez votre boîte de réception.",wrong:"Ce code ne correspond pas.",fallback:"Impossible de vérifier pour le moment. Réessayez plus tard.",err:{wait:"Veuillez patienter un moment puis réessayer.",limit:"Trop de demandes. Réessayez dans 1 heure.",expired:"Le code a expiré. Demandez-en un nouveau.",locked:"Trop d'essais erronés. Réessayez plus tard.",nocode:"Demandez d'abord un code par e-mail.",noemail:"Aucune adresse e-mail n'est enregistrée.",nokey:"L'envoi d'e-mails n'est pas encore prêt.",send:"L'e-mail n'a pas pu être envoyé. Réessayez plus tard."}},
de:{title:"Zwei-Faktor-Prüfung",m_email:"Für dieses Konto ist die Zwei-Faktor-Authentifizierung aktiv. Bestätige dich mit dem Code aus deiner E-Mail oder mit einem Backup-Code.",m_back:"Für dieses Konto ist die Zwei-Faktor-Authentifizierung aktiv. Bestätige dich mit einem Backup-Code. Um E-Mail-Codes zu nutzen, melde dich an und trage deine E-Mail unter Zwei-Faktor-Authentifizierung in den Kontoeinstellungen ein.",ph_email:"6-stelliger E-Mail-Code oder Backup-Code",ph_back:"Backup-Code (xxxxx-xxxxx)",ok:"Bestätigen",ask:"Code per E-Mail senden",out:"Abbrechen und abmelden",sent:"Wir haben einen Code gesendet. Bitte prüfe dein Postfach.",wrong:"Der Code ist falsch.",fallback:"Gerade nicht prüfbar. Bitte versuche es später erneut.",err:{wait:"Bitte warte kurz und versuche es erneut.",limit:"Zu viele Anfragen. Versuche es in 1 Stunde erneut.",expired:"Der Code ist abgelaufen. Fordere einen neuen an.",locked:"Zu viele Fehlversuche. Bitte versuche es später erneut.",nocode:"Fordere zuerst einen Code per E-Mail an.",noemail:"Es ist keine E-Mail-Adresse hinterlegt.",nokey:"Der E-Mail-Versand ist noch nicht bereit.",send:"Die E-Mail konnte nicht gesendet werden. Bitte versuche es später erneut."}},
ja:{title:"2段階認証",m_email:"このアカウントは2段階認証がオンです。メールで受け取ったコードかバックアップコードで本人確認をしてください。",m_back:"このアカウントは2段階認証がオンです。バックアップコードで本人確認をしてください。メールコードを使うには、ログイン後にアカウント設定の2段階認証でメールアドレスを登録してください。",ph_email:"メールの6桁コードまたはバックアップコード",ph_back:"バックアップコード (xxxxx-xxxxx)",ok:"確認",ask:"メールでコードを受け取る",out:"キャンセルしてログアウト",sent:"コードを送信しました。メールボックスを確認してください。",wrong:"コードが違います。",fallback:"今は確認できません。しばらくしてからお試しください。",err:{wait:"少し待ってから、もう一度お試しください。",limit:"リクエストが多すぎます。1時間後にもう一度お試しください。",expired:"コードの有効期限が切れました。新しいコードを受け取ってください。",locked:"間違いの回数が上限を超えました。しばらくしてからお試しください。",nocode:"先にメールでコードを受け取ってください。",noemail:"登録されたメールアドレスがありません。",nokey:"メール送信の準備がまだできていません。",send:"メールを送信できませんでした。しばらくしてからお試しください。"}},
pt:{title:"Verificação em duas etapas",m_email:"Esta conta tem a verificação em duas etapas ativada. Confirme sua identidade com o código recebido por e-mail ou com um código de backup.",m_back:"Esta conta tem a verificação em duas etapas ativada. Confirme sua identidade com um código de backup. Para usar códigos por e-mail, entre na conta e cadastre seu e-mail em Verificação em duas etapas nas configurações da conta.",ph_email:"Código de 6 dígitos do e-mail ou código de backup",ph_back:"Código de backup (xxxxx-xxxxx)",ok:"Confirmar",ask:"Receber código por e-mail",out:"Cancelar e sair",sent:"Enviamos um código. Confira sua caixa de entrada.",wrong:"O código está errado.",fallback:"Não é possível verificar agora. Tente de novo mais tarde.",err:{wait:"Aguarde um pouco e tente de novo.",limit:"Muitas solicitações. Tente de novo daqui a 1 hora.",expired:"O código expirou. Peça um novo.",locked:"Muitas tentativas erradas. Tente de novo mais tarde.",nocode:"Peça um código por e-mail primeiro.",noemail:"Nenhum e-mail está cadastrado.",nokey:"O envio de e-mails ainda não está pronto.",send:"Não foi possível enviar o e-mail. Tente de novo mais tarde."}},
ru:{title:"Двухэтапная проверка",m_email:"Для этого аккаунта включена двухэтапная проверка. Подтвердите личность кодом из письма или резервным кодом.",m_back:"Для этого аккаунта включена двухэтапная проверка. Подтвердите личность резервным кодом. Чтобы получать коды на почту, войдите и укажите почту в разделе двухэтапной проверки в настройках аккаунта.",ph_email:"6-значный код из письма или резервный код",ph_back:"Резервный код (xxxxx-xxxxx)",ok:"Подтвердить",ask:"Отправить код на почту",out:"Отмена и выход",sent:"Код отправлен. Проверьте почту.",wrong:"Код неверный.",fallback:"Сейчас не удаётся проверить. Попробуйте позже.",err:{wait:"Подождите немного и попробуйте снова.",limit:"Слишком много запросов. Попробуйте через 1 час.",expired:"Срок действия кода истёк. Запросите новый.",locked:"Слишком много неверных попыток. Попробуйте позже.",nocode:"Сначала запросите код на почту.",noemail:"Почта не указана.",nokey:"Отправка писем пока не настроена.",send:"Не удалось отправить письмо. Попробуйте позже."}},
tr:{title:"İki adımlı doğrulama",m_email:"Bu hesapta iki adımlı doğrulama açık. E-postanıza gelen kodla ya da bir yedek kodla kimliğinizi doğrulayın.",m_back:"Bu hesapta iki adımlı doğrulama açık. Bir yedek kodla kimliğinizi doğrulayın. E-posta kodlarını kullanmak için giriş yapın ve hesap ayarlarındaki iki adımlı doğrulama bölümünden e-postanızı kaydedin.",ph_email:"E-postadaki 6 haneli kod veya yedek kod",ph_back:"Yedek kod (xxxxx-xxxxx)",ok:"Onayla",ask:"E-postayla kod gönder",out:"İptal et ve çıkış yap",sent:"Kod gönderildi. Gelen kutunuzu kontrol edin.",wrong:"Kod yanlış.",fallback:"Şu anda kontrol edilemiyor. Lütfen daha sonra tekrar deneyin.",err:{wait:"Lütfen biraz bekleyip tekrar deneyin.",limit:"Çok fazla istek var. 1 saat sonra tekrar deneyin.",expired:"Kodun süresi doldu. Yeni bir kod isteyin.",locked:"Çok fazla yanlış deneme yapıldı. Lütfen daha sonra tekrar deneyin.",nocode:"Önce e-postayla bir kod isteyin.",noemail:"Kayıtlı bir e-posta yok.",nokey:"E-posta gönderme henüz hazır değil.",send:"E-posta gönderilemedi. Lütfen daha sonra tekrar deneyin."}},
it:{title:"Verifica in due passaggi",m_email:"Per questo account la verifica in due passaggi è attiva. Conferma la tua identità con il codice ricevuto via e-mail o con un codice di backup.",m_back:"Per questo account la verifica in due passaggi è attiva. Conferma la tua identità con un codice di backup. Per usare i codici via e-mail, accedi e registra la tua e-mail nella verifica in due passaggi delle impostazioni account.",ph_email:"Codice di 6 cifre via e-mail o codice di backup",ph_back:"Codice di backup (xxxxx-xxxxx)",ok:"Conferma",ask:"Invia un codice via e-mail",out:"Annulla ed esci",sent:"Ti abbiamo inviato un codice. Controlla la posta.",wrong:"Il codice non è corretto.",fallback:"Impossibile verificare adesso. Riprova più tardi.",err:{wait:"Attendi un momento e riprova.",limit:"Troppe richieste. Riprova tra 1 ora.",expired:"Il codice è scaduto. Richiedine uno nuovo.",locked:"Troppi tentativi errati. Riprova più tardi.",nocode:"Richiedi prima un codice via e-mail.",noemail:"Nessuna e-mail registrata.",nokey:"L'invio delle e-mail non è ancora pronto.",send:"Impossibile inviare l'e-mail. Riprova più tardi."}},
pl:{title:"Weryfikacja dwuetapowa",m_email:"W tym koncie włączona jest weryfikacja dwuetapowa. Potwierdź tożsamość kodem z e-maila albo kodem zapasowym.",m_back:"W tym koncie włączona jest weryfikacja dwuetapowa. Potwierdź tożsamość kodem zapasowym. Żeby używać kodów e-mailem, zaloguj się i zapisz e-mail w weryfikacji dwuetapowej w ustawieniach konta.",ph_email:"6-cyfrowy kod z e-maila lub kod zapasowy",ph_back:"Kod zapasowy (xxxxx-xxxxx)",ok:"Potwierdź",ask:"Wyślij kod e-mailem",out:"Anuluj i wyloguj",sent:"Wysłaliśmy kod. Sprawdź skrzynkę.",wrong:"Kod jest nieprawidłowy.",fallback:"Teraz nie można sprawdzić. Spróbuj później.",err:{wait:"Poczekaj chwilę i spróbuj ponownie.",limit:"Za dużo żądań. Spróbuj ponownie za godzinę.",expired:"Kod wygasł. Poproś o nowy.",locked:"Za dużo błędnych prób. Spróbuj później.",nocode:"Najpierw poproś o kod e-mailem.",noemail:"Brak zarejestrowanego e-maila.",nokey:"Wysyłanie e-maili nie jest jeszcze gotowe.",send:"Nie udało się wysłać e-maila. Spróbuj później."}},
ar:{title:"التحقق بخطوتين",m_email:"التحقق بخطوتين مفعّل لهذا الحساب. أكّد هويتك بالرمز المرسل إلى بريدك الإلكتروني أو برمز احتياطي.",m_back:"التحقق بخطوتين مفعّل لهذا الحساب. أكّد هويتك برمز احتياطي. لاستخدام رموز البريد الإلكتروني، سجّل الدخول ثم أضف بريدك في التحقق بخطوتين ضمن إعدادات الحساب.",ph_email:"رمز من 6 أرقام عبر البريد أو رمز احتياطي",ph_back:"رمز احتياطي (xxxxx-xxxxx)",ok:"تأكيد",ask:"أرسل لي رمزًا بالبريد",out:"إلغاء وتسجيل الخروج",sent:"أرسلنا رمزًا. تحقق من صندوق بريدك.",wrong:"الرمز غير صحيح.",fallback:"لا يمكن التحقق الآن. حاول لاحقًا.",err:{wait:"انتظر قليلًا ثم حاول مرة أخرى.",limit:"طلبات كثيرة جدًا. حاول مرة أخرى بعد ساعة.",expired:"انتهت صلاحية الرمز. اطلب رمزًا جديدًا.",locked:"عدد المحاولات الخاطئة كبير. حاول لاحقًا.",nocode:"اطلب رمزًا بالبريد أولًا.",noemail:"لا يوجد بريد إلكتروني مسجّل.",nokey:"إرسال البريد غير جاهز بعد.",send:"تعذّر إرسال البريد. حاول لاحقًا."}},
nw:{title:"Twostep Crimecheck",m_email:"This Unperson has Twostep Crimecheck on. Prove you are you with the Doubleplus code sent to your mail, or with a Backup Key.",m_back:"This Unperson has Twostep Crimecheck on. Prove you are you with a Backup Key. To use mail codes, log in, then register your mail under Twostep Crimecheck in Account Settings.",ph_email:"6-digit mail code or Backup Key",ph_back:"Backup Key (xxxxx-xxxxx)",ok:"Confirm",ask:"Mail me a code",out:"Unclose and logout",sent:"Code sent. Check your Inbox.",wrong:"That code is ungood.",fallback:"Cannot check now. Try later.",err:{wait:"Wait a little and try again.",limit:"Too many requests. Try again in one hour.",expired:"Code is unlive. Ask for a new one.",locked:"Too many wrong tries. Try later.",nocode:"Ask for a mail code first.",noemail:"No mail is on file.",nokey:"Mail sending is not yet ready.",send:"Mail could not be sent. Try later."}},
gk:{title:"이중 열쇠 검문",m_email:"이 계정 은 이중 열쇠 검문 이 켜짐 이에요. 메일 로 받은 코드 또는 뒷주머니 코드 로 본인 증명 을 해 주세요.",m_back:"이 계정 은 이중 열쇠 검문 이 켜짐 이에요. 뒷주머니 코드 로 본인 증명 을 해 주세요. 메일 코드 쓰려면 들어간 뒤 계정 설정 의 이중 열쇠 검문 에서 메일 을 등록 해 주세요.",ph_email:"메일 코드 여섯 숫자 또는 뒷주머니 코드",ph_back:"뒷주머니 코드 (xxxxx-xxxxx)",ok:"맞음",ask:"메일 로 코드 받기",out:"그만두고 나가기",sent:"코드 를 보냈어요. 메일함 을 봐 주세요.",wrong:"코드 가 달라요.",fallback:"지금 은 확인 할 수 없어요. 잠시 뒤 에 다시 해 주세요.",err:{wait:"조금 뒤 에 다시 보내 주세요.",limit:"요청 이 너무 많아요. 한 시간 뒤 에 다시 해 주세요.",expired:"코드 가 만료 됐어요. 새 코드 를 받아 주세요.",locked:"틀린 횟수 가 넘었어요. 잠시 뒤 에 다시 해 주세요.",nocode:"먼저 메일 로 코드 를 받아 주세요.",noemail:"등록 된 메일 이 없어요.",nokey:"메일 보내기 가 아직 준비 안 됐어요.",send:"메일 을 못 보냈어요. 잠시 뒤 에 다시 해 주세요."}}};
function MF(){ return MFAT[lang()]||MFAT.en; }
var mfaBusy=null;
function mfaKey(id){ return 'ff.mfa.ok.'+id; }
function mfaFresh(id){ try{ var t=+localStorage.getItem(mfaKey(id)); return !!t&&Date.now()-t<30*864e5; }catch(e){ return false; } }
async function mfaGate(u){
  if(/^chat\./.test(location.hostname)&&/^\/auth(\/|$)/.test(location.pathname)) return true;
  var st=null; try{ var r=await Promise.race([sb.rpc('ff_mfa_status'),new Promise(function(x){ setTimeout(function(){ x(null); },6000); })]); st=r&&!r.error?r.data:null; }catch(e){}
  if(!st||!st.enabled) return true;
  /* 서버에 확인 함수가 없거나 오류면 막지 않고 들어가요 (로그인 불가 방지) */
  try{ var pr=await Promise.race([sb.rpc('ff_hub_mfa_check',{proof:''}),new Promise(function(x){ setTimeout(function(){ x(null); },6000); })]);
    if(!pr||pr.error) return true; } catch(e){ return true; }
  return new Promise(function(done){
    var el=document.createElement('div'); el.id='ffMfaGate'; el.setAttribute('data-notr','');
    el.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:18px;font-family:inherit';
    var box=document.createElement('div'); box.style.cssText='max-width:380px;width:100%;background:#171717;color:#ece6d8;border:1px solid #d9b45f;border-radius:14px;padding:22px;display:flex;flex-direction:column;gap:10px;line-height:1.6;font-size:15px';
    function mk(t,x,css){ var e=document.createElement(t); if(x!=null) e.textContent=x; if(css) e.style.cssText=css; return e; }
    var BTN='height:44px;border-radius:10px;border:0;background:#d9b45f;color:#1c1405;font:700 15px/1 inherit;cursor:pointer', GHO='height:42px;border-radius:10px;border:1px solid #444;background:transparent;color:#ece6d8;font:600 14px/1 inherit;cursor:pointer';
    var inp=mk('input',null,'height:46px;border-radius:10px;border:1px solid #444;background:#0f0f0f;color:#ece6d8;font:600 18px/1 ui-monospace,monospace;text-align:center;padding:0 10px;width:100%;box-sizing:border-box'); inp.placeholder=st.email_ok?MF().ph_email:MF().ph_back; inp.autocomplete='off';
    var go=mk('button',MF().ok,BTN), ask=mk('button',MF().ask,GHO), out=mk('button',MF().out,GHO), msg=mk('div','','min-height:20px;font-size:13px;color:#ff8a8a');
    ask.style.display=st.email_ok?'':'none'; ask.type=go.type=out.type='button';
    box.appendChild(mk('div',MF().title,'font-size:19px;font-weight:800;color:#d9b45f')); box.appendChild(mk('div',st.email_ok?MF().m_email:MF().m_back,'color:#b9b3a4;font-size:14px'));
    [inp,go,ask,msg,out].forEach(function(x){ box.appendChild(x); }); el.appendChild(box); document.body.appendChild(el);
    var fin=false; function end(ok){ if(fin) return; fin=true; try{ guard.disconnect(); }catch(e){} el.remove(); done(ok); }
    var guard=new MutationObserver(function(){ if(!fin&&!document.getElementById('ffMfaGate')) document.body.appendChild(el); }); guard.observe(document.body,{childList:true});
    var ERR=MF().err;
    function why(e){ var x=String((e&&(e.message||e.error))||e||''); for(var k in ERR) if(x.indexOf(k)>=0) return ERR[k]; return MF().fallback; }
    ask.onclick=async function(){ ask.disabled=true; msg.style.color='#ff8a8a'; msg.textContent='';
      try{ var s=(await sb.auth.getSession()).data.session; var f=await fetch(sb.supabaseUrl+'/functions/v1/ff-mail',{method:'POST',headers:{Authorization:'Bearer '+s.access_token,apikey:sb.supabaseKey,'content-type':'application/json'},body:JSON.stringify({purpose:'change'})});
        var j=await f.json().catch(function(){ return {}; }); if(!f.ok||!j.ok) throw {message:j.error||'send'}; msg.style.color='#7be0a0'; msg.textContent=MF().sent; setTimeout(function(){ ask.disabled=false; },30000); }
      catch(e){ msg.textContent=why(e); ask.disabled=false; } };
    go.onclick=async function(){ var v=inp.value.trim(); if(!v) return; go.disabled=true; msg.style.color='#ff8a8a'; msg.textContent='';
      var r=await sb.rpc('ff_hub_mfa_check',{proof:v});
      if(r.error){ if(/could not find|does not exist|PGRST202/i.test(String(r.error.message||'')+String(r.error.code||''))){ end(true); return; } msg.textContent=why(r.error); go.disabled=false; return; }
      if(r.data!==true){ msg.textContent=MF().wrong; go.disabled=false; inp.select(); return; }
      try{ localStorage.setItem(mfaKey(u.id),String(Date.now())); }catch(e){} end(true); };
    inp.onkeydown=function(e){ if(e.key==='Enter') go.click(); };
    out.onclick=async function(){ end(false); try{ await sb.auth.signOut({scope:'local'}); }catch(e){} };
    document.addEventListener('keydown',function k(e){ if(fin){ document.removeEventListener('keydown',k,true); return; } if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); } },true);
    inp.focus();
  });
}
async function setUser(u){
  if(u&&sb&&!mfaFresh(u.id)){ if(!mfaBusy) mfaBusy=mfaGate(u); var okm=await mfaBusy; mfaBusy=null; if(!okm){ u=null; } }
  user=u||null; prof=null;
  if(user){ try{ var r=await sb.from('profiles').select('username,display_name').eq('id',user.id).single(); prof=(r&&r.data)||null; }catch(e){} }
  paint(); subs.forEach(function(f){ try{ f(user, prof); }catch(e){} });
  if(user){ try{ var lk='ffLogged:'+user.id; if(!sessionStorage.getItem(lk)){ sessionStorage.setItem(lk,'1'); Promise.resolve(sb.rpc('ff_log_login')).catch(function(){}); } }catch(e){} }   /* 로그인 기록 (supabase-security-stats-2026-11-20.sql) */
  nickEmit();
  if(onLP){ if((user||lpSso)&&!lpBusy) setTimeout(lpGo,0); return; }   // 로그인 페이지: 이미 로그인돼 있거나 GitHub/Google에서 돌아왔으면 바로 원래 사이트로
  if(user&&!prof&&!isIdAcct(user)) setTimeout(openSetup,0);
  setTimeout(noticeAck,300); setTimeout(evCheck,1500);
  try{ if(user&&prof&&localStorage.getItem('ff.welcomePending')==='1'){ localStorage.removeItem('ff.welcomePending'); setTimeout(welcome,500); } }catch(e){}   // log-in 페이지에서 새로 가입하고 돌아왔을 때
}
/* 확인 창: 지정한 사용자가 접속하면 체크해야 닫히는 창을 띄우고, 닫으면 ff_notice_ack 에 기록해요 */
var NOTICE={id:'cc4-credit-1',names:[],text:'이 체크박스를 클릭하면 이제부터 본인은 이 사이트 개발에 참여하지 않았다는 데에 동의하고, 이 사이트를 본인, 혹은 본인을 포함한 단체로 소개하는 것이 CC 4.0에 위배된다는 것을 인정합니다',btn:'확인합니다',thanks:'잘했습니다!',reward:'+100 hC'};
var noticeOpen=false;
async function noticeAck(){
  if(noticeOpen||!user||!prof||!sb) return;
  var hit=[prof.display_name,prof.username].some(function(n){ return n&&NOTICE.names.indexOf(String(n).trim())>=0; });
  if(!hit) return;
  var key='ff.ack.'+NOTICE.id+'.'+user.id;
  try{ if(localStorage.getItem(key)==='1') return; }catch(e){}
  try{ var r=await sb.from('ff_notice_ack').select('id').eq('user_id',user.id).eq('notice',NOTICE.id).limit(1); if(r&&r.data&&r.data[0]){ try{ localStorage.setItem(key,'1'); }catch(e){} return; } }catch(e){}
  noticeOpen=true;
  var uid=user.id, nm=String(prof.display_name||prof.username), done=false;
  var el=document.createElement('div'); el.id='ffNoticeAck'; el.setAttribute('data-notr','');
  el.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:18px;font-family:inherit';
  el.innerHTML='<div style="max-width:460px;width:100%;background:#171717;color:#ece6d8;border:1px solid #d9b45f;border-radius:14px;padding:22px 22px 18px;line-height:1.7;font-size:15px"><label style="display:flex;gap:12px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="ffNoticeCb" style="width:22px;height:22px;margin-top:4px;flex:none;accent-color:#d9b45f"><span>'+esc(NOTICE.text)+'</span></label><div style="text-align:right;margin-top:16px"><button type="button" id="ffNoticeGo" disabled style="font:inherit;font-weight:700;padding:9px 22px;border-radius:99px;border:1px solid #d9b45f;background:#d9b45f;color:#111;cursor:pointer;opacity:.45">'+esc(NOTICE.btn)+'</button></div></div>';
  document.body.appendChild(el);
  var cb=el.querySelector('#ffNoticeCb'), go=el.querySelector('#ffNoticeGo');
  cb.addEventListener('change',function(){ go.disabled=!cb.checked; go.style.opacity=cb.checked?'1':'.45'; });
  var guard=new MutationObserver(function(){ if(!done&&!document.getElementById('ffNoticeAck')) document.body.appendChild(el); });
  guard.observe(document.body,{childList:true});
  document.addEventListener('keydown',function k(e){ if(done){ document.removeEventListener('keydown',k,true); return; } if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); } },true);
  go.addEventListener('click',async function(){
    if(!cb.checked) return; go.disabled=true;
    var ok=false;
    try{ var r=await sb.from('ff_notice_ack').insert({user_id:uid,name:nm,notice:NOTICE.id,text:NOTICE.text}); ok=!(r&&r.error); }catch(e){}
    if(ok){ try{ localStorage.setItem('ff.ack.'+NOTICE.id+'.'+uid,'1'); }catch(e){} }
    done=true; guard.disconnect();
    el.innerHTML='<div style="text-align:center;color:#ece6d8"><div style="font-size:44px;font-weight:900;color:#d9b45f">'+esc(NOTICE.reward)+'</div><div style="font-size:24px;font-weight:800;margin-top:8px">'+esc(NOTICE.thanks)+'</div></div>';
    setTimeout(function(){ el.remove(); noticeOpen=false; },2600);
  });
}
/* One nickname everywhere: when profiles.display_name changes (here, in another window or on another site) every game that called FFAuth.onNick(fn) hears it at once. */
var nickSubs=[], lastNick=null, nickAt=0;
function nickEmit(){
  var n=nick(); if(n===lastNick) return; lastNick=n;
  try{ localStorage.setItem('ff.nick', JSON.stringify({id:user&&user.id, n:n, t:Date.now()})); }catch(e){}
  nickSubs.forEach(function(f){ try{ f(n, user, prof); }catch(e){} });
  try{ window.dispatchEvent(new CustomEvent('ff-nick',{detail:{name:n,id:user&&user.id}})); }catch(e){}
}
async function nickRefresh(force){
  if(!sb||!user) return; var now=Date.now(); if(!force&&now-nickAt<4000) return; nickAt=now;
  try{ var r=await sb.from('profiles').select('username,display_name').eq('id',user.id).single(); if(r&&r.data&&user){ prof=r.data; paint(); nickEmit(); } }catch(e){}
}
window.addEventListener('focus', function(){ nickRefresh(); });
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible') nickRefresh(); });
window.addEventListener('storage', function(e){ if(e.key==='ff.nick') nickRefresh(true); });
function nick(){ return (prof&&(prof.display_name||prof.username)) || (user&&String(user.email||'').split('@')[0]) || ''; }

/* ---- the same login rules as the games (id -> internal e-mail, typo-tolerant password) ---- */
/* ID accounts are stored as <id>@<domain>. The domain is moving arenaclash.local -> frenchfries777.com (DB converted): sign-in still accepts both;
   ID_DOM is the one domain new/renamed accounts use. */
var ID_DOM='frenchfries777.com', ID_DOM_OLD=['arenaclash.local','frenchfries777.com','dumbduck.local'];   /* dumbduck.local = DumbDuck 계정 (같은 Supabase 계정이라 같은 아이디·비밀번호로 로그인돼요) */
function idLocal(u){ return String(u).toLowerCase().replace(/[^a-z0-9_]/g,''); }
function emailFor(u){ return idLocal(u)+'@'+ID_DOM; }
function emailsFor(u){ var l=idLocal(u), out=[emailFor(u)]; ID_DOM_OLD.forEach(function(d){ var e=l+'@'+d; if(out.indexOf(e)<0) out.push(e); }); return out; }
function pwVariants(p){
  p=String(p==null?'':p); var out=[p]; function add(x){ if(x&&out.indexOf(x)<0) out.push(x); }
  var clean=p.replace(/[\u200B-\u200D\uFEFF\u00A0]/g,''), trimmed=clean.trim(), nfkc=trimmed.normalize('NFKC');
  add(clean); add(trimmed); add(nfkc);
  function swap(x){ return x.replace(/[\u20A9\u005C]/g,function(c){ return c==='\u20A9'?'\u005C':'\u20A9'; }); }
  if(/[\u20A9\u005C]/.test(p)){ add(swap(p)); add(swap(trimmed)); add(swap(nfkc)); }
  return out.slice(0,6);
}
function errText(e){ var m=String((e&&e.message)||''), c=String((e&&(e.code||e.error_code))||''), s=(e&&e.status)||0;
  if(c==='invalid_credentials'||/invalid login credentials/i.test(m)) return T.cred;
  if(s===429||/rate limit|too many/i.test(m)) return T.rate;
  if(!s||/fetch|network|timeout|failed to|load failed/i.test(m)) return T.net;
  return T.fail; }
/* 입력칸에서 글자를 드래그하다가 창 밖에서 마우스를 떼면 바깥을 누른 것으로 처리돼 창이 닫히던 문제: 입력칸에서 시작한 클릭은 바깥 클릭으로 보지 않아요 */
if(!window.__ffDragGuard){ window.__ffDragGuard=1; var dgDown=null;
  document.addEventListener('mousedown',function(e){ dgDown=e.target; },true);
  document.addEventListener('click',function(e){ var d=dgDown; dgDown=null; if(d&&d!==e.target&&d.tagName&&/^(INPUT|TEXTAREA|SELECT)$/.test(d.tagName)&&e.target.contains&&e.target.contains(d)) e.stopImmediatePropagation(); },true); }
/* 5분 안에 5번 틀리면 5분 동안 로그인을 막아요 (이 기기 기준) */
var LK_KEY='ffLoginLock', LK_WIN=300000, LK_MAX=5;
var LK_MSG={ko:'로그인을 너무 많이 틀렸어요. {0} 뒤에 다시 해 주세요.',en:'Too many failed sign-ins. Try again in {0}.'};
function lkGet(){ try{ var o=JSON.parse(localStorage.getItem(LK_KEY)||'null'); if(o&&Array.isArray(o.f)) return o; }catch(e){} return {f:[],u:0}; }
function lkSet(o){ try{ localStorage.setItem(LK_KEY,JSON.stringify(o)); }catch(e){} }
function lkLeft(){ var o=lkGet(), n=Date.now(); return o.u>n?o.u-n:0; }
function lkFail(){ var o=lkGet(), n=Date.now(); o.f=o.f.filter(function(t){ return n-t<LK_WIN; }); o.f.push(n); if(o.f.length>=LK_MAX){ o.u=n+LK_WIN; o.f=[]; } lkSet(o); }
function lkMsg(ms){ var m=Math.max(1,Math.ceil(ms/1000)), t=m>=60?Math.ceil(m/60)+(lang()==='ko'?'분':' min'):m+(lang()==='ko'?'초':' s'); return (LK_MSG[lang()]||LK_MSG.en).replace('{0}',t); }
async function signIn(id, pw){
  var left=lkLeft(); if(left>0) return {error:lkMsg(left)};
  var emails=emailsFor(String(id||'').trim()), err=null, vs=pwVariants(pw);
  for(var j=0;j<emails.length;j++){
    for(var i=0;i<vs.length;i++){ var r; try{ r=await sb.auth.signInWithPassword({email:emails[j], password:vs[i]}); }catch(e){ r={error:{message:String(e&&e.message||e)}}; }
      if(!r.error){ lkSet({f:[],u:0}); pwSave(id,vs[i]); await setUser(r.data.user); return {ok:true}; }
      err=r.error; if(errText(err)!==T.cred) return {error:errText(err)}; } }
  lkFail(); left=lkLeft(); if(left>0) return {error:lkMsg(left)};
  return {error:errText(err)};
}
var CURL={ko:{t:'현재 비밀번호',ph:'아이디·비밀번호를 바꿀 때 먼저 적어 주세요',need:'현재 비밀번호를 먼저 적어 주세요.',bad:'현재 비밀번호가 틀렸어요.'},
  en:{t:'Current password',ph:'Enter it first to change your username or password',need:'Enter your current password first.',bad:'Current password is wrong.'}};
function CUR(){ return CURL[lang()]||CURL.en; }
/* 아이디·비밀번호를 바꾸기 전에 지금 비밀번호를 한 번 더 확인해요 (로그인만 뚫려도 못 바꾸게). 문제 없으면 빈 글, 있으면 안내 글 */
async function reauth(){ if(!isIdAcct(user)) return '';
  var i=document.getElementById('aCur'), c=i?i.value:''; if(!c) return CUR().need;
  var left=lkLeft(); if(left>0) return lkMsg(left);
  try{ var r=await sb.auth.signInWithPassword({email:user.email,password:c}); if(r.error){ lkFail(); return CUR().bad; } }catch(e){ return CUR().bad; }
  lkSet({f:[],u:0}); return ''; }
var PWM={ko:'비밀번호는 10자 이상이고 영문과 숫자를 모두 넣어 주세요. 아이디나 흔한 비밀번호는 안 돼요.',en:'Use at least 10 characters with both letters and numbers. Not your username or a common password.'};
var PW_COMMON=/^(password|passw0rd|qwerty|asdf|abcd|abc123|1234|0000|1111|iloveyou|frenchfries|stickseum|admin|welcome|letmein)/i;
function pwWeak(p,id){ p=String(p||''); if(p.length<10||p.length>72) return true; if(!/[A-Za-z]/.test(p)||!/[0-9]/.test(p)) return true;
  if(id&&p.toLowerCase().indexOf(String(id).toLowerCase())>=0&&String(id).length>=3) return true; if(/^(.)\1+$/.test(p)||PW_COMMON.test(p)) return true; if(/(0123456789|1234567890|9876543210|abcdefg)/i.test(p)) return true; return false; }
function pwWeakMsg(){ return PWM[lang()]||PWM.en; }
async function signUp(id, pw, nick){
  id=String(id||'').trim();
  if(!/^[a-zA-Z0-9_]{3,16}$/.test(id)) return {error:T.badId};
  if(pwWeak(pw,id)) return {error:pwWeakMsg()};
  var r=await sb.auth.signUp({email:emailFor(id), password:pw});
  if(r.error) return {error:/already|registered/i.test(r.error.message)?T.taken:errText(r.error)};
  if(!r.data||!r.data.user||!r.data.session) return {error:'가입이 안 됐어요. 잠시 후 다시 해 주세요.'};
  var p=await sb.from('profiles').insert({id:r.data.user.id, username:id, display_name:(String(nick||'').trim()||id).slice(0,15)});
  if(p.error) return {error:/duplicate|unique|23505/i.test(JSON.stringify(p.error))?T.taken:errText(p.error)};
  pwSave(id,pw); await setUser(r.data.user); return {ok:true};
}
/* ---- GitHub / Google login (Supabase OAuth). Providers must be turned on in the Supabase dashboard; a social account
   gets its own login ID + nickname the first time (profiles row), and an old ID account can link them in My account ---- */
var OAL={
 ko:{or:'또는',gh:'GitHub로 계속하기',gg:'Google로 계속하기',off:'아직 이 로그인 방법이 켜져 있지 않아요.',
     setT:'닉네임 정하기',setP:'처음 오셨네요. 다른 사람에게 보이는 이름을 정해 주세요. 나중에 내 계정에서 바꿀 수 있어요.',nick:'닉네임 (최대 15자)',go:'시작하기',later:'취소하고 로그아웃',
     linkT:'연결된 로그인',linkP:'연결해 두면 아이디·비밀번호 대신 이 버튼으로도 같은 계정에 로그인해요.',link:'연결',linked:'✓ 연결됨',pwSoc:'이 계정은 GitHub, Google, 디스코드 버튼으로 로그인해요.',linkErr:'연결하지 못했어요. 이미 다른 계정에 연결된 것일 수 있어요.'},
 en:{or:'or',gh:'Continue with GitHub',gg:'Continue with Google',off:'This login method is not turned on yet.',
     setT:'Pick a nickname',setP:'Welcome! Pick the name other people will see. You can change it later in My account.',nick:'Nickname (up to 15)',go:'Start',later:'Cancel and log out',
     linkT:'Linked logins',linkP:'Once linked, this button logs you into the same account instead of your username and password.',link:'Link',linked:'✓ Linked',pwSoc:'This account logs in with the GitHub or Google button.',linkErr:'Could not link. It may already belong to another account.'},
 es:{or:'o',gh:'Continuar con GitHub',gg:'Continuar con Google',off:'Este método de inicio aún no está activado.',
     setT:'Pick a nickname',setP:'Welcome! Pick the name other people will see. You can change it later in My account.',nick:'Apodo (máx. 15)',go:'Empezar',later:'Cancelar y cerrar sesión',
     linkT:'Inicios vinculados',linkP:'Al vincularlo, este botón entra en la misma cuenta sin usuario ni contraseña.',link:'Vincular',linked:'✓ Vinculado',pwSoc:'Esta cuenta entra con el botón de GitHub o Google.',linkErr:'No se pudo vincular. Puede que ya pertenezca a otra cuenta.'},
 fr:{or:'ou',gh:'Continuer avec GitHub',gg:'Continuer avec Google',off:'Ce mode de connexion n’est pas encore activé.',
     setT:'Pick a nickname',setP:'Welcome! Pick the name other people will see. You can change it later in My account.',nick:'Pseudo (15 max)',go:'Commencer',later:'Annuler et se déconnecter',
     linkT:'Connexions liées',linkP:'Une fois lié, ce bouton ouvre le même compte sans identifiant ni mot de passe.',link:'Lier',linked:'✓ Lié',pwSoc:'Ce compte se connecte avec le bouton GitHub ou Google.',linkErr:'Liaison impossible. Il appartient peut-être déjà à un autre compte.'},
 de:{or:'oder',gh:'Weiter mit GitHub',gg:'Weiter mit Google',off:'Diese Anmeldeart ist noch nicht eingeschaltet.',
     setT:'Pick a nickname',setP:'Welcome! Pick the name other people will see. You can change it later in My account.',nick:'Spitzname (max. 15)',go:'Los geht’s',later:'Abbrechen und abmelden',
     linkT:'Verknüpfte Anmeldungen',linkP:'Verknüpft meldet dich dieser Knopf ohne Benutzername und Passwort im selben Konto an.',link:'Verknüpfen',linked:'✓ Verknüpft',pwSoc:'Dieses Konto meldet sich mit dem GitHub- oder Google-Knopf an.',linkErr:'Verknüpfen fehlgeschlagen. Es gehört vielleicht schon zu einem anderen Konto.'},
 ja:{or:'または',gh:'GitHubで続ける',gg:'Googleで続ける',off:'このログイン方法はまだ有効になっていません。',
     setT:'Pick a nickname',setP:'Welcome! Pick the name other people will see. You can change it later in My account.',nick:'ニックネーム(15文字まで)',go:'はじめる',later:'やめてログアウト',
     linkT:'連携したログイン',linkP:'連携すると、IDとパスワードの代わりにこのボタンで同じアカウントにログインできます。',link:'連携',linked:'✓ 連携済み',pwSoc:'このアカウントはGitHubかGoogleのボタンでログインします。',linkErr:'連携できませんでした。別のアカウントに連携済みかもしれません。'},
 zh:{"or":"或","gh":"使用 GitHub 继续","gg":"使用 Google 继续","off":"此登录方式尚未开启。","setT":"设置用户名","setP":"欢迎！请设置在游戏和好友搜索中使用的用户名。昵称最初与用户名相同（可在“我的账号”中修改）。","nick":"昵称（最多15个字）","go":"开始","later":"取消并退出登录","linkT":"已关联的登录方式","linkP":"关联后，可以用这个按钮代替用户名和密码登录同一个账号。","link":"关联","linked":"✓ 已关联","pwSoc":"此账号使用 GitHub 或 Google 按钮登录。","linkErr":"无法关联，可能已关联到其他账号。"},
 pt:{"or":"ou","gh":"Continuar com GitHub","gg":"Continuar com Google","off":"Este método de login ainda não está ativado.","setT":"Escolha um usuário","setP":"Bem-vindo! Escolha o usuário que vai usar nos jogos e para amigos. Seu apelido começa igual ao usuário (mude em Minha conta).","nick":"Apelido (até 15)","go":"Começar","later":"Cancelar e sair","linkT":"Logins vinculados","linkP":"Depois de vinculado, este botão entra na mesma conta no lugar do usuário e senha.","link":"Vincular","linked":"✓ Vinculado","pwSoc":"Esta conta entra pelo botão do GitHub ou do Google.","linkErr":"Não foi possível vincular. Talvez já pertença a outra conta."},
 ru:{"or":"или","gh":"Продолжить через GitHub","gg":"Продолжить через Google","off":"Этот способ входа ещё не включён.","setT":"Выберите логин","setP":"Добро пожаловать! Выберите логин для игр и поиска друзей. Ник сначала совпадает с логином (его можно сменить в «Мой аккаунт»).","nick":"Ник (до 15)","go":"Начать","later":"Отменить и выйти","linkT":"Привязанные входы","linkP":"После привязки эта кнопка входит в тот же аккаунт вместо логина и пароля.","link":"Привязать","linked":"✓ Привязано","pwSoc":"Этот аккаунт входит через кнопку GitHub или Google.","linkErr":"Не удалось привязать. Возможно, он уже привязан к другому аккаунту."},
 tr:{"or":"veya","gh":"GitHub ile devam et","gg":"Google ile devam et","off":"Bu giriş yöntemi henüz açık değil.","setT":"Kullanıcı adı seç","setP":"Hoş geldin! Oyunlarda ve arkadaşlar için kullanacağın kullanıcı adını seç. Takma adın başta kullanıcı adınla aynı olur (Hesabım'dan değiştirebilirsin).","nick":"Takma ad (en fazla 15)","go":"Başla","later":"İptal et ve çıkış yap","linkT":"Bağlı girişler","linkP":"Bağlandıktan sonra bu düğme, kullanıcı adı ve şifre yerine aynı hesaba giriş yapar.","link":"Bağla","linked":"✓ Bağlandı","pwSoc":"Bu hesap GitHub veya Google düğmesiyle giriş yapar.","linkErr":"Bağlanamadı. Başka bir hesaba ait olabilir."},
 it:{"or":"oppure","gh":"Continua con GitHub","gg":"Continua con Google","off":"Questo metodo di accesso non è ancora attivo.","setT":"Scegli un nome utente","setP":"Benvenuto! Scegli il nome utente da usare nei giochi e con gli amici. All'inizio il nickname è uguale al nome utente (puoi cambiarlo in Il mio account).","nick":"Nickname (max 15)","go":"Inizia","later":"Annulla ed esci","linkT":"Accessi collegati","linkP":"Una volta collegato, questo pulsante ti fa accedere allo stesso account invece di nome utente e password.","link":"Collega","linked":"✓ Collegato","pwSoc":"Questo account accede con il pulsante GitHub o Google.","linkErr":"Impossibile collegare. Potrebbe appartenere già a un altro account."},
 pl:{"or":"lub","gh":"Kontynuuj przez GitHub","gg":"Kontynuuj przez Google","off":"Ta metoda logowania nie jest jeszcze włączona.","setT":"Wybierz nazwę użytkownika","setP":"Witaj! Wybierz nazwę użytkownika do gier i dla znajomych. Pseudonim na początku jest taki sam (zmienisz go w Moim koncie).","nick":"Pseudonim (do 15)","go":"Start","later":"Anuluj i wyloguj","linkT":"Połączone logowania","linkP":"Po połączeniu ten przycisk loguje cię na to samo konto zamiast nazwy i hasła.","link":"Połącz","linked":"✓ Połączono","pwSoc":"To konto loguje się przyciskiem GitHub lub Google.","linkErr":"Nie udało się połączyć. Może już należeć do innego konta."},
 ar:{"or":"أو","gh":"المتابعة باستخدام GitHub","gg":"المتابعة باستخدام Google","off":"طريقة تسجيل الدخول هذه غير مفعّلة بعد.","setT":"اختر اسم مستخدم","setP":"مرحبًا! اختر اسم المستخدم الذي ستستعمله في الألعاب ومع الأصدقاء. يبدأ اسمك المستعار مثل اسم المستخدم (يمكنك تغييره في حسابي).","nick":"الاسم المستعار (حتى 15)","go":"ابدأ","later":"إلغاء وتسجيل الخروج","linkT":"تسجيلات الدخول المرتبطة","linkP":"بعد الربط، يُدخلك هذا الزر إلى الحساب نفسه بدلًا من اسم المستخدم وكلمة المرور.","link":"ربط","linked":"✓ مرتبط","pwSoc":"هذا الحساب يسجّل الدخول بزر GitHub أو Google.","linkErr":"تعذر الربط. قد يكون تابعًا لحساب آخر بالفعل."},
 nw:{"or":"or","gh":"Continue with GitHub","gg":"Continue with Google","off":"This login method is unturned on yet.","setT":"Choose comradename","setP":"Telescreen sees you! Choose comradename you will do in joyduties plus for comrades. Your comradename starts as your comradename (rectify it in My personfile).","nick":"Comradename (up to 15)","go":"Start","later":"Unthink plus unselfgive","linkT":"Tied logins","linkP":"Once tied, this touchthing logs you in same personfile instead of your comradename plus thinkkey.","link":"Tie","linked":"✓ Tied","pwSoc":"This personfile logs in with GitHub or Google touchthing.","linkErr":"Could untie. It may beforewise belong to another personfile."},
 gk:{"or":"또는","gh":"계속하다 와 함께 GitHub","gg":"계속하다 와 함께 Google","off":"이것 통나무 안 method 이다 아니다 돌했다 위에 아직.","setT":"곡괭이 하나의 사용자 이름","setP":"환영! 곡괭이 그 사용자 이름 당신 의지 사용하다 안에 그 사냥감들 그리고 위하여 친구들. 당신의 별명 시작한다 처럼 당신의 사용자 이름 (잔돈 그것 안에 나의 계좌).","nick":"별명 (위로 에게 15)","go":"시작하다!","later":"취소하다 그리고 통나무 밖으로","linkT":"연결된 통나무 안들","linkP":"한 번 연결된, 이것 단추 통나무들 당신 안으로 그 같은 계좌 대신에 의 당신의 사용자 이름 그리고 통과 단어.","link":"고리","linked":"✓ 연결된","pwSoc":"이것 계좌 통나무들 안에 와 함께 그 GitHub 또는 Google 단추.","linkErr":"할 수 있었다 아니다 고리. 그것 5월 이미 belong 에게 또 다른 계좌."}
};
function OA(){ return OAL[lang()]||OAL.en; }
var OAP=[['github','gh','<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.83-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.52.56.83 1.28.83 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>'],
 ['google','gg','<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill=\"#1976D2\" d=\"M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z\"/></svg>'],
 ['discord','dc','<svg viewBox="0 0 24 24" width="18" height="18" fill="#5865F2" aria-hidden="true"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.2.5a18.3 18.3 0 0 0-4.4 0L10.6 3a19.7 19.7 0 0 0-4.9 1.4C2.6 9 1.8 13.5 2.2 17.9a19.9 19.9 0 0 0 6 3l.5-.8a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.300.7-2 1l.5.8a19.9 19.9 0 0 0 6-3c.5-5.100-.8-9.500-3.600-13.500zM8.700 15.200c-1.200 0-2.100-1.100-2.100-2.400s.9-2.400 2.100-2.400 2.100 1.100 2.100 2.400-.9 2.400-2.100 2.400zm6.600 0c-1.200 0-2.100-1.100-2.100-2.400s.9-2.400 2.100-2.400 2.100 1.100 2.100 2.400-.9 2.400-2.100 2.400z"/></svg>']];
var DCL={ko:'디스코드로 계속하기',en:'Continue with Discord',es:'Continuar con Discord',fr:'Continuer avec Discord',de:'Weiter mit Discord',ja:'Discordで続ける',zh:'使用 Discord 继续',pt:'Continuar com Discord',ru:'Продолжить через Discord',tr:'Discord ile devam et',it:'Continua con Discord',pl:'Kontynuuj przez Discord',ar:'المتابعة باستخدام Discord'};
function backUrl(){ return location.origin+location.pathname+location.search; }   // no #hash: Supabase puts its tokens there
function isIdAcct(u){ return /@(arenaclash\.local|frenchfries777\.com)$/i.test(String((u&&u.email)||'')); }
function oaBtns(){ return OAP.map(function(x){ return '<button type="button" class="ffa-oa" data-p="'+x[0]+'">'+x[2]+'<span>'+esc(x[1]==='dc'?(DCL[lang()]||DCL.en):OA()[x[1]])+'</span></button>'; }).join(''); }
function oaErr(e){ return /not enabled|unsupported provider|provider is not/i.test(String((e&&e.message)||''))?OA().off:errText(e); }
async function oauth(p, m){
  if(!sb){ if(m) m.textContent=T.net; return; }
  if(m) m.textContent=T.busy;
  try{ var r=await sb.auth.signInWithOAuth({provider:p, options:{redirectTo:backUrl()}}); if(r&&r.error&&m) m.textContent=oaErr(r.error); }   // on success the page leaves for GitHub/Google
  catch(e){ if(m) m.textContent=oaErr(e); }
}
/* the first visit after a GitHub/Google login: no profiles row yet, so ask for a login ID (unique, like the ID accounts) and a nickname */
function suggestId(u){ var md=(u&&u.user_metadata)||{}, s=String(md.user_name||md.preferred_username||String(u.email||'').split('@')[0]||'').replace(/[^a-zA-Z0-9_]/g,'').slice(0,16); return s.length>=3?s:''; }
function openSetup(){
  if(!user||prof||isIdAcct(user)) return; css();
  var O=OA(), el=document.getElementById('ffaSetup'); if(el) el.remove();
  el=document.createElement('div'); el.id='ffaSetup'; el.setAttribute('data-notr','');
  el.innerHTML='<form class="b"><h3>'+esc(O.setT)+'</h3><p>'+esc(O.setP)+'</p>'+
    '<input name="u" autocomplete="off" maxlength="15" placeholder="'+esc(O.nick)+'">'+
    '<div class="m"></div>'+
    '<button type="submit" class="ffa-btn go">'+esc(O.go)+'</button><div class="sw"><a>'+esc(O.later)+'</a></div></form>';
  if(!document.getElementById('ffaSetupSky')){ var sk=document.createElement('style'); sk.id='ffaSetupSky'; sk.textContent=
   '#ffaSetup .b{border:1px solid var(--ffw-ln,#2e2b25);border-radius:26px;padding:28px 26px 24px;text-align:center;color:var(--ffw-tx,#ece6d8);background:var(--ffw-bg,#171717);box-shadow:0 30px 80px var(--ffw-sh,rgba(0,0,0,.5))}#ffaSetup .b:before{display:none}'+
   '#ffaSetup .b>*{position:relative;z-index:2}#ffaSetup .cl{display:none}'+
   '#ffaSetup h3{font-size:23px;color:var(--ffw-tx,#ece6d8)}#ffaSetup p{color:var(--ffw-dim,#a39c8c);font-size:14px}#ffaSetup input{background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);border:2px solid #d9b45f;border-radius:12px;padding:13px 14px}'+
   '#ffaSetup .ffa-btn{padding:14px;border-radius:14px;font-weight:800;font-size:16px;color:var(--ffw-gt,#1a1206);box-shadow:0 6px 16px rgba(0,0,0,.25)}#ffaSetup .sw a{color:var(--ffw-dim,#a39c8c)}#ffaSetup .m{color:var(--ffw-err,#ff9b7a);font-weight:700;text-align:left}';
   document.head.appendChild(sk); }
  document.body.appendChild(el); el.querySelector('form').insertAdjacentHTML('afterbegin','<div class="cl" style="left:-30px;top:40px;width:130px;height:38px"><i style="left:20px;top:-20px;width:48px;height:48px"></i><i style="left:60px;top:-30px;width:60px;height:60px"></i></div><div class="cl" style="right:-40px;top:300px;width:150px;height:42px"><i style="left:24px;top:-22px;width:52px;height:52px"></i><i style="left:70px;top:-34px;width:66px;height:66px"></i></div>');
  var f=el.querySelector('form'), m=el.querySelector('.m'); f.u.value=String((((user.user_metadata||{}).full_name||(user.user_metadata||{}).name||(user.user_metadata||{}).user_name)||'')).trim().slice(0,15);
  el.querySelector('.sw a').onclick=function(){ el.remove(); signOut(); };
  f.onsubmit=async function(e){ e.preventDefault(); var nk=f.u.value.trim().slice(0,15), go=el.querySelector('.go');
    if(!nk){ m.textContent=T.fail; return; }
    go.disabled=true; m.textContent=T.busy;
    try{ /* 로그인 아이디는 알아서 만들어요 (GitHub/Google 사람은 이 아이디로 로그인하지 않아요) */
      var base=suggestId(user)||'user', id=null;
      for(var k=0;k<6&&!id;k++){ var c=k?base.slice(0,11)+'_'+Math.random().toString(36).slice(2,6):base; if(c.length<3) c='user_'+Math.random().toString(36).slice(2,7);
        var d=await sb.from('profiles').select('id').ilike('username',likeEsc(c)).limit(1); if(!(d&&d.data&&d.data.length)) id=c; }
      if(!id){ m.textContent=T.fail; return; }
      var r=await sb.from('profiles').insert({id:user.id, username:id, display_name:nk});
      if(r.error){ m.textContent=T.fail; return; }
      el.remove(); await setUser(user); setTimeout(function(){ welcome(true); },400);
    }catch(x){ m.textContent=T.fail; } finally{ go.disabled=false; } };
}

/* ---- 가입 환영 창: 새 계정이 만들어진 직후 한 번만 (1 닉네임 → 2 프로필 사진 → 3 준비 끝) ---- */
var WL={
 ko:{s1:'닉네임을 정해요',s1p:'다른 사람에게 보이는 이름이에요.<br>나중에 프로필 페이지에서 바꿀 수 있어요.',nick:'닉네임',later:'나중에',next:'다음',prev:'이전',
     s2:'프로필 사진을 골라요',s2p:'내 프로필에 보이는 얼굴이에요. 나중에 언제든 바꿀 수 있어요.',scroll:'아래로 스크롤해서 더 보기',free:'처음부터 모두 무료예요',game:'게임 캐릭터',
     s3:'준비 끝! 🎉',s3p:'님, Frenchfries777에 온 걸 환영해요.',coin:'첫 출석 +10 Hub Coin',coin2:'7일 연속 출석하면 보너스 +20!',start:'시작하기',
     g:['게임 모아 보기','배우면서 놀기','쓸모 있는 도구들','라운지·음악·위키'],fail:'저장하지 못했어요.',
     nl:'새 게임·업데이트 소식 메일 받기 (선택)',nlD:'새 게임과 큰 업데이트가 나오면 가끔 {0}(으)로 알려 드려요. 설정에서 언제든 끌 수 있어요.'},
 en:{s1:'Pick a nickname',s1p:'This is the name other people see.<br>You can change it later on your profile page.',nick:'Nickname',later:'Later',next:'Next',prev:'Back',
     s2:'Pick a profile picture',s2p:'This is the face on your profile. You can change it any time.',scroll:'Scroll down for more',free:'Everything is free from the start',game:'Game characters',
     s3:'All set! 🎉',s3p:', welcome to Frenchfries777.',coin:'First check-in +10 Hub Coin',coin2:'Check in 7 days in a row for a +20 bonus!',start:'Start',
     g:['Browse the games','Learn while you play','Handy tools','Lounge, music, wiki'],fail:'Could not save.',
     nl:'Email me about new games and updates (optional)',nlD:'Now and then we send news about new games and big updates to {0}. You can turn it off any time in Settings.'}
};
function welcomeCss(){
  if(!document.getElementById('ffaWelcomeCss')){ var st=document.createElement('style'); st.id='ffaWelcomeCss'; st.textContent=
   '#ffaWelcome{position:fixed;inset:0;z-index:2147482600;background:rgba(5,6,10,.78);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif;overflow-y:auto}'+
   '#ffaWelcome .w{position:relative;width:100%;max-width:760px;margin:auto;border-radius:30px;padding:40px 44px 34px;text-align:center;overflow:hidden;color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);box-shadow:0 30px 80px var(--ffw-sh,rgba(0,0,0,.5));background:var(--ffw-bg,#171717)}'+
   '#ffaWelcome .w>*{position:relative;z-index:2}#ffaWelcome .cl{display:none}'+
   '#ffaWelcome .x{position:absolute;right:16px;top:10px;width:32px;height:32px;padding:0;border:0;background:none;color:var(--ffw-dim,#a39c8c);font-size:24px;cursor:pointer}'+
   '#ffaWelcome .dots{display:flex;gap:7px;justify-content:center;margin:0 0 12px}#ffaWelcome .dots s{width:28px;height:6px;border-radius:9px;background:var(--ffw-ln,#2e2b25);text-decoration:none}#ffaWelcome .dots s.on{background:linear-gradient(90deg,#d9b45f,#b8923a)}'+
   '#ffaWelcome .st{background:none;border:0;box-shadow:none;border-radius:0;font-size:12px;color:var(--ffw-gold,#d9b45f);font-weight:800;letter-spacing:.08em}#ffaWelcome h2{margin:6px 0 8px;font-size:28px;color:var(--ffw-tx,#ece6d8)}#ffaWelcome p{margin:0;color:var(--ffw-dim,#a39c8c);font-size:15.5px;line-height:1.55}'+
   '#ffaWelcome .row{display:flex;gap:10px;margin-top:20px}#ffaWelcome .go{flex:1;padding:14px;border-radius:14px;border:0;background:linear-gradient(135deg,#d9b45f,#b8923a);color:var(--ffw-gt,#1a1206);font:800 16px inherit;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.25)}'+
   '#ffaWelcome .bk{flex:0 0 96px;border:1px solid var(--ffw-ln,#2e2b25);border-radius:14px;background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:700 15px inherit;cursor:pointer}'+
   '#ffaWelcome .av0{width:92px;height:92px;border-radius:50%;margin:14px auto 4px;background:var(--ffw-in,#0e0e0e);border:3px solid #d9b45f;display:flex;align-items:center;justify-content:center;font-size:44px;box-shadow:0 0 0 6px rgba(217,180,95,.18)}'+
   '#ffaWelcome input{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:13px 14px;border:2px solid #d9b45f;border-radius:12px;background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:16px inherit;outline:none}#ffaWelcome label{display:block;margin-top:14px;text-align:left;font-size:12px;font-weight:700;color:var(--ffw-dim,#a39c8c)}'+
   '#ffaWelcome .mm{min-height:18px;margin-top:6px;text-align:left;font-size:12px;font-weight:700;color:var(--ffw-err,#ff9b7a)}'+
   '#ffaWelcome .gw{position:relative;margin-top:14px;border-radius:16px;overflow:hidden;background:var(--ffw-in,#0e0e0e);border:1px solid var(--ffw-ln,#2e2b25)}#ffaWelcome .g{height:min(46vh,380px);overflow-y:auto;scrollbar-width:none;display:grid;grid-template-columns:repeat(8,1fr);gap:9px;padding:14px}#ffaWelcome .g::-webkit-scrollbar{display:none}'+
   '#ffaWelcome .a{height:64px;padding:0;border-radius:12px;background:var(--ffw-hv,#262420);border:2px solid transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:24px}#ffaWelcome .a img{width:50px;height:50px;border-radius:9px;object-fit:contain}#ffaWelcome .a.px img{image-rendering:pixelated}#ffaWelcome .a.on{border-color:#d9b45f;background:rgba(217,180,95,.22);box-shadow:0 0 0 3px rgba(217,180,95,.5)}'+
   '#ffaWelcome .fd{position:absolute;left:0;right:0;bottom:0;height:44px;background:linear-gradient(180deg,transparent,var(--ffw-in,#0e0e0e));display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px;pointer-events:none;font-size:12px;font-weight:800;color:var(--ffw-dim,#a39c8c)}'+
   '#ffaWelcome .more{margin-top:10px;font-size:12.5px;font-weight:700;color:var(--ffw-dim,#a39c8c)}'+
   '#ffaWelcome .coin{margin:16px 0 4px;padding:14px;border-radius:16px;background:var(--ffw-in,#0e0e0e);border:1px solid rgba(217,180,95,.5);display:flex;align-items:center;justify-content:center;gap:12px}#ffaWelcome .coin img{width:52px;height:52px;border-radius:14px}#ffaWelcome .coin div{text-align:left}#ffaWelcome .coin b{display:block;font-size:17px}#ffaWelcome .coin span{font-size:12.5px;color:var(--ffw-dim,#a39c8c)}'+
   '#ffaWelcome .s{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}#ffaWelcome .s a{padding:12px 14px;border-radius:14px;background:var(--ffw-in,#0e0e0e);border:1px solid var(--ffw-ln,#2e2b25);text-align:left;text-decoration:none;color:var(--ffw-tx,#ece6d8)}#ffaWelcome .s i{font-style:normal;font-size:22px}#ffaWelcome .s b{display:block;margin:4px 0 1px;font-size:14.5px}#ffaWelcome .s span{font-size:12px;color:var(--ffw-dim,#a39c8c)}'+
   '#ffaWelcome .nl{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;padding:12px 14px;border-radius:14px;background:var(--ffw-in,#0e0e0e);border:1px solid var(--ffw-ln,#2e2b25);text-align:left;cursor:pointer}#ffaWelcome .nl input{width:18px;height:18px;flex:0 0 18px;margin:2px 0 0;padding:0;border:0;accent-color:#d9b45f}#ffaWelcome .nl b{display:block;font-size:14px;color:var(--ffw-tx,#ece6d8)}#ffaWelcome .nl span span{display:block;margin-top:2px;font-size:12.5px;line-height:1.5;color:var(--ffw-dim,#a39c8c)}';
   document.head.appendChild(st); }
}
function welcome(skipNick){
  if(!user||!prof) return;
  var W=WL[lang()]||WL.en, el=document.getElementById('ffaWelcome'); if(el) el.remove();
  welcomeCss();
  function cl(x,y,w,h){ return '<div class="cl" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"><i style="left:'+(w*.16)+'px;top:'+(-h*.55)+'px;width:'+(h*1.25)+'px;height:'+(h*1.25)+'px"></i><i style="left:'+(w*.46)+'px;top:'+(-h*.8)+'px;width:'+(h*1.6)+'px;height:'+(h*1.6)+'px"></i></div>'; }
  el=document.createElement('div'); el.id='ffaWelcome'; el.setAttribute('data-notr','');
  el.innerHTML='<div class="w">'+cl(-30,60,150,44)+cl(330,20,150,40)+cl(-40,480,170,48)+cl(300,520,190,52)+'<button type="button" class="x" aria-label="×">×</button><div class="body"></div></div>';
  document.body.appendChild(el);
  var body=el.querySelector('.body'), nm=nick(), sel=null, step=1;
  function done(){ el.remove(); }
  el.querySelector('.x').onclick=done;
  function dots(n){ return '<div class="dots"><s'+(n>=1?' class="on"':'')+'></s><s'+(n>=2?' class="on"':'')+'></s><s'+(n>=3?' class="on"':'')+'></s></div><div class="st">'+n+' / 3</div>'; }
  function s1(){ step=1; body.innerHTML=dots(1)+'<h2>'+W.s1+'</h2><p>'+W.s1p+'</p><div class="av0">🍟</div><label>'+W.nick+'</label><input maxlength="15" value="'+esc(nm)+'"><div class="mm"></div><div class="row"><button type="button" class="bk">'+W.later+'</button><button type="button" class="go">'+W.next+'</button></div>';
    var inp=body.querySelector('input'), mm=body.querySelector('.mm'); body.querySelector('.bk').onclick=done;
    body.querySelector('.go').onclick=async function(){ var v=inp.value.trim().slice(0,15); if(!v){ mm.textContent=W.fail; return; } var b=this; b.disabled=true;
      if(v!==nick()){ var r=await setNick(v); if(r&&r.error&&!r.hub){ mm.textContent=W.fail; b.disabled=false; return; } } nm=nick(); b.disabled=false; s2(); }; }
  function s2(){ step=2; body.innerHTML=dots(2)+'<h2>'+W.s2+'</h2><p>'+W.s2p+'</p><div class="gw"><div class="g"></div><div class="fd">⌄ '+W.scroll+'</div></div><div class="more">✨ '+W.free+'</div><div class="row"><button type="button" class="bk">'+W.prev+'</button><button type="button" class="go">'+W.next+'</button></div>';
    var g=body.querySelector('.g');
    function paint(list){ var h='<button type="button" class="a'+(sel===null?' on':'')+'" data-i="" title="'+esc(W.game)+'">🎮</button>';
      list.forEach(function(x){ h+='<button type="button" class="a'+(/^(bf|ip|vk)_/.test(x.id)?' px':'')+(sel===x.id?' on':'')+'" data-i="'+esc(x.id)+'"><img src="'+esc(window.FFProfile.avatarUrl(x.id))+'" alt="" loading="lazy"></button>'; }); g.innerHTML=h; }
    profileLib().then(function(ok){ if(!ok||!window.FFProfile||!window.FFProfile.avatars){ paint([]); return; }
      var all=window.FFProfile.avatars.filter(function(x){ return x.kind==='free'; }), list=all.filter(function(x){ return !x.grp; }).concat(all.filter(function(x){ return x.grp; })); paint(list); });
    g.onclick=function(e){ var b=e.target.closest('button[data-i]'); if(!b) return; sel=b.getAttribute('data-i')||null; [].forEach.call(g.querySelectorAll('.a'),function(x){ x.classList.toggle('on',x===b); }); };
    body.querySelector('.bk').onclick=s1;
    body.querySelector('.go').onclick=async function(){ var b=this; b.disabled=true;
      if(sel){ try{ var r=await sb.rpc('ff_avatar_set',{p_id:sel}); if(!(r&&r.error)){ try{ window.dispatchEvent(new CustomEvent('ff-avatar',{detail:{pick:sel}})); }catch(e){} } }catch(e){} }
      b.disabled=false; s3(); }; }
  function s3(){ step=3; var H='https://frenchfries777.com/', L=[['🎮','Games',H+'games/'],['📚','Educations',H+'educations/'],['🛠️','Tools',H+'tools/'],['🏠','Hub',H]];
    body.innerHTML=dots(3)+'<h2>'+W.s3+'</h2><p><b style="color:var(--ffw-gold,#d9b45f)">'+esc(nm)+'</b>'+W.s3p+'</p><div class="coin"><img src="'+BASE+'hubicons/coin.svg" alt=""><div><b>'+W.coin+'</b><span>'+W.coin2+'</span></div></div><div class="s">'+L.map(function(x,i){ return '<a href="'+x[2]+'"><i>'+x[0]+'</i><b>'+x[1]+'</b><span>'+W.g[i]+'</span></a>'; }).join('')+'</div><div class="nlw"></div><div class="row"><button type="button" class="bk">'+W.prev+'</button><button type="button" class="go">'+W.start+'</button></div>';
    body.querySelector('.bk').onclick=s2; body.querySelector('.go').onclick=function(){ var cb=body.querySelector('.nl input'); if(cb&&cb.checked&&sb){ try{ Promise.resolve(sb.rpc('ff_nl_set',{on_:true,src:'signup'})).catch(function(){}); }catch(e){} } done(); };
    newsletterOptIn(body.querySelector('.nlw'), W); }
  /* Newsletter opt-in (unchecked by default). Only shown when the account has an address we can mail. */
  function newsletterOptIn(box, W){ if(!box||!sb||!user) return; var nl=W.nl||WL.en.nl, nlD=W.nlD||WL.en.nlD;
    Promise.resolve(sb.rpc('ff_nl_status')).then(function(r){ var d=r&&r.data; if(!d||!d.can||d.subscribed||!box.isConnected) return;
      box.innerHTML='<label class="nl"><input type="checkbox" name="ffNewsletter"><span><b>'+esc(nl)+'</b><span>'+esc(fmt(nlD,d.email||''))+'</span></span></label>'; }).catch(function(){}); }
  if(skipNick) s2(); else s1();
}
async function signOut(){ try{ if(user) localStorage.removeItem(mfaKey(user.id)); }catch(e){} pwClear(); if(ssoSub){ try{ localStorage.setItem('ffSsoOff','1'); }catch(e){} } try{ if(sb&&user) await Promise.race([sb.rpc('ff_leave'),new Promise(function(r){ setTimeout(r,1500); })]); }catch(e){}   /* 로그아웃하면 '지금 접속 중'에서 바로 빠져요 */
  try{ if(sb) await sb.auth.signOut({scope:'local'}); }catch(e){} await setUser(null); }   // 'local': only this browser, other devices stay logged in

/* ---- UI ---- */
/* 창 공용 색: 다크/라이트 두 테마 (html[data-ff-theme]) */
if(!document.getElementById('ffwVars')){ var wv=document.createElement('style'); wv.id='ffwVars'; wv.textContent=':root{--ffw-bg:var(--bg,#0e0e0e);--ffw-in:var(--bg,#0e0e0e);--ffw-tx:var(--text,#ece6d8);--ffw-dim:var(--dim,#a39c8c);--ffw-ln:color-mix(in srgb,var(--fry,#d9b45f) 50%,transparent);--ffw-hv:color-mix(in srgb,var(--fry,#d9b45f) 16%,transparent);--ffw-ov:color-mix(in srgb,var(--bg,#0e0e0e) 55%,transparent);--ffw-err:#ff9b7a;--ffw-ok:#7ddc8a;--ffw-gold:var(--fry,#d9b45f);--ffw-gold2:var(--fry2,#b8923a);--ffw-gt:var(--bg,#0e0e0e);--ffw-sh:rgba(0,0,0,.5)}html[data-ff-theme=light]{--ffw-err:#b3261e;--ffw-ok:#1b6e2e;--ffw-sh:rgba(0,0,0,.18)}'; (document.head||document.documentElement).appendChild(wv); }
var CSS='.ffa-btn{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,var(--fry,#d9b45f),var(--fry2,#b8923a));color:#1a1206;border:0;border-radius:9px;padding:7px 13px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;white-space:nowrap}'+
 '.ffa-gn{margin-left:4px;width:30px;height:30px;padding:0;border-radius:8px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-bg,#171717);color:var(--ffw-dim,#9a9a9a);font:15px/1 system-ui,sans-serif;cursor:pointer;vertical-align:middle}.ffa-gn:hover{color:var(--ffw-tx,#ece6d8)}'+
 '[data-ff-account] .ffa-btn{width:124px;justify-content:center;box-sizing:border-box;padding-left:0;padding-right:0}.ffa-btn:hover{filter:brightness(1.06)}.ffa-wrap{position:relative;display:inline-flex;align-items:center;flex-wrap:nowrap;margin-left:16px}[data-ff-account]{display:inline-flex;align-items:center;flex:none;flex-wrap:nowrap;white-space:nowrap;vertical-align:middle}'+
 '.ffa-hub{display:inline-flex!important;align-items:center;gap:5px;margin-left:16px;background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;padding:6px 11px;font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap;vertical-align:middle}'+
 '.ffa-hub:hover{border-color:var(--fry,#d9b45f);color:var(--fry,#d9b45f)}.ffa-hub+.ffa-wrap{margin-left:8px}'+
 '@media(max-width:620px){.ffa-hub{position:fixed;left:12px;bottom:12px;z-index:2147481000;margin:0;padding:9px 14px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.45)}.ffa-hub+.ffa-wrap{margin-left:16px}}'+
 '.ffa-chip{display:inline-flex;align-items:center;gap:7px;background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;padding:6px 11px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;width:124px;max-width:124px;box-sizing:border-box}'+
 '.ffa-ic{width:20px;height:20px;flex:none;vertical-align:middle;object-fit:contain}'+'.ffa-av{border-radius:50%;background:#274d3a}'+
 '.ffa-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ffa-chip:hover{border-color:var(--fry,#d9b45f)}'+
 '.ffa-menu{position:absolute;right:0;top:calc(100% + 6px);background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:10px;padding:6px;min-width:170px;z-index:2147482000;box-shadow:0 12px 30px rgba(0,0,0,.45);display:none}'+
 '.ffa-menu button{display:block;width:100%;text-align:left;background:none;border:0;color:var(--ffw-tx,#ece6d8);font:inherit;font-size:14px;padding:9px 10px;border-radius:7px;cursor:pointer}.ffa-menu button:hover{background:var(--ffw-hv,#262420)}'+
 '#ffaModal{position:fixed;inset:0;z-index:2147482500;background:var(--ffw-ov,rgba(5,6,10,.72));display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif}'+
 '#ffaModal .b{width:100%;max-width:360px;background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:16px;padding:22px;color:var(--ffw-tx,#ece6d8);box-shadow:0 20px 50px rgba(0,0,0,.5)}'+
 '#ffaModal h3{margin:0 0 6px;font-size:19px}#ffaModal p{margin:0 0 16px;color:var(--ffw-dim,#a39c8c);font-size:13px;line-height:1.5}'+
 '#ffaModal a.more,#ffaSetup a.more{color:var(--ffw-gold,#d9b45f);font-weight:800;text-decoration:underline;white-space:nowrap}'+
 '#ffaModal input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:11px 12px;border-radius:9px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:inherit;font-size:16px}'+
 '#ffaModal input:focus{outline:none;border-color:var(--fry,#d9b45f)}#ffaModal .ffa-btn{width:100%;justify-content:center;padding:11px;font-size:15px}'+
 '#ffaModal .m{min-height:18px;font-size:13px;color:var(--ffw-err,#ff9b7a);margin:0 0 10px}#ffaModal .sw{margin-top:14px;text-align:center;font-size:13px;color:var(--ffw-dim,#a39c8c)}'+
 '#ffaModal .pwr,#ffaAcct .pwr{position:relative}#ffaModal .pwr input,#ffaAcct .pwr input{padding-right:44px}#ffaModal .eye,#ffaAcct .eye{position:absolute;right:4px;top:3px;width:38px;height:38px;background:none;border:0;font-size:18px;cursor:pointer;opacity:.7}'+
 '#ffaModal .or,#ffaSetup .or{display:flex;align-items:center;gap:10px;margin:14px 0 10px;color:var(--ffw-dim,#a39c8c);font-size:12px}#ffaModal .or:before,#ffaModal .or:after{content:"";flex:1;height:1px;background:var(--ffw-ln,#2e2b25)}'+
 '.ffa-oa{display:flex;width:100%;align-items:center;justify-content:center;gap:9px;margin:0 0 8px;padding:10px;border-radius:9px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}.ffa-oa:hover{border-color:var(--fry,#d9b45f)}'+
 '#ffaSetup{position:fixed;inset:0;z-index:2147482600;background:var(--ffw-ov,rgba(5,6,10,.72));display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif}'+
 '#ffaSetup .b{width:100%;max-width:360px;background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:16px;padding:22px;color:var(--ffw-tx,#ece6d8);box-shadow:0 20px 50px rgba(0,0,0,.5)}#ffaSetup h3{margin:0 0 6px;font-size:19px}#ffaSetup p{margin:0 0 16px;color:var(--ffw-dim,#a39c8c);font-size:13px;line-height:1.5}'+
 '#ffaSetup input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:11px 12px;border-radius:9px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:inherit;font-size:16px}#ffaSetup input:focus{outline:none;border-color:var(--fry,#d9b45f)}'+
 '#ffaSetup .ffa-btn{width:100%;justify-content:center;padding:11px;font-size:15px}#ffaSetup .m{min-height:18px;font-size:13px;color:var(--ffw-err,#ff9b7a);margin:0 0 10px}#ffaSetup .sw{margin-top:14px;text-align:center;font-size:13px}#ffaSetup .sw a{color:var(--ffw-dim,#a39c8c);cursor:pointer;text-decoration:underline}'+
 '#ffaModal .ffa-in .ffa-oa span{display:none}#ffaModal .ffa-in .ffa-oa{display:inline-flex;width:44px;height:40px;padding:0;margin:0 4px}#ffaModal .ffa-in .oas{text-align:center}#ffaModal .ffa-in .or{margin:12px 0 8px}'+
 '.ffa-menu .ffa-ph{display:none}@media(min-width:621px){.ffa-nbc{display:none!important}}@media(max-width:620px){.ffa-menu .ffa-ph{display:block}.ffa-bell,.ffa-vote{display:none!important}.ffa-menu .ffa-ph .ffa-badge{position:static;margin-left:6px}.ffa-nbc{position:absolute;top:-4px;right:-4px;margin:0;min-width:8px;width:8px;height:8px;padding:0;font-size:0;border-radius:50%}}'+
 '.ffa-lk{display:flex;align-items:center;gap:9px;margin:0 0 8px;padding:8px 10px;border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;background:var(--ffw-in,#0e0e0e)}.ffa-lk span{flex:1;font-weight:700;font-size:14px}.ffa-lk b{color:var(--ffw-ok,#7ddc8a);font-size:13px}.ffa-lk .ffa-btn{padding:6px 12px;font-size:13px}'+
 '#ffaModal .sw a{color:var(--fry,#d9b45f);cursor:pointer;margin-left:4px}#ffaModal .x{float:right;background:none;border:0;color:var(--ffw-dim,#a39c8c);font-size:20px;cursor:pointer;line-height:1}'+
 '#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep{-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}'+
 '#ffaModal .b,#ffaSetup .b,#ffaFriends .b,#ffaDM .b,#ffaRep .b{animation:ffaPop .18s ease-out;position:relative;overflow:hidden}'+
 '#ffaModal .b:before,#ffaSetup .b:before,#ffaFriends .b:before,#ffaDM .b:before,#ffaRep .b:before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--fry,#d9b45f),var(--fry2,#b8923a))}'+
 '@keyframes ffaPop{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}'+
 '#ffaModal h3,#ffaSetup h3{font-weight:800;letter-spacing:-.01em}#ffaModal .m,#ffaSetup .m{min-height:8px}'+
 '#ffaModal .x{width:30px;height:30px;border-radius:50%;margin:-6px -6px 0 0;transition:background .15s,color .15s}#ffaModal .x:hover{background:var(--ffw-hv,#262420);color:var(--ffw-tx,#fff)}'+
 '#ffaModal .sw,#ffaSetup .sw{display:block;border:0;background:none;box-shadow:none;border-radius:0;padding:0;height:auto;width:auto;min-width:0;margin:14px 0 0;text-align:center;font-size:13px;color:var(--ffw-dim,#a39c8c)}'+
 '#ffaModal .sw a{font-weight:800}#ffaModal .ffa-oa{transition:border-color .15s,transform .15s}#ffaModal .ffa-oa:hover{transform:translateY(-1px)}'+
 '@media(prefers-reduced-motion:reduce){#ffaModal .b,#ffaSetup .b,#ffaFriends .b,#ffaDM .b,#ffaRep .b{animation:none}}'+
 '@media(max-width:620px){[data-ff-account] .ffa-btn,.ffa-chip{width:104px;max-width:104px}}';
/* rich look: every window shares the front-page style (gold line, left bar, short underline, gold pills, flat var(--bg,#0e0e0e)) */
var W='html[data-ff-theme] ', WB=W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct:not(.inl)) .b';
CSS+=
 W+'.ffa-btn{background:var(--fry,#d9b45f);color:var(--bg,#0e0e0e);border-radius:99px;font-family:"Oswald","Noto Sans KR",sans-serif;font-weight:600;letter-spacing:.04em;filter:none}'+
 W+'.ffa-chip,'+W+'.ffa-hub,'+W+'.ffa-set{background:transparent;color:var(--text,#ece6d8);border:1px solid var(--fry,#d9b45f);border-radius:99px}'+
 W+'.ffa-menu{background:var(--bg,#0e0e0e);border:1px solid var(--fry,#d9b45f);border-left:8px solid var(--fry,#d9b45f);border-radius:16px;box-shadow:none}'+
 W+'.ffa-menu button:hover{background:var(--fry,#d9b45f);color:var(--bg,#0e0e0e)}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct,#ffaWelcome){background:var(--ffw-ov,rgba(5,6,10,.78))}'+
 WB+'{background:var(--bg,var(--ffw-bg,#0e0e0e))!important;border:1px solid var(--fry,#d9b45f);border-left:8px solid var(--fry,#d9b45f)}'+
 W+'#ffaWelcome .w{background:var(--bg,var(--ffw-bg,#0e0e0e))!important}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct,#ffaWelcome){font-family:"Oswald","Noto Sans KR",sans-serif;-webkit-backdrop-filter:none;backdrop-filter:none}'+
 WB+'{background:var(--bg,#0e0e0e);border:1px solid var(--fry,#d9b45f);border-left:8px solid var(--fry,#d9b45f);border-radius:16px;box-shadow:none;padding-bottom:30px}'+
 W+'#ffaWelcome .w{background:var(--bg,#0e0e0e);border:1px solid var(--fry,#d9b45f);border-left:8px solid var(--fry,#d9b45f);border-radius:16px;box-shadow:none}'+
 WB+':before{background:none;height:0}'+
 WB+':after{display:none!important}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) h3{font-family:"Oswald","Noto Sans KR",sans-serif;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--fry,#d9b45f);font-size:22px}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) h3:after{display:none!important}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) :is(h4,h5){color:var(--fry,#d9b45f)}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) :is(input,textarea,select){background:transparent;color:var(--text,#ece6d8);border:1px solid var(--fry,#d9b45f);border-radius:12px}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) select{background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8)}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) :is(option,optgroup){background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8)}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) :is(input,textarea)::placeholder{color:var(--dim,#a39c8c)}'+
 W+':is(#ffaModal,#ffaSetup,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) :is(input,textarea):focus{box-shadow:0 0 0 1px var(--fry,#d9b45f)}'+
 W+'#ffaModal .ffa-btn,'+W+'#ffaSetup .ffa-btn{padding:12px;font-size:16px}'+
 W+'.ffa-oa,'+W+'.ffa-lk{background:transparent;color:var(--text,#ece6d8);border:1px solid var(--fry,#d9b45f);border-radius:99px}'+
 W+'.ffa-oa:hover{background:var(--ffw-hv)}'+
 W+':is(#ffaModal,#ffaSetup) .sw{border:0!important;background:none!important;border-radius:0!important;box-shadow:none!important;display:block!important}'+
 W+':is(#ffaModal,#ffaSetup) .sw span{color:var(--dim,#a39c8c)}'+
 W+':is(#ffaModal,#ffaSetup) .sw a{color:var(--fry,#d9b45f)!important;background:none!important;font-weight:700;text-transform:uppercase;letter-spacing:.04em}'+
 W+':is(#ffaModal,#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) .x,'+W+'#ffaModal .x:hover{color:var(--fry,#d9b45f);background:transparent}'+
 W+'#ffaModal a.more,'+W+'#ffaSetup a.more{color:var(--fry,#d9b45f)}'+
 W+'#ffaFriends .row,'+W+'#ffaDM :is(.row,.msg){background:transparent;border:1px solid var(--ffw-ln);border-radius:12px}'+
 W+':is(#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) :is(button.p,.nk button){background:var(--fry,#d9b45f);color:var(--bg,#0e0e0e);border-radius:99px}'+
 W+':is(#ffaFriends,#ffaDM,#ffaRep,#ffaAcct) .row button:not(.p){background:transparent;color:var(--text,#ece6d8);border:1px solid var(--fry,#d9b45f);border-radius:99px}'+
 W+'#ffaDM .m{background:transparent;border-color:var(--ffw-ln)}'+W+'#ffaDM .m.me{background:var(--ffw-hv);border-color:var(--fry,#d9b45f)}'+
 W+':is(#ffaDM form button,#ffaRep .go){background:var(--fry,#d9b45f);color:var(--bg,#0e0e0e);border-radius:99px}'+
 W+'#ffaDM .hd b{color:var(--fry,#d9b45f);font-family:"Oswald","Noto Sans KR",sans-serif;text-transform:uppercase;letter-spacing:.05em}'+
 W+'#ffaAcct .pv{background:transparent;border-color:var(--fry,#d9b45f)}'+
 W+'#ffaToast{background:var(--bg,#0e0e0e);border:1px solid var(--fry,#d9b45f);border-left:8px solid var(--fry,#d9b45f);border-radius:16px;box-shadow:none}'+
 W+'#ffaToast button{background:var(--fry,#d9b45f);color:var(--bg,#0e0e0e);border-radius:99px}';
/* 로그인 창 새 디자인 (2026-12-14, 시안 'Login'): 위 공통 창 모양보다 앞서요. 밝은 테마에서도 맞도록 --bg/--text 를 섞어 써요 */
CSS+=
 'html body #ffaModal .b.v2{--va:#ffd54a;--vat:#1a1405;--vc:color-mix(in srgb,var(--text,#ECEEF2) 4%,var(--bg,#0e0f12));--vi:color-mix(in srgb,var(--text,#ECEEF2) 8%,var(--bg,#0e0f12));--vl:color-mix(in srgb,var(--text,#ECEEF2) 14%,var(--bg,#0e0f12));--vh:color-mix(in srgb,var(--text,#ECEEF2) 11%,var(--bg,#0e0f12));--vd:var(--dim,#8F96A3);--vt:var(--text,#ECEEF2);'+
   'max-width:420px!important;display:flex;flex-direction:column;gap:14px;padding:26px 26px 24px!important;border-radius:22px!important;border:1px solid var(--vl)!important;border-left:1px solid var(--vl)!important;background:var(--vc)!important;color:var(--vt);box-shadow:0 24px 60px rgba(0,0,0,.45)!important;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif!important}'+
 'html body #ffaModal .b.v2:before,html body #ffaModal .b.v2:after{display:none!important}'+
 'html body #ffaModal .b.v2 .hd{display:flex;align-items:center;gap:10px}html body #ffaModal .b.v2 .mk{width:34px;height:34px;border-radius:10px;background:var(--va);color:var(--vat);display:flex;align-items:center;justify-content:center;flex:none}'+
 'html body #ffaModal .b.v2 .hd b{flex:1;font-size:16px;font-weight:700;letter-spacing:-.01em;color:var(--vt)}'+
 'html body #ffaModal .b.v2 .x{float:none!important;width:32px!important;height:32px!important;margin:0!important;border-radius:9px!important;display:flex!important;align-items:center;justify-content:center;color:var(--vd)!important;background:none!important}html body #ffaModal .b.v2 .x:hover{background:var(--vh)!important;color:var(--vt)!important}'+
 'html body #ffaModal .b.v2 h3{margin:4px 0 0!important;font:700 22px/1.3 system-ui,-apple-system,"Noto Sans KR",sans-serif!important;letter-spacing:-.01em!important;text-transform:none!important;color:var(--vt)!important}'+
 'html body #ffaModal .b.v2 p{margin:-8px 0 0!important;font-size:14px!important;line-height:1.6!important;color:var(--vd)!important}html body #ffaModal .b.v2 p a.more{font-weight:600!important;text-decoration:none!important;color:var(--va)!important;font-size:13px}'+
 'html body #ffaModal .b.v2 .seg{display:flex;gap:2px;padding:3px;border-radius:12px;background:var(--vi)}'+
 'html body #ffaModal .b.v2 .seg button{flex:1;height:36px;border:0;border-radius:9px;background:transparent;color:var(--vd);font:inherit;font-size:14px;font-weight:500;cursor:pointer}html body #ffaModal .b.v2 .seg button.on{background:var(--vl);color:var(--vt);font-weight:600}'+
 'html body #ffaModal .b.v2 .fld{display:flex;align-items:center;gap:10px;height:48px;padding:0 6px 0 14px;border-radius:12px;background:var(--vi);border:1px solid var(--vl);color:var(--vd);box-sizing:border-box;margin:-4px 0 0;position:relative}'+
 'html body #ffaModal .b.v2 .fld:focus-within{border-color:var(--va)}html body #ffaModal .b.v2 .fld svg{flex:none}'+
 'html body #ffaModal .b.v2 .fld input{flex:1;min-width:0;margin:0!important;padding:0 8px 0 0!important;height:100%;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:var(--vt)!important;font:inherit;font-size:15px!important;outline:none}'+
 'html body #ffaModal .b.v2 .fld .eye{position:static!important;width:36px!important;height:36px!important;flex:none;display:flex;align-items:center;justify-content:center;border-radius:9px;color:var(--vd);opacity:1!important}html body #ffaModal .b.v2 .fld .eye:hover{background:var(--vh);color:var(--vt)}'+
 'html body #ffaModal .b.v2 .m{margin:-6px 0!important;min-height:0!important;font-size:13px}html body #ffaModal .b.v2 .m:empty{display:none}'+
 'html body #ffaModal .b.v2 .ffa-btn.go{width:100%;height:48px;padding:0!important;border:0;border-radius:12px!important;background:var(--va)!important;color:var(--vat)!important;font:700 15px system-ui,-apple-system,"Noto Sans KR",sans-serif!important;letter-spacing:0!important;text-transform:none!important;cursor:pointer}html body #ffaModal .b.v2 .ffa-btn.go:hover{filter:brightness(1.06)}html body #ffaModal .b.v2 .ffa-btn.go:disabled{opacity:.6}'+
 'html body #ffaModal .b.v2 .or{margin:2px 0 0!important;font-size:12.5px!important;color:var(--vd)!important}html body #ffaModal .b.v2 .or:before,html body #ffaModal .b.v2 .or:after{background:var(--vl)!important}'+
 'html body #ffaModal .b.v2 .oas{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:left!important}'+
 'html body #ffaModal .b.v2 .ffa-oa{display:flex!important;width:auto!important;height:46px!important;margin:0!important;padding:0 10px!important;gap:9px;align-items:center;justify-content:center;border-radius:12px!important;border:1px solid var(--vl)!important;background:transparent!important;color:var(--vt)!important;font:500 14px system-ui,-apple-system,"Noto Sans KR",sans-serif!important;letter-spacing:0!important;text-transform:none!important;transform:none!important;min-width:0}'+
 'html body #ffaModal .b.v2 .ffa-oa:hover{background:var(--vh)!important}html body #ffaModal .b.v2 .ffa-oa span{display:inline!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}html body #ffaModal .b.v2 .ffa-oa svg{flex:none}html body #ffaModal .b.v2 .ffa-oa[data-p=google]{grid-column:1/-1;order:-1}'+
 'html body #ffaModal .b.v2 .sw{margin:2px 0 0!important;text-align:center;font-size:13.5px!important}html body #ffaModal .b.v2 .sw span{color:var(--vd)!important}html body #ffaModal .b.v2 .sw a{margin-left:6px;color:var(--va)!important;font-weight:700!important;text-transform:none!important;letter-spacing:0!important;text-decoration:none;cursor:pointer}'+
 '@media(max-width:440px){html body #ffaModal .b.v2{padding:22px 18px 20px!important;border-radius:18px!important}}';
function css(){ if(document.getElementById('ffaCss')) return; var s=document.createElement('style'); s.id='ffaCss'; s.textContent=CSS; document.head.appendChild(s); }

/* 로그인 창 새 디자인 (2026-12-14) 문구: 없는 언어는 원래 문구(T)를 써요 */
var NVL={ko:{hi:'다시 오셨네요',mk:'계정 만들기',subIn:'한 계정으로 게임, 챗, 허브에 모두 로그인해요.',subUp:'처음부터 모두 무료예요. 로그인하면 게임 기록이 저장되고 허브 코인과 친구 기능을 쓸 수 있어요.',tab:'회원가입',go:'가입하기'},
 en:{hi:'Welcome back',mk:'Create an account',subIn:'One account signs you in to games, chat and the hub.',subUp:'It is all free. Signed-in players keep their game records and can use Hub Coins and friends.',tab:'Sign up',go:'Sign up'}};
function NV(){ return NVL[lang()]||{}; }
var mode='in';
function modal(){
  css(); var el=document.getElementById('ffaModal'); if(el) return el;
  el=document.createElement('div'); el.id='ffaModal'; el.setAttribute('data-notr','');
  var I=function(d){ return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; };
  el.innerHTML='<form class="b v2" autocomplete="on"><div class="hd"><span class="mk"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 9l1 11h8l1-11M8 9V4M11 9V3M14 9V4M17 9V5"/></svg></span><b>Frenchfries777</b><button type="button" class="x" aria-label="'+esc(T.close)+'">'+I('M6 6l12 12M18 6L6 18')+'</button></div>'+
    '<h3></h3><p><span class="sb"></span> <a class="more" href="https://frenchfries777.com/help/account/" target="_blank" rel="noopener">'+esc(T.more||'Learn more')+'</a></p>'+
    '<div class="seg" role="tablist"><button type="button" role="tab" data-m="in">'+esc(T.login)+'</button><button type="button" role="tab" data-m="up">'+esc(NV().tab||T.signup)+'</button></div>'+
    '<label class="fld">'+I('M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM4 21a8 8 0 0 1 16 0')+'<input name="username" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="16" placeholder="'+esc(T.id)+'"></label>'+
    '<label class="fld pwr">'+I('M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z')+'<input name="password" type="password" placeholder="'+esc(T.pw)+'"><button type="button" class="eye" aria-label="'+esc(AL().show)+'">'+I('M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z')+'</button></label>'+
    '<div class="m"></div><button type="submit" class="ffa-btn go"></button><div class="or">'+esc(OA().or)+'</div>'+'<div class="oas">'+oaBtns()+'</div><div class="sw"><span></span><a></a></div></form>';
  document.body.appendChild(el);
  /* 로그인 창은 바깥을 눌러도, Esc 를 눌러도 닫히지 않아요. X 버튼으로만 닫아요 */
  el.querySelector('.x').onclick=close;
  el.querySelector('.eye').onclick=function(){ var i=el.querySelector('input[name=password]'); i.type=i.type==='password'?'text':'password'; };
  el.querySelector('.sw a').onclick=function(){ mode=mode==='in'?'up':'in'; fill(); };
  el.querySelectorAll('.seg button').forEach(function(b){ b.onclick=function(){ mode=b.getAttribute('data-m'); fill(); }; });
  el.querySelectorAll('.ffa-oa').forEach(function(b){ b.onclick=function(){ oauth(b.getAttribute('data-p'), el.querySelector('.m')); }; });
  el.querySelector('form').onsubmit=async function(e){
    e.preventDefault(); var f=e.target, m=el.querySelector('.m'), go=el.querySelector('.go');
    if(!sb){ m.textContent=T.net; return; }
    m.textContent=T.busy; go.disabled=true; lpBusy=true;
    var r=mode==='in'?await signIn(f.username.value, f.password.value):await signUp(f.username.value, f.password.value);
    go.disabled=false; lpBusy=false;
    if(r.error){ m.textContent=r.error; return; }
    f.password.value='';
    var up=mode==='up', next=function(){
      if(onLP){ if(up){ try{ localStorage.setItem('ff.welcomePending','1'); }catch(e){} } lpGo(); return; }   // 가입이면 돌아간 사이트에서 닉네임·프로필 창이 떠요
      close(); if(up) setTimeout(welcome,400); };
    if(up){ lpBusy=true; verifyStep(function(){ lpBusy=false; next(); }); } else next();      // 새로 가입하면 Gmail 인증을 한 번 해요
  };
  return el;
}
function fill(){ var el=modal(), N=NV(); el.querySelector('h3').textContent=mode==='in'?(N.hi||T.title):(N.mk||T.signup); el.querySelector('.go').textContent=mode==='in'?T.login:(N.go||T.signup);
  el.querySelector('.sb').textContent=mode==='in'?(N.subIn||T.sub):(N.subUp||T.sub);
  el.querySelectorAll('.seg button').forEach(function(b){ var on=b.getAttribute('data-m')===mode; b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false'); });
  el.querySelector('.sw span').textContent=mode==='in'?T.noAcc:T.hasAcc; el.querySelector('.sw a').textContent=mode==='in'?T.signup:T.login;
  el.querySelector('input[name=password]').setAttribute('autocomplete',mode==='in'?'current-password':'new-password'); el.querySelector('.m').textContent='';
  el.querySelector('form').classList.toggle('ffa-in',mode==='in'); }
/* ---- 새 가입자 Gmail 인증 (supabase-gmail-verify-2026-12-02.sql): 가입 뒤 Gmail 주소로 6자리 코드를 받아 한 번 확인해요.
   Gmail만, 1계정 1Gmail(점·+별칭도 같은 주소로 봐요). 이 SQL 을 실행하기 전이나 옛 계정은 아무것도 안 떠요. ---- */
var EV_FROM=Date.UTC(2026,11,2);
var EVT={
 ko:{t:'Gmail 인증',p:'가입을 마치려면 Gmail 주소를 한 번 인증해 주세요. 계정 하나에 Gmail 하나만 쓸 수 있고, 점(.)이나 +별칭을 바꿔도 같은 Gmail로 봐요.',ph:'이름@gmail.com',send:'인증 코드 받기',resend:'코드 다시 받기',sent:'코드를 보냈어요. 메일함을 확인해 주세요. 10분 안에 입력해 주세요.',code:'6자리 코드',ok:'인증하기',done:'Gmail 인증이 끝났어요.',bad:'코드가 맞지 않아요.',gmail:'Gmail 주소(@gmail.com)만 쓸 수 있어요.',taken:'이미 다른 계정에서 쓰는 Gmail이에요.',wait:'잠시 후 다시 눌러 주세요.',limit:'너무 많이 보냈어요. 한 시간 뒤에 다시 해 주세요.',exp:'코드가 만료됐거나 틀린 횟수가 많아요. 코드를 다시 받아 주세요.',err:'보내지 못했어요. 잠시 후 다시 해 주세요.',back:'다시 받기'},
 en:{t:'Verify your Gmail',p:'To finish signing up, verify a Gmail address once. One Gmail can be used for one account only, and dots or +aliases count as the same Gmail.',ph:'name@gmail.com',send:'Send code',resend:'Send a new code',sent:'Code sent. Check your inbox and enter it within 10 minutes.',code:'6-digit code',ok:'Verify',done:'Gmail verified.',bad:'That code is not right.',gmail:'Only Gmail addresses (@gmail.com) are accepted.',taken:'That Gmail is already used by another account.',wait:'Please wait a moment and try again.',limit:'Too many codes. Try again in an hour.',exp:'The code expired or had too many wrong tries. Get a new code.',err:'Could not send. Try again in a moment.',back:'Back'}};
function EVL(){ return EVT[lang()]||EVT.en; }
function verifyStep(done){ return (async function(){
  var d=null; try{ var s0=await sb.rpc('ff_email_status'); d=s0&&s0.data; }catch(e){}
  if(!d||!d.required){ if(done) done(); return; }
  var V=EVL(), old=document.getElementById('ffaWelcome'), m0=document.getElementById('ffaModal'); if(old) old.remove(); if(m0) m0.style.display='none';
  welcomeCss();      /* 가입 뒤에 나오는 환영 창과 같은 크기·모양이에요 */
  var el=document.createElement('div'); el.id='ffaWelcome'; el.setAttribute('data-notr','');
  el.innerHTML='<div class="w"><div class="body"></div></div>';
  document.body.appendChild(el);
  var body=el.querySelector('.body'), fin=function(){ el.remove(); if(done) done(); }, mail='';
  var say=function(t,good){ var mm=body.querySelector('.mm'); if(!mm) return; mm.textContent=t; mm.style.color=good?'var(--ffw-ok,#7fd18b)':''; };
  function a1(note){ body.innerHTML='<div class="st">GMAIL</div><h2>'+esc(V.t)+'</h2><p>'+esc(V.p)+'</p><label>Gmail</label><input name="gm" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="254" placeholder="'+esc(V.ph)+'" value="'+esc(mail)+'"><div class="mm"></div><div class="row"><button type="button" class="go">'+esc(V.send)+'</button></div>';
    var gm=body.querySelector('input'), go=body.querySelector('.go'); if(note) say(note);
    go.onclick=async function(){ var v=String(gm.value||'').trim(); if(!v) return; mail=v; say(T.busy,true); go.disabled=true;
      try{ var ss=(await sb.auth.getSession()).data.session; if(!ss) throw 0;
        var r=await fetch(SB_URL+'/functions/v1/ff-signup-mail',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+ss.access_token,apikey:SB_KEY},body:JSON.stringify({email:v})});
        var j=await r.json().catch(function(){ return {}; });
        if(r.ok&&j.ok){ a2(); } else say(V[j.error]||V.err);
      }catch(e){ say(V.err); }
      go.disabled=false; };
    gm.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); go.click(); } }; setTimeout(function(){ try{ gm.focus(); }catch(e){} },30); }
  function a2(){ body.innerHTML='<div class="st">GMAIL</div><h2>'+esc(V.t)+'</h2><p>'+esc(V.sent)+'</p><label>'+esc(V.code)+'</label><input name="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"><div class="mm"></div><div class="row"><button type="button" class="bk">'+esc(V.back)+'</button><button type="button" class="go">'+esc(V.ok)+'</button></div>';
    var cd=body.querySelector('input'), go=body.querySelector('.go'); body.querySelector('.bk').onclick=function(){ a1(); };
    go.onclick=async function(){ var c=String(cd.value||'').trim(); if(!/^[0-9]{6}$/.test(c)){ say(V.bad); return; } say(T.busy,true); go.disabled=true;
      try{ var r=await sb.rpc('ff_email_confirm',{c:c});
        if(r.error){ var msg=String(r.error.message||''); say(/ff:taken/.test(msg)?V.taken:/ff:(expired|locked)/.test(msg)?V.exp:V.err); }
        else if(r.data===true){ say(V.done,true); try{ localStorage.setItem('ffEmailOk:'+user.id,'1'); }catch(e2){} setTimeout(fin,900); return; }
        else say(V.bad);
      }catch(e3){ say(V.err); }
      go.disabled=false; };
    cd.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); go.click(); } }; setTimeout(function(){ try{ cd.focus(); }catch(e){} },30); }
  a1();
})(); }
/* 가입한 지 얼마 안 된 계정이 아직 인증 전이면 세션마다 한 번 안내해요 */
function evCheck(){ try{ if(!user||!sb||onLP) return; var t=Date.parse(user.created_at||''); if(!(t>=EV_FROM)) return; var k='ffEmailOk:'+user.id; if(localStorage.getItem(k)==='1') return; var id=user.id;
  Promise.resolve(sb.rpc('ff_email_status')).then(function(r){ var d=r&&r.data; if(!d||!user||user.id!==id) return;
    if(d.required){ if(!sessionStorage.getItem('ffEmailAsk')){ sessionStorage.setItem('ffEmailAsk','1'); verifyStep(); } } else localStorage.setItem(k,'1'); }).catch(function(){}); }catch(e){} }
function openLogin(m){ if(ffPull) return; if(lpMine()){ location.href=loginUrl()+'?next='+encodeURIComponent(location.href)+(m==='up'?'&m=up':'')+ssoSt(); return; }
  mode=m==='up'?'up':'in'; fill(); var el=modal(); el.style.display='flex'; setTimeout(function(){ try{ el.querySelector('input').focus(); }catch(e){} },30); }
function close(){ if(onLP){ lpGo(); return; } var el=document.getElementById('ffaModal'); if(el) el.style.display='none'; }

/* the worn profile border (ff-borders.js) as a ring on the small avatar of the account button */
async function chipBorder(root){ try{ if(!sb||!user) return; var uid=user.id;
  if(!window.FFBorders) await loadScript(BASE+'ff-borders.js?v=20261104a', function(){ return !!window.FFBorders; });
  if(!window.FFBorders||!user||user.id!==uid) return; var id=await window.FFBorders.equipped(sb,uid), b=window.FFBorders.get(id); if(!b) return;
  var col=b.a==='rainbow'?'#ffd23f':b.a, im=root.querySelector('.ffa-av'); if(im){ im.style.borderRadius='6px'; im.style.boxShadow='0 0 0 2px '+col+',0 0 8px '+col+'99'; } }catch(e){} }
function profileLib(){ return loadScript(BASE+'ff-profile.js?v=20261126b', function(){ return !!window.FFProfile; }); }
/* 프로필은 창이 아니라 허브의 프로필 페이지로 열어요. 게임 안, 도전과제 창, 카드 창(o.modal)만 예전처럼 창으로 열어요 */
function profilePage(uid, o){ try{
  if((o&&(o.modal||o.openAch||o.game||o.noDeco!=null))||window.FF_INGAME) return null;
  if(!/^(frenchfries777\.com|frenchfries777mc\.github\.io)$/.test(location.hostname)) return null;
  if(/\/(Stickseum|CrownEnvoy|BEACONFALL|IslandTrade)-[^\/]*\.html/i.test(location.pathname)||/\/play\//.test(location.pathname)||/\/prototypes\/[^\/]+\/(index\.html)?$/.test(location.pathname)) return null;
  return (!uid||(user&&uid===user.id))?'/profile/':false; }catch(e){ return null; } }
async function openProfile(uid, o){ if(!sb) return; if(!uid&&!user) return openLogin();
  var pg=profilePage(uid,o);
  if(pg===false){ try{ var r=await sb.from('profiles').select('username').eq('id',uid).limit(1); var un=r&&r.data&&r.data[0]&&r.data[0].username; if(un){ location.href='/profile/?u='+encodeURIComponent(un); return; } }catch(e){} }
  else if(pg){ location.href=pg; return; }
  if(await profileLib()) window.FFProfile.open(sb, uid||user.id, o); }

/* 게임 사이트(허브가 아닌 페이지)에는 계정 버튼 옆에 '← 허브' 버튼을 붙여요. 빼고 싶으면 자리에 data-ff-nohub */
var HUB=BASE, HUBSITE='https://frenchfries777.com/', onHub=/\/hub\//.test(location.pathname||'') || location.href.indexOf(HUB)===0 && !/\/(stickseum|crownenvoy|beaconfall|isleport|vowkeep|dummyparty|tumblecrown|educations|tools)\//i.test(location.pathname||''), SETURL='https://frenchfries777.com/settings/';
/* '← 허브' 버튼: 무조건 허브가 아니라, 이 창을 열기 전에 있던 사이트(games·educations·tools·hub)의 첫 화면으로 가요. 모르면 이 페이지가 속한 사이트로 가요. */
function siteOf(u){ try{ var x=new URL(u, location.href); if(x.origin!==location.origin) return ''; var m=x.pathname.split('/')[1], s=window.FF_NAV&&FF_NAV.get(m); return s&&s.main?s.id:''; }catch(e){ return ''; } }      /* 사이트 목록은 ff-lang.js 의 FF_NAV */
function backSite(){ var own=siteOf(location.href)||'games', from=siteOf(document.referrer); return from||own; }
function hubLink(s){ if(onHub||s.hasAttribute('data-ff-nohub')) return ''; var k=backSite(); return '<a class="ffa-hub" href="'+esc('https://frenchfries777.com/'+k+'/')+'" title="'+esc(T.hubT)+'" aria-label="'+esc(T.hubT)+'">\u2190<span class="t">'+esc(T.hub)+'</span></a>'; }
/* 계정 버튼 옆 사진: 허브에서 고른 프로필 사진(ff_avatar), 없으면 기본 "내 계정" 아이콘 */
var avPick=null, avFor=null, avGame=null;
function avSrc(){ return avPick&&/^[a-z0-9_-]{1,30}$/i.test(avPick)?BASE+'avatars/'+avPick+(/^(stk|ce|bf|ip|dp|vk)_/.test(avPick)?'.png':'.svg'):(avGame||BASE+'hubicons/account.svg?v=20261103a'); }
/* no profile photo picked: show the game character, as the profile card does */
function loadAvGame(){ if(avPick||avGame||!sb||!user) return; var id=user.id; profileLib().then(function(ok){ if(!ok||!window.FFProfile.avatarDataUrl||avPick||!user||user.id!==id) return; window.FFProfile.avatarDataUrl(sb,id).then(function(u){ if(u&&!avPick&&user&&user.id===id){ avGame=u; paint(); } }); }); }
function loadAv(){ if(!sb||!user||avFor===user.id) return; var id=user.id; avFor=id; avPick=null; avGame=null;
  Promise.resolve(sb.from('ff_avatar').select('pick').eq('user_id',id).limit(1)).then(function(r){ var p=r&&!r.error&&r.data&&r.data[0]&&r.data[0].pick||null; if(p&&/^stk_.+$/.test(p)){ Promise.resolve(sb.from('profiles').select('stats').eq('id',id).single()).then(function(q){ var st=q&&q.data&&q.data.stats||{}, c=p.slice(4); if(user&&user.id===id){ if(st.sk&&st.sk.indexOf(c)>=0){ avPick=p; paint(); } else loadAvGame(); } },function(){ loadAvGame(); }); } else if(p){ avPick=p; paint(); } else loadAvGame(); },function(){ loadAvGame(); }); }
/* the profile card tells the account button the moment a photo is picked */
window.addEventListener('ff-avatar',function(e){ if(!user) return; avPick=(e&&e.detail&&e.detail.pick)||null; avGame=null; paint(); if(!avPick) loadAvGame(); });
/* 손님 이름: 로그인하지 않은 사람이 쓰는 이름이에요. 이 브라우저에 저장하고(ff.guestname), 로그인하면 계정 닉네임이 우선이에요 */
var GNK='ff.guestname', gnMem='';
function gnClean(v){ return String(v==null?'':v).replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,15); }
function gnGet(){ var v=''; try{ v=gnClean(localStorage.getItem(GNK)); }catch(e){} if(v) return v; if(gnMem) return gnMem;
  v='게스트'+String(Math.floor(Math.random()*1000000)).padStart(6,'0'); gnMem=v; try{ localStorage.setItem(GNK,v); }catch(e){} return v; }
function gnSet(v){ v=gnClean(v); if(!v) return false; gnMem=v; try{ localStorage.setItem(GNK,v); }catch(e){}
  try{ window.dispatchEvent(new CustomEvent('ff-guestname',{detail:{name:v}})); }catch(e){} try{ paint(); }catch(e){} return true; }
window.addEventListener('storage',function(e){ if(e.key===GNK){ gnMem=''; try{ paint(); }catch(x){} } });
var GNT={ko:{t:'게스트 이름',p:'로그인하지 않고 할 때 쓰는 이름이에요. 이 브라우저에 저장돼요.',save:'저장',cancel:'닫기',tip:'게스트 이름 바꾸기',bad:'이름을 적어 주세요.'},
  en:{t:'Guest name',p:'The name you use without logging in. It is saved in this browser.',save:'Save',cancel:'Close',tip:'Change guest name',bad:'Please enter a name.'}};
function openGuestName(){ if(user) return; var old=document.getElementById('ffaGN'); if(old) old.remove(); var L=GNT[lang()]||GNT.en;
  var el=document.createElement('div'); el.id='ffaGN'; el.setAttribute('data-notr','');
  el.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:var(--ffw-ov,rgba(5,6,10,.72));backdrop-filter:blur(4px)';
  el.innerHTML='<div style="width:100%;max-width:360px;box-sizing:border-box;background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:18px;padding:22px;font:15px/1.5 system-ui,sans-serif">'+
    '<b style="font-size:18px">'+esc(L.t)+'</b><p style="margin:8px 0 12px;color:var(--ffw-dim,#9a9a9a);font-size:13px">'+esc(L.p)+'</p>'+
    '<input maxlength="15" autocomplete="off" spellcheck="false" style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:inherit;font:inherit">'+
    '<div class="m" style="min-height:20px;margin:6px 0 0;font-size:13px;color:#ff8a80"></div>'+
    '<div style="display:flex;gap:8px;margin-top:6px"><button type="button" class="c" style="flex:0 0 80px;padding:10px;border-radius:12px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:inherit;font:700 14px inherit;cursor:pointer">'+esc(L.cancel)+'</button>'+
    '<button type="button" class="g" style="flex:1;padding:10px;border-radius:12px;border:0;background:linear-gradient(90deg,#ffd54a,#b8923a);color:var(--ffw-gt,#1c1405);font:700 14px inherit;cursor:pointer">'+esc(L.save)+'</button></div></div>';
  document.body.appendChild(el); var inp=el.querySelector('input'), m=el.querySelector('.m'); inp.value=gnGet();
  var close=function(){ el.remove(); }, go=function(){ if(gnSet(inp.value)) close(); else m.textContent=L.bad; };
  el.querySelector('.c').onclick=close; el.querySelector('.g').onclick=go; el.addEventListener('click',function(e){ if(e.target===el) close(); });
  inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); go(); } else if(e.key==='Escape') close(); }; setTimeout(function(){ try{ inp.focus(); inp.select(); }catch(e){} },30); }
function paint(){
  css(); loadAv(); var slots=document.querySelectorAll('[data-ff-account]');
  for(var i=0;i<slots.length;i++){
    var s=slots[i]; s.setAttribute('data-notr','');
    if(!user){ s.innerHTML=hubLink(s)+'<span class="ffa-wrap"><button type="button" class="ffa-btn"><img class="ffa-ic" src="https://frenchfries777.com/games/hubicons/account.svg?v=20261103a" alt="" width="20" height="20" draggable="false"> '+esc(T.login)+'</button><button type="button" class="ffa-gn" aria-label="'+esc((GNT[lang()]||GNT.en).tip)+'" title="'+esc((GNT[lang()]||GNT.en).tip+': '+gnGet())+'">✎</button></span>'; s.querySelector('button').onclick=function(){ openLogin(); }; s.querySelector('.ffa-gn').onclick=function(e){ e.stopPropagation(); openGuestName(); }; continue; }
    s.innerHTML=hubLink(s)+'<span class="ffa-wrap"><button type="button" class="ffa-chip" aria-haspopup="true"><img class="ffa-ic ffa-av" src="'+esc(avSrc())+'" alt="" width="20" height="20" draggable="false"> <span>'+esc(fmt(T.hi,nick()))+'</span><i class="ffa-badge" style="display:none;font-style:normal"></i><i class="ffa-badge ffa-nb ffa-nbc" style="display:none;font-style:normal"></i> ▾</button>'+
      '<span class="ffa-menu" role="menu"><button type="button" data-a="friends">'+esc(F.friends)+'<span class="ffa-badge" style="display:none"></span></button><button type="button" data-a="card">'+esc(T.card)+'</button><button type="button" data-a="ach">'+esc(T.ach||ACHL[lang()]||'🏆 Achievements')+'</button><button type="button" data-a="acct">'+esc(AL().menu)+'</button><button type="button" data-a="notes" class="ffa-ph">🔔 '+esc(N.bell)+'<span class="ffa-badge ffa-nb" style="display:none"></span></button><button type="button" data-a="set" class="ffa-ph">'+esc('⚙️ '+S_.set)+'</button><button type="button" data-a="out">'+esc(T.logout)+'</button></span></span>';
    (function(s){ var menu=s.querySelector('.ffa-menu');
      s.querySelector('.ffa-chip').onclick=function(e){ e.stopPropagation(); var open=menu.style.display==='block'; closeMenus(); menu.style.display=open?'none':'block'; };
      menu.querySelector('[data-a=friends]').onclick=function(){ closeMenus(); openFriends(); };
      menu.querySelector('[data-a=card]').onclick=function(){ closeMenus(); openProfile(); };
      menu.querySelector('[data-a=ach]').onclick=function(){ closeMenus(); try{ if(typeof window.ffOpenAch==='function') window.ffOpenAch(); else openProfile(null,{openAch:true}); }catch(e){} };   // 게임이 window.ffOpenAch를 정하면 그 게임의 도전과제 창, 아니면 프로필 카드의 도전과제 창이 열려요
      menu.querySelector('[data-a=acct]').onclick=function(){ closeMenus(); location.href='https://frenchfries777.com/profile/'; };
      menu.querySelector('[data-a=set]').onclick=function(){ closeMenus(); location.href=SETURL; };
      menu.querySelector('[data-a=notes]').onclick=function(e){ e.stopPropagation(); closeMenus(); var w=s.querySelector('.ffa-wrap'), pn=w&&w.querySelector('.ffa-notes'); if(!pn) return; pn.style.display='block'; paintNotes(pn); markRead(); };
      menu.querySelector('[data-a=out]').onclick=function(){ closeMenus(); signOut(); };
      chipBorder(s);
    })(s);
  }
  if(typeof badge==='function') try{ badge(); }catch(e){}
  if(typeof socialPaint==='function') try{ socialPaint(); }catch(e){}
  try{ setPaint(); }catch(e){}
  try{ votePaint(); }catch(e){}
}
function closeMenus(){ var ms=document.querySelectorAll('.ffa-menu,.ffa-notes'); for(var i=0;i<ms.length;i++) ms[i].style.display='none'; }
document.addEventListener('click', closeMenus);
document.addEventListener('keydown', function(e){ if(e.key==='Escape'){ closeMenus(); closeAcct(); } });

/* ---- my account: nickname, login ID, password (same stored-password option as the games: localStorage arenaClashPw / arenaClashPwOpt) ---- */
var ALT={
 ko:{menu:'👤 내 계정',title:'내 계정',show:'비밀번호 보기',nick:'닉네임 (최대 15자)',id:'아이디 (영문/숫자, 3~16자)',save:'저장',saved:'저장했어요.',same:'바뀐 게 없어요.',
     pwT:'비밀번호',pwNone:'이 기기에는 저장된 비밀번호가 없어요. 다시 로그인하면 저장돼요.',view:'보기',hide:'숨기기',copy:'복사',copied:'복사했어요.',
     newPw:'새 비밀번호 (10~72자, 영문+숫자)',chg:'비밀번호 변경',keep:'이 기기에 비밀번호 기억하기',keepN:'서버에는 비밀번호가 저장되지 않아요(볼 수 없음). 이 기기의 브라우저에만 저장돼요.',
     badNick:'닉네임을 입력해 주세요.',badPw:'비밀번호는 10~72자이고 영문과 숫자를 모두 넣어 주세요.',idDone:'아이디를 바꿨어요. 다음부터 새 아이디로 로그인해요.',pwDone:'비밀번호를 바꿨어요.',err:'처리하지 못했어요. 잠시 뒤 다시 해 주세요.',idNote:'아이디를 바꾸면 모든 게임에서 새 아이디로 로그인해요.'},
 en:{menu:'👤 My account',title:'My account',show:'Show password',nick:'Nickname (up to 15)',id:'Username (letters/numbers, 3–16)',save:'Save',saved:'Saved.',same:'Nothing changed.',
     pwT:'Password',pwNone:'No password is stored on this device. Log in again to store it.',view:'Show',hide:'Hide',copy:'Copy',copied:'Copied.',
     newPw:'New password (10–72, letters + numbers)',chg:'Change password',keep:'Remember my password on this device',keepN:'The server never stores a readable password. It is kept only in this browser.',
     badNick:'Type a nickname.',badPw:'Use 10–72 characters with letters and numbers.',idDone:'Username changed. Use the new one next time.',pwDone:'Password changed.',err:'Something went wrong. Try again soon.',idNote:'The new username works in every game.'},
 es:{menu:'👤 Mi cuenta',title:'Mi cuenta',show:'Mostrar contraseña',nick:'Apodo (máx. 15)',id:'Usuario (letras/números, 3–16)',save:'Guardar',saved:'Guardado.',same:'Sin cambios.',
     pwT:'Contraseña',pwNone:'No hay contraseña guardada en este dispositivo. Inicia sesión de nuevo para guardarla.',view:'Ver',hide:'Ocultar',copy:'Copiar',copied:'Copiado.',
     newPw:'Nueva contraseña (10–72, letras + números)',chg:'Cambiar contraseña',keep:'Recordar mi contraseña en este dispositivo',keepN:'El servidor nunca guarda una contraseña legible. Solo se guarda en este navegador.',
     badNick:'Escribe un apodo.',badPw:'La contraseña debe tener 6–72 caracteres.',idDone:'Usuario cambiado. Usa el nuevo la próxima vez.',pwDone:'Contraseña cambiada.',err:'Algo salió mal. Inténtalo de nuevo.',idNote:'El nuevo usuario sirve en todos los juegos.'},
 fr:{menu:'👤 Mon compte',title:'Mon compte',show:'Afficher le mot de passe',nick:'Pseudo (15 max)',id:'Identifiant (lettres/chiffres, 3–16)',save:'Enregistrer',saved:'Enregistré.',same:'Rien n\'a changé.',
     pwT:'Mot de passe',pwNone:'Aucun mot de passe enregistré sur cet appareil. Reconnectez-vous pour l\'enregistrer.',view:'Voir',hide:'Masquer',copy:'Copier',copied:'Copié.',
     newPw:'Nouveau mot de passe (10–72, lettres + chiffres)',chg:'Changer le mot de passe',keep:'Retenir mon mot de passe sur cet appareil',keepN:'Le serveur ne garde jamais de mot de passe lisible. Il reste seulement dans ce navigateur.',
     badNick:'Saisissez un pseudo.',badPw:'Le mot de passe doit faire 6–72 caractères.',idDone:'Identifiant changé. Utilisez le nouveau la prochaine fois.',pwDone:'Mot de passe changé.',err:'Une erreur est survenue. Réessayez.',idNote:'Le nouvel identifiant fonctionne dans tous les jeux.'},
 de:{menu:'👤 Mein Konto',title:'Mein Konto',show:'Passwort anzeigen',nick:'Spitzname (max. 15)',id:'Benutzername (Buchstaben/Zahlen, 3–16)',save:'Speichern',saved:'Gespeichert.',same:'Nichts geändert.',
     pwT:'Passwort',pwNone:'Auf diesem Gerät ist kein Passwort gespeichert. Melde dich neu an, um es zu speichern.',view:'Anzeigen',hide:'Verbergen',copy:'Kopieren',copied:'Kopiert.',
     newPw:'Neues Passwort (10–72, Buchstaben + Zahlen)',chg:'Passwort ändern',keep:'Passwort auf diesem Gerät merken',keepN:'Der Server speichert nie ein lesbares Passwort. Es bleibt nur in diesem Browser.',
     badNick:'Gib einen Spitznamen ein.',badPw:'Das Passwort braucht 6–72 Zeichen.',idDone:'Benutzername geändert. Nutze beim nächsten Mal den neuen.',pwDone:'Passwort geändert.',err:'Etwas ist schiefgelaufen. Versuch es gleich nochmal.',idNote:'Der neue Benutzername gilt in allen Spielen.'},
 ja:{menu:'👤 マイアカウント',title:'マイアカウント',show:'パスワードを表示',nick:'ニックネーム(15文字まで)',id:'ユーザーID(英数字、3〜16文字)',save:'保存',saved:'保存しました。',same:'変更はありません。',
     pwT:'パスワード',pwNone:'この端末には保存されたパスワードがありません。もう一度ログインすると保存されます。',view:'表示',hide:'隠す',copy:'コピー',copied:'コピーしました。',
     newPw:'新しいパスワード(10〜72文字、英字+数字)',chg:'パスワードを変更',keep:'この端末にパスワードを記憶する',keepN:'サーバーは読めるパスワードを保存しません。このブラウザにだけ保存されます。',
     badNick:'ニックネームを入力してください。',badPw:'パスワードは6〜72文字にしてください。',idDone:'IDを変更しました。次回から新しいIDでログインします。',pwDone:'パスワードを変更しました。',err:'失敗しました。しばらくしてからもう一度お試しください。',idNote:'新しいIDはすべてのゲームで使えます。'},
 zh:{"menu":"👤 我的账号","title":"我的账号","show":"显示密码","nick":"昵称（最多15个字）","id":"用户名（字母/数字，3–16位）","save":"保存","saved":"已保存。","same":"没有任何更改。","pwT":"密码","pwNone":"此设备上没有保存的密码。重新登录后会保存。","view":"显示","hide":"隐藏","copy":"复制","copied":"已复制。","newPw":"新密码（10–72位，字母+数字）","chg":"修改密码","keep":"在此设备上记住密码","keepN":"服务器不会保存可读的密码，只保存在此浏览器中。","badNick":"请输入昵称。","badPw":"密码需为6–72位。","idDone":"用户名已更改。下次请使用新用户名登录。","pwDone":"密码已修改。","err":"出错了，请稍后再试。","idNote":"新用户名在所有游戏中都可使用。"},
 pt:{"menu":"👤 Minha conta","title":"Minha conta","show":"Mostrar senha","nick":"Apelido (até 15)","id":"Usuário (letras/números, 3–16)","save":"Salvar","saved":"Salvo.","same":"Nada mudou.","pwT":"Senha","pwNone":"Nenhuma senha salva neste dispositivo. Entre de novo para salvar.","view":"Mostrar","hide":"Ocultar","copy":"Copiar","copied":"Copiado.","newPw":"Nova senha (10–72, letras + números)","chg":"Alterar senha","keep":"Lembrar minha senha neste dispositivo","keepN":"O servidor nunca guarda uma senha legível. Ela fica só neste navegador.","badNick":"Digite um apelido.","badPw":"A senha deve ter de 6 a 72 caracteres.","idDone":"Usuário alterado. Use o novo da próxima vez.","pwDone":"Senha alterada.","err":"Algo deu errado. Tente de novo em breve.","idNote":"O novo usuário funciona em todos os jogos."},
 ru:{"menu":"👤 Мой аккаунт","title":"Мой аккаунт","show":"Показать пароль","nick":"Ник (до 15)","id":"Логин (буквы/цифры, 3–16)","save":"Сохранить","saved":"Сохранено.","same":"Ничего не изменилось.","pwT":"Пароль","pwNone":"На этом устройстве нет сохранённого пароля. Войдите снова, чтобы сохранить.","view":"Показать","hide":"Скрыть","copy":"Копировать","copied":"Скопировано.","newPw":"Новый пароль (10–72, буквы + цифры)","chg":"Сменить пароль","keep":"Запомнить пароль на этом устройстве","keepN":"Сервер не хранит пароль в читаемом виде. Он сохраняется только в этом браузере.","badNick":"Введите ник.","badPw":"Пароль должен быть от 6 до 72 символов.","idDone":"Логин изменён. В следующий раз используйте новый.","pwDone":"Пароль изменён.","err":"Что-то пошло не так. Попробуйте позже.","idNote":"Новый логин работает во всех играх."},
 tr:{"menu":"👤 Hesabım","title":"Hesabım","show":"Şifreyi göster","nick":"Takma ad (en fazla 15)","id":"Kullanıcı adı (harf/rakam, 3–16)","save":"Kaydet","saved":"Kaydedildi.","same":"Değişen bir şey yok.","pwT":"Şifre","pwNone":"Bu cihazda kayıtlı şifre yok. Kaydetmek için tekrar giriş yap.","view":"Göster","hide":"Gizle","copy":"Kopyala","copied":"Kopyalandı.","newPw":"Yeni şifre (10–72, harf + rakam)","chg":"Şifreyi değiştir","keep":"Şifremi bu cihazda hatırla","keepN":"Sunucu okunabilir şifre saklamaz. Yalnızca bu tarayıcıda tutulur.","badNick":"Bir takma ad yaz.","badPw":"Şifre 6–72 karakter olmalı.","idDone":"Kullanıcı adı değişti. Bir dahaki sefere yenisini kullan.","pwDone":"Şifre değiştirildi.","err":"Bir şeyler ters gitti. Birazdan tekrar dene.","idNote":"Yeni kullanıcı adı tüm oyunlarda geçerli."},
 it:{"menu":"👤 Il mio account","title":"Il mio account","show":"Mostra password","nick":"Nickname (max 15)","id":"Nome utente (lettere/numeri, 3–16)","save":"Salva","saved":"Salvato.","same":"Nessuna modifica.","pwT":"Password","pwNone":"Nessuna password salvata su questo dispositivo. Accedi di nuovo per salvarla.","view":"Mostra","hide":"Nascondi","copy":"Copia","copied":"Copiato.","newPw":"Nuova password (10–72, lettere + numeri)","chg":"Cambia password","keep":"Ricorda la password su questo dispositivo","keepN":"Il server non salva mai una password leggibile. Resta solo in questo browser.","badNick":"Scrivi un nickname.","badPw":"La password deve avere 6–72 caratteri.","idDone":"Nome utente cambiato. Usa quello nuovo la prossima volta.","pwDone":"Password cambiata.","err":"Qualcosa è andato storto. Riprova tra poco.","idNote":"Il nuovo nome utente funziona in ogni gioco."},
 pl:{"menu":"👤 Moje konto","title":"Moje konto","show":"Pokaż hasło","nick":"Pseudonim (do 15)","id":"Nazwa użytkownika (litery/cyfry, 3–16)","save":"Zapisz","saved":"Zapisano.","same":"Nic się nie zmieniło.","pwT":"Hasło","pwNone":"Na tym urządzeniu nie zapisano hasła. Zaloguj się ponownie, by je zapisać.","view":"Pokaż","hide":"Ukryj","copy":"Kopiuj","copied":"Skopiowano.","newPw":"Nowe hasło (10–72, litery + cyfry)","chg":"Zmień hasło","keep":"Zapamiętaj hasło na tym urządzeniu","keepN":"Serwer nigdy nie przechowuje czytelnego hasła. Jest tylko w tej przeglądarce.","badNick":"Wpisz pseudonim.","badPw":"Hasło musi mieć 6–72 znaki.","idDone":"Zmieniono nazwę użytkownika. Następnym razem użyj nowej.","pwDone":"Zmieniono hasło.","err":"Coś poszło nie tak. Spróbuj za chwilę.","idNote":"Nowa nazwa użytkownika działa w każdej grze."},
 ar:{"menu":"👤 حسابي","title":"حسابي","show":"إظهار كلمة المرور","nick":"الاسم المستعار (حتى 15)","id":"اسم المستخدم (حروف/أرقام، 3–16)","save":"حفظ","saved":"تم الحفظ.","same":"لم يتغير شيء.","pwT":"كلمة المرور","pwNone":"لا توجد كلمة مرور محفوظة على هذا الجهاز. سجّل الدخول مرة أخرى لحفظها.","view":"إظهار","hide":"إخفاء","copy":"نسخ","copied":"تم النسخ.","newPw":"كلمة مرور جديدة (10–72، حروف + أرقام)","chg":"تغيير كلمة المرور","keep":"تذكر كلمة المرور على هذا الجهاز","keepN":"لا يحفظ الخادم كلمة مرور مقروءة أبدًا. تبقى في هذا المتصفح فقط.","badNick":"اكتب اسمًا مستعارًا.","badPw":"يجب أن تكون كلمة المرور من 6 إلى 72 حرفًا.","idDone":"تم تغيير اسم المستخدم. استخدم الجديد في المرة القادمة.","pwDone":"تم تغيير كلمة المرور.","err":"حدث خطأ ما. حاول مرة أخرى قريبًا.","idNote":"اسم المستخدم الجديد يعمل في كل لعبة."},
 nw:{"menu":"👤 My personfile","title":"My personfile","show":"See thinkkey","nick":"Comradename (up to 15)","id":"Comradename (speakwrite/counts, 3–16)","save":"Truekeep","saved":"Truekept.","same":"Unthing rectified.","pwT":"Thinkkey","pwNone":"Unthinkkey is stored on this telescreen. Selfgive reto miniplenty it.","view":"See","hide":"Unsee","copy":"Doublewrite","copied":"Doublewrote.","newPw":"Plusnew thinkkey (10–72, speakwrite + counts)","chg":"Rectify thinkkey","keep":"Remember my thinkkey on this telescreen","keepN":"The server never stores a readable password. Only this browser knows. (And Big Brother.)","badNick":"Thing comradename.","badPw":"Thinkkey must be 6–72 comrades.","idDone":"Comradename rectified. Do plusnew one plusnow time.","pwDone":"Thinkkey rectified.","err":"Thing goed ungood. Redo plusnow.","idNote":"Plusnew comradename does in all joyduty."},
 gk:{"menu":"👤 나의 계좌","title":"나의 계좌","show":"쇼 통과 단어","nick":"별명 (위로 에게 15)","id":"사용자 이름 (편지들/숫자들, 3–16)","save":"구하다!","saved":"구원받은.","same":"아무것도 바뀐.","pwT":"통과 단어","pwNone":"아니요 통과 단어 이다 저장하했다 위에 이것 장치. 통나무 안에 다시 에게 저장하다 그것.","view":"쇼","hide":"숨다!","copy":"베끼다!","copied":"베껴진.","newPw":"새로운 통과 단어 (10–72, 편지들 + 숫자들)","chg":"잔돈 통과 단어","keep":"Remember 나의 통과 단어 위에 이것 장치","keepN":"그 섬기는 사람 절대 저장하다들 하나의 readable 통과 단어. 그것 이다 유지된 오직 안에 이것 훑어보는 사람.","badNick":"Type 하나의 별명.","badPw":"통과 단어 반드시 이다 6–72 성격들.","idDone":"사용자 이름 바뀐. 사용하다 그 새로운 하나 다음 시간.","pwDone":"통과 단어 바뀐.","err":"무언가 갔다 틀린. 시도하다 다시 곧.","idNote":"그 새로운 사용자 이름 작품들 안에 매 사냥감."}
};
function AL(){ var t=(typeof ALT!=='undefined'&&ALT)||null; return t?(t[lang()]||t.en):{menu:'⚙️',show:''}; }
function pwOn(){ try{ return localStorage.getItem('arenaClashPwOpt')==='1'; }catch(e){ return false; } }   /* 기본은 저장 안 함: 비밀번호를 기기에 그대로 적어 두지 않아요 (2026-11-20 보안) */
function pwGet(){ try{ var o=JSON.parse(localStorage.getItem('arenaClashPw')||'null'); return o&&o.p?o:null; }catch(e){ return null; } }
function pwSave(id,p){ if(!pwOn()) return; try{ localStorage.setItem('arenaClashPw',JSON.stringify({u:String(id||'').trim().toLowerCase(),p:p})); }catch(e){} }
function pwClear(){ try{ localStorage.removeItem('arenaClashPw'); }catch(e){} }
try{ if(!pwOn()) localStorage.removeItem('arenaClashPw'); }catch(e){}   /* 예전에 저장된 비밀번호도 지워요 */
/* per-account local settings: stored as <name>:<user id> so two accounts on one browser never share them. Logged out = the old plain <name> key. The first account to log in after this change adopts the old shared value (nothing is deleted). */
function userKey(base){
  if(!user) return base;
  var k=base+':'+user.id;
  try{ if(localStorage.getItem(k)==null){ var old=localStorage.getItem(base), flag=base+'.adopted'; if(old!=null&&!localStorage.getItem(flag)){ localStorage.setItem(k,old); localStorage.setItem(flag,user.id); } } }catch(e){}
  return k;
}
/* ---- developers: ff_devs (supabase-ff-dev.sql). 'owner' designates 'dev' accounts; both get a title badge ---- */
var DEVL={ko:{o:'총괄 개발자',d:'개발자',h:'개발자 지정',ph:'아이디 입력',add:'지정',del:'해제',none:'지정된 개발자가 없어요.',ok:'지정했어요.',rm:'해제했어요.',nouser:'그 아이디를 찾지 못했어요.',own:'이미 총괄 개발자예요.',err:'처리하지 못했어요. (SQL을 실행했는지 확인해 주세요)',note:'지정된 개발자는 다른 사람을 지정할 수 없어요.'},
 en:{o:'Lead Developer',d:'Developer',h:'Designate developers',ph:'Username',add:'Add',del:'Remove',none:'No developers yet.',ok:'Added.',rm:'Removed.',nouser:'No such username.',own:'Already the lead developer.',err:'Failed. (Was the SQL run?)',note:'Designated developers cannot designate others.'},
 es:{o:'Desarrollador jefe',d:'Desarrollador',h:'Designar desarrolladores',ph:'Usuario',add:'Añadir',del:'Quitar',none:'Aún no hay desarrolladores.',ok:'Añadido.',rm:'Quitado.',nouser:'Usuario no encontrado.',own:'Ya es el desarrollador jefe.',err:'Error. (¿Se ejecutó el SQL?)',note:'Los desarrolladores designados no pueden designar a otros.'},
 fr:{o:'Développeur en chef',d:'Développeur',h:'Désigner des développeurs',ph:'Identifiant',add:'Ajouter',del:'Retirer',none:'Aucun développeur.',ok:'Ajouté.',rm:'Retiré.',nouser:'Identifiant introuvable.',own:'Déjà développeur en chef.',err:'Échec. (Le SQL a-t-il été exécuté ?)',note:'Les développeurs désignés ne peuvent pas en désigner d’autres.'},
 de:{o:'Chefentwickler',d:'Entwickler',h:'Entwickler ernennen',ph:'Benutzername',add:'Hinzufügen',del:'Entfernen',none:'Noch keine Entwickler.',ok:'Hinzugefügt.',rm:'Entfernt.',nouser:'Benutzername nicht gefunden.',own:'Bereits Chefentwickler.',err:'Fehlgeschlagen. (SQL ausgeführt?)',note:'Ernannte Entwickler können keine weiteren ernennen.'},
 ja:{o:'総括開発者',d:'開発者',h:'開発者の指定',ph:'ユーザー名',add:'指定',del:'解除',none:'指定された開発者はいません。',ok:'指定しました。',rm:'解除しました。',nouser:'そのIDが見つかりません。',own:'すでに総括開発者です。',err:'失敗しました。(SQLを実行しましたか?)',note:'指定された開発者は他の人を指定できません。'},
 zh:{"o":"总开发者","d":"开发者","h":"指定开发者","ph":"用户名","add":"指定","del":"解除","none":"还没有指定的开发者。","ok":"已指定。","rm":"已解除。","nouser":"找不到该用户名。","own":"已经是总开发者了。","err":"操作失败。（请确认是否已运行 SQL）","note":"被指定的开发者不能再指定其他人。"},
 pt:{"o":"Desenvolvedor-chefe","d":"Desenvolvedor","h":"Designar desenvolvedores","ph":"Usuário","add":"Adicionar","del":"Remover","none":"Nenhum desenvolvedor ainda.","ok":"Adicionado.","rm":"Removido.","nouser":"Usuário não encontrado.","own":"Já é o desenvolvedor-chefe.","err":"Falhou. (O SQL foi executado?)","note":"Desenvolvedores designados não podem designar outros."},
 ru:{"o":"Главный разработчик","d":"Разработчик","h":"Назначить разработчиков","ph":"Логин","add":"Назначить","del":"Снять","none":"Разработчиков пока нет.","ok":"Назначен.","rm":"Снят.","nouser":"Такой логин не найден.","own":"Уже главный разработчик.","err":"Ошибка. (SQL был запущен?)","note":"Назначенные разработчики не могут назначать других."},
 tr:{"o":"Baş geliştirici","d":"Geliştirici","h":"Geliştirici ata","ph":"Kullanıcı adı","add":"Ata","del":"Kaldır","none":"Henüz geliştirici yok.","ok":"Atandı.","rm":"Kaldırıldı.","nouser":"Böyle bir kullanıcı adı yok.","own":"Zaten baş geliştirici.","err":"Başarısız. (SQL çalıştırıldı mı?)","note":"Atanan geliştiriciler başkalarını atayamaz."},
 it:{"o":"Sviluppatore principale","d":"Sviluppatore","h":"Nomina sviluppatori","ph":"Nome utente","add":"Aggiungi","del":"Rimuovi","none":"Ancora nessuno sviluppatore.","ok":"Aggiunto.","rm":"Rimosso.","nouser":"Nome utente inesistente.","own":"È già lo sviluppatore principale.","err":"Non riuscito. (È stato eseguito l'SQL?)","note":"Gli sviluppatori nominati non possono nominarne altri."},
 pl:{"o":"Główny deweloper","d":"Deweloper","h":"Wyznacz deweloperów","ph":"Nazwa użytkownika","add":"Dodaj","del":"Usuń","none":"Brak deweloperów.","ok":"Dodano.","rm":"Usunięto.","nouser":"Nie ma takiej nazwy użytkownika.","own":"To już główny deweloper.","err":"Nie udało się. (Czy uruchomiono SQL?)","note":"Wyznaczeni deweloperzy nie mogą wyznaczać innych."},
 ar:{"o":"المطور الرئيسي","d":"مطوّر","h":"تعيين المطورين","ph":"اسم المستخدم","add":"إضافة","del":"إزالة","none":"لا يوجد مطورون بعد.","ok":"تمت الإضافة.","rm":"تمت الإزالة.","nouser":"لا يوجد اسم مستخدم كهذا.","own":"إنه المطور الرئيسي بالفعل.","err":"فشل. (هل تم تشغيل SQL؟)","note":"لا يمكن للمطورين المعيّنين تعيين غيرهم."},
 nw:{"o":"Lead Inner party","d":"Inner party","h":"Designate inner party","ph":"Comradename","add":"Plus","del":"Unplus","none":"Uninner party yet.","ok":"Plussed.","rm":"Unplussed.","nouser":"Unsuch comradename.","own":"Beforewise lead inner party.","err":"Ungooded. (Was SQL speedgo?)","note":"Designated inner party uncan designate unsame comrades."},
 gk:{"o":"Lead 현상액","d":"현상액","h":"Designate 현상액들","ph":"사용자 이름","add":"더하다!","del":"제거하다!","none":"아니요 현상액들 아직.","ok":"더해진.","rm":"제거하했다.","nouser":"아니요 such 사용자 이름.","own":"이미 그 lead 현상액.","err":"실패한. (였다 그 SQL 달리다?)","note":"Designated 현상액들 깡통 아니다 designate 다른 것들."}};
var devMap=null;
function DL(){ return DEVL[lang()]||DEVL.en; }
async function loadDevs(force){ if(devMap&&!force) return devMap; devMap={}; if(!sb) return devMap;
  try{ var r=await sb.from('ff_devs').select('user_id,role'); ((r&&r.data)||[]).forEach(function(x){ devMap[x.user_id]=x.role; }); }catch(e){} return devMap; }
function devRole(id){ return (devMap&&devMap[id])||null; }
function devBadge(id){ var r=devRole(id); if(!r) return ''; var L=DL();
  return ' <span class="ffdev" data-notr style="font-size:11.5px;font-weight:700;color:'+(r==='owner'?'#ffe08a':'#9fd0ff')+';background:'+(r==='owner'?'rgba(217,180,95,.16)':'rgba(90,160,255,.16)')+';border:1px solid '+(r==='owner'?'rgba(217,180,95,.5)':'rgba(90,160,255,.45)')+';border-radius:99px;padding:1px 7px;white-space:nowrap">'+(r==='owner'?'👑 '+esc(L.o):'🛠️ '+esc(L.d))+'</span>'; }
async function devPanel(el,say){ var L=DL(), box=el.querySelector('#aDevBox'); if(!box) return; await loadDevs(true);
  if(devRole(user.id)!=='owner') { box.innerHTML=''; return; }
  var ids=Object.keys(devMap).filter(function(i){ return devMap[i]==='dev'; }), nm={};
  if(ids.length){ try{ var r=await sb.from('profiles').select('id,username,display_name').in('id',ids); ((r&&r.data)||[]).forEach(function(p){ nm[p.id]=p.username; }); }catch(e){} }
  box.innerHTML='<h4>'+esc(L.h)+'</h4><input type="text" id="aDevId" maxlength="16" autocapitalize="off" spellcheck="false" placeholder="'+esc(L.ph)+'"><button type="button" class="ffa-btn" id="aDevGo">'+esc(L.add)+'</button><div class="m" id="aDevM"></div><p>'+esc(L.note)+'</p>'+
   '<div id="aDevList">'+(ids.length?ids.map(function(i){ return '<div class="row" style="align-items:center;margin-bottom:6px"><span style="flex:1;font-size:14px">🛠️ '+esc(nm[i]||'???')+'</span><button type="button" class="ffa-btn" data-u="'+esc(nm[i]||'')+'" data-i="'+esc(i)+'" style="flex:0 0 auto">'+esc(L.del)+'</button></div>'; }).join(''):'<p>'+esc(L.none)+'</p>')+'</div>';
  async function run(u,on){ if(!u) return; var r=await sb.rpc('ff_dev_set',{p_username:u,p_on:on}), v=r&&r.data;
    if(r.error||(v!=='ok'&&v!=='nouser'&&v!=='owner')) return say('aDevM',L.err);
    if(v==='nouser') return say('aDevM',L.nouser); if(v==='owner') return say('aDevM',L.own);
    await devPanel(el,say); say('aDevM',on?L.ok:L.rm,true); }
  box.querySelector('#aDevGo').onclick=function(){ run(box.querySelector('#aDevId').value.trim(),true); };
  async function unset(id){ var r=await sb.rpc('ff_dev_unset',{p_id:id}); if(r.error||!r.data||r.data!=='ok') return say('aDevM',L.err); await devPanel(el,say); say('aDevM',L.rm,true); }
  box.querySelectorAll('[data-u]').forEach(function(b){ b.onclick=function(){ if(b.dataset.u) run(b.dataset.u,false); else unset(b.dataset.i); }; });
}

function closeAcct(){ var el=document.getElementById('ffaAcct'); if(el) el.style.display='none'; }
function openAcct(host){
  if(!user) return openLogin(); if(!sb) return;
  css(); var A=AL(), el=document.getElementById('ffaAcct'); if(el) el.remove();
  el=document.createElement('div'); el.id='ffaAcct'; el.setAttribute('data-notr',''); if(host) el.className='inl';
  el.style.cssText=host?'font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif':'position:fixed;inset:0;z-index:2147482500;background:var(--ffw-ov,rgba(5,6,10,.72));display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif;overflow:auto';
  el.innerHTML='<style>#ffaAcct .b{width:100%;max-width:380px;max-height:100%;overflow:auto;background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:16px;padding:22px;color:var(--ffw-tx,#ece6d8);box-shadow:0 20px 50px rgba(0,0,0,.5)}'+
   '#ffaAcct h3{margin:0 0 12px;font-size:19px}#ffaAcct h4{margin:16px 0 8px;font-size:14px;color:var(--fry,#d9b45f)}#ffaAcct p{margin:0 0 8px;color:var(--ffw-dim,#a39c8c);font-size:12.5px;line-height:1.5}'+
   '#ffaAcct input[type=text],#ffaAcct input[type=password]{display:block;width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px 12px;border-radius:9px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:inherit;font-size:16px}'+
   '#ffaAcct input:focus{outline:none;border-color:var(--fry,#d9b45f)}#ffaAcct .row{display:flex;gap:6px}#ffaAcct .row .ffa-btn{flex:1;justify-content:center;padding:9px}'+
   '#ffaAcct .m{min-height:18px;font-size:13px;color:var(--ffw-err,#ff9b7a);margin:8px 0 0}#ffaAcct .m.ok{color:var(--ffw-ok,#7ddc8a)}#ffaAcct .x{float:right;background:none;border:0;color:var(--ffw-dim,#a39c8c);font-size:20px;cursor:pointer;line-height:1}'+
   '#ffaAcct.inl .b{max-width:none;max-height:none;overflow:visible;background:none;border:0;box-shadow:none;padding:0;color:inherit}#ffaAcct.inl .x,#ffaAcct.inl h3{display:none}#ffaAcct.inl h4:first-of-type{margin-top:0}'+
   '#ffaAcct .pv{font-family:ui-monospace,monospace;background:var(--ffw-in,#0e0e0e);border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;padding:10px 12px;margin-bottom:8px;word-break:break-all;font-size:15px}'+
   '#ffaAcct label.k{display:flex;gap:8px;align-items:center;font-size:13.5px;margin:10px 0 4px}</style>'+
   '<div class="b"><button type="button" class="x" aria-label="'+esc(T.close)+'">×</button><h3>'+esc(A.title)+'</h3>'+
   '<h4>'+esc(A.nick.replace(/\s*\(.*$/,''))+'</h4>'+(editOk?'<input type="text" id="aNick" maxlength="15" placeholder="'+esc(A.nick)+'"><button type="button" class="ffa-btn" id="aNickGo">'+esc(A.save)+'</button><div class="m" id="aNickM"></div>':hubNote())+
   (isIdAcct(user)?'<h4>'+esc(CUR().t)+'</h4><input type="password" id="aCur" autocomplete="current-password" placeholder="'+esc(CUR().ph)+'"><div class="m" id="aCurM"></div>':'')+
   '<h4>'+esc(A.id.replace(/\s*\(.*$/,''))+'</h4><input type="text" id="aId" maxlength="16" autocapitalize="off" spellcheck="false" placeholder="'+esc(A.id)+'"><p>'+esc(A.idNote)+'</p><button type="button" class="ffa-btn" id="aIdGo">'+esc(A.save)+'</button><div class="m" id="aIdM"></div>'+
   '<h4>'+esc(A.pwT)+'</h4><div id="aPwBox"></div>'+
   '<div class="pwr"><input type="password" id="aNew" autocomplete="new-password" placeholder="'+esc(A.newPw)+'"><button type="button" class="eye" aria-label="'+esc(A.show)+'">👁</button></div><button type="button" class="ffa-btn" id="aPwGo">'+esc(A.chg)+'</button><div class="m" id="aPwM"></div>'+
   '<label class="k"><input type="checkbox" id="aKeep"> '+esc(A.keep)+'</label><p>'+esc(A.keepN)+'</p><div id="aDevBox"></div></div>';
  (host||document.body).appendChild(el);
  var $=function(i){ return el.querySelector('#'+i); }, curId=(prof&&prof.username)||String(user.email||'').split('@')[0];
  function say(i,t,ok){ var m=$(i); m.textContent=t; m.className='m'+(ok?' ok':''); }
  if($('aNick')) $('aNick').value=(prof&&prof.display_name)||''; $('aId').value=curId; $('aKeep').checked=pwOn();
  if(!host) el.addEventListener('click',function(e){ if(e.target===el) closeAcct(); }); el.querySelector('.x').onclick=closeAcct;
  el.querySelector('.eye').onclick=function(){ var i=$('aNew'); i.type=i.type==='password'?'text':'password'; };
  function pwBox(){ var o=pwGet(), b=$('aPwBox'), shown=false;
    if(!o){ b.innerHTML='<p>'+esc(A.pwNone)+'</p>'; return; }
    b.innerHTML='<div class="pv"></div><div class="row"><button type="button" class="ffa-btn" data-k="v"></button><button type="button" class="ffa-btn" data-k="c">'+esc(A.copy)+'</button></div>';
    var pv=b.querySelector('.pv'), vb=b.querySelector('[data-k=v]');
    function draw(){ pv.textContent=shown?o.p:'•'.repeat(Math.min(o.p.length,16)); vb.textContent=shown?A.hide:A.view; }
    vb.onclick=function(){ shown=!shown; draw(); };
    b.querySelector('[data-k=c]').onclick=function(){ var done=function(){ say('aPwM',A.copied,true); };
      try{ navigator.clipboard.writeText(o.p).then(done,function(){ shown=true; draw(); }); }catch(e){ shown=true; draw(); } };
    draw(); }
  pwBox(); devPanel(el,say);
  if(!isIdAcct(user)){ var pb=$('aPwBox'); pb.innerHTML='<p>'+esc(OA().pwSoc)+'</p>'; ['aNew','aPwGo','aPwM','aKeep'].forEach(function(i){ var x=$(i); x=i==='aNew'?x.parentNode:(i==='aKeep'?x.parentNode:x); x.style.display='none'; var nx=x.nextElementSibling; if(i==='aKeep'&&nx) nx.style.display='none'; }); }
  $('aKeep').onchange=function(){ try{ localStorage.setItem('arenaClashPwOpt',this.checked?'1':'0'); }catch(e){} if(!this.checked){ pwClear(); pwBox(); } };
  if($('aNickGo')) $('aNickGo').onclick=async function(){ var n=$('aNick').value.trim().slice(0,15); if(!n) return say('aNickM',A.badNick);
    if(n===((prof&&prof.display_name)||'')) return say('aNickM',A.same,true);
    var r=await setNick(n); say('aNickM',r&&r.ok?A.saved:A.err,r&&r.ok); };
  $('aIdGo').onclick=async function(){ var id=$('aId').value.trim(), m='aIdM';
    if(!/^[a-zA-Z0-9_]{3,16}$/.test(id)) return say(m,T.badId);
    if(id.toLowerCase()===String(curId).toLowerCase() && id===curId) return say(m,A.same,true);
    this.disabled=true;
    try{
      var ra=await reauth(); if(ra) return say(m,ra);
      var up=await sb.from('profiles').update({username:id}).eq('id',user.id);
      if(up.error) return say(m,/duplicate|unique|23505/i.test(JSON.stringify(up.error))?T.taken:A.err);
      var ch=isIdAcct(user)?await sb.auth.updateUser({email:emailFor(id)}):{};   // GitHub/Google accounts keep their real e-mail
      if(ch&&ch.error){ await sb.from('profiles').update({username:curId}).eq('id',user.id);
        return say(m,/already|registered|exists/i.test(ch.error.message||'')?T.taken:A.err); }
      var o=pwGet(); if(o) pwSave(id,o.p);
      prof=Object.assign({},prof||{},{username:id}); curId=id; paint(); say(m,A.idDone,true);
    }catch(e){ say(m,A.err); } finally{ this.disabled=false; } };
  $('aPwGo').onclick=async function(){ var p=$('aNew').value;
    if(pwWeak(p,curId)) return say('aPwM',pwWeakMsg());
    this.disabled=true;
    try{ var ra=await reauth(); if(ra) return say('aPwM',ra);
      var r=await sb.auth.updateUser({password:p});
      if(r.error) return say('aPwM',A.err);
      try{ await sb.auth.signOut({scope:'others'}); }catch(e){}   /* 비밀번호를 바꾸면 다른 기기의 로그인은 모두 끊어요 */
      pwSave(curId,p); $('aNew').value=''; pwBox(); say('aPwM',A.pwDone,true);
    }catch(e){ say('aPwM',A.err); } finally{ this.disabled=false; } };
}

/* ---- friends: the same friendships table as the games, so a friend made here is a friend inside every game ----
   (requests nobody answered within 3 hours run out, like in Stickseum: expire_requests() in supabase-request-expiry.sql) */
var FL={
 ko:{friends:'👥 친구',ftitle:'친구',fnote:'여기서 맺은 친구는 게임 안에서도 친구예요.',search:'닉네임으로 친구 찾기',add:'친구 요청',sent:'요청 보냄',isFriend:'친구',
     accept:'수락',decline:'거절',cancel:'취소',remove:'삭제',sure:'정말 삭제?',inc:'받은 요청',out:'보낸 요청',list:'친구 목록',
     empty:'아직 친구가 없어요. 닉네임으로 찾아보세요.',none:'그 닉네임을 가진 사람이 없어요.',short:'두 글자 이상 입력해 주세요.',
     needNick:'친구가 나를 찾을 수 있게 닉네임을 정해 주세요.',nickPh:'닉네임 (최대 15자)',save:'저장',err:'처리하지 못했어요. 잠시 뒤 다시 해 주세요.',
     toast:'{0}님이 친구 요청을 보냈어요',view:'보기',card:'프로필',playing:'🟢 {0} 하는 중',ago:'{0} · {1} 전',mn:'{0}분',hr:'{0}시간',dy:'{0}일',now:'방금'},
 en:{friends:'👥 Friends',ftitle:'Friends',fnote:'Friends you make here are friends in every game too.',search:'Find friends by nickname',add:'Add friend',sent:'Request sent',isFriend:'Friend',
     accept:'Accept',decline:'Decline',cancel:'Cancel',remove:'Remove',sure:'Remove?',inc:'Requests for you',out:'Sent requests',list:'Friends',
     empty:'No friends yet. Search by nickname.',none:'Nobody has that nickname.',short:'Type at least two characters.',
     needNick:'Pick a nickname so friends can find you.',nickPh:'Nickname (up to 15)',save:'Save',err:'Something went wrong. Try again soon.',
     toast:'{0} sent you a friend request',view:'View',card:'Profile',playing:'🟢 Playing {0}',ago:'{0} · {1} ago',mn:'{0}m',hr:'{0}h',dy:'{0}d',now:'just now'},
 es:{friends:'👥 Amigos',ftitle:'Amigos',fnote:'Los amigos que hagas aquí también son amigos en todos los juegos.',search:'Buscar amigos por apodo',add:'Agregar',sent:'Solicitud enviada',isFriend:'Amigo',
     accept:'Aceptar',decline:'Rechazar',cancel:'Cancelar',remove:'Eliminar',sure:'¿Eliminar?',inc:'Solicitudes recibidas',out:'Solicitudes enviadas',list:'Amigos',
     empty:'Aún no tienes amigos. Busca por apodo.',none:'Nadie tiene ese apodo.',short:'Escribe al menos dos caracteres.',
     needNick:'Elige un apodo para que tus amigos te encuentren.',nickPh:'Apodo (hasta 15)',save:'Guardar',err:'Algo salió mal. Inténtalo de nuevo.',
     toast:'{0} te envió una solicitud de amistad',view:'Ver',card:'Perfil',playing:'🟢 Jugando a {0}',ago:'{0} · hace {1}',mn:'{0} min',hr:'{0} h',dy:'{0} d',now:'ahora'},
 fr:{friends:'👥 Amis',ftitle:'Amis',fnote:'Les amis ajoutés ici sont aussi tes amis dans chaque jeu.',search:'Chercher un ami par pseudo',add:'Ajouter',sent:'Demande envoyée',isFriend:'Ami',
     accept:'Accepter',decline:'Refuser',cancel:'Annuler',remove:'Retirer',sure:'Retirer ?',inc:'Demandes reçues',out:'Demandes envoyées',list:'Amis',
     empty:'Pas encore d’amis. Cherche par pseudo.',none:'Personne n’a ce pseudo.',short:'Tape au moins deux caractères.',
     needNick:'Choisis un pseudo pour que tes amis te trouvent.',nickPh:'Pseudo (15 max.)',save:'Enregistrer',err:'Un problème est survenu. Réessaie bientôt.',
     toast:'{0} t’a envoyé une demande d’ami',view:'Voir',card:'Profil',playing:'🟢 Joue à {0}',ago:'{0} · il y a {1}',mn:'{0} min',hr:'{0} h',dy:'{0} j',now:'à l’instant'},
 de:{friends:'👥 Freunde',ftitle:'Freunde',fnote:'Freunde von hier sind auch in jedem Spiel deine Freunde.',search:'Freunde per Nickname suchen',add:'Anfragen',sent:'Anfrage gesendet',isFriend:'Freund',
     accept:'Annehmen',decline:'Ablehnen',cancel:'Zurückziehen',remove:'Entfernen',sure:'Entfernen?',inc:'Erhaltene Anfragen',out:'Gesendete Anfragen',list:'Freunde',
     empty:'Noch keine Freunde. Such per Nickname.',none:'Niemand hat diesen Nickname.',short:'Mindestens zwei Zeichen eingeben.',
     needNick:'Wähle einen Nickname, damit Freunde dich finden.',nickPh:'Nickname (max. 15)',save:'Speichern',err:'Das hat nicht geklappt. Bitte gleich nochmal.',
     toast:'{0} hat dir eine Freundschaftsanfrage geschickt',view:'Ansehen',card:'Profil',playing:'🟢 Spielt {0}',ago:'{0} · vor {1}',mn:'{0} Min.',hr:'{0} Std.',dy:'{0} T.',now:'gerade'},
 ja:{friends:'👥 フレンド',ftitle:'フレンド',fnote:'ここでなったフレンドは、ゲームの中でもフレンドです。',search:'ニックネームでフレンドを探す',add:'フレンド申請',sent:'申請済み',isFriend:'フレンド',
     accept:'承認',decline:'拒否',cancel:'取り消し',remove:'削除',sure:'本当に削除？',inc:'届いた申請',out:'送った申請',list:'フレンド一覧',
     empty:'まだフレンドがいません。ニックネームで探してみましょう。',none:'そのニックネームの人はいません。',short:'2文字以上入力してください。',
     needNick:'フレンドが見つけられるようにニックネームを決めてください。',nickPh:'ニックネーム（15文字まで）',save:'保存',err:'処理できませんでした。少し後でもう一度お試しください。',
     toast:'{0}さんからフレンド申請が届きました',view:'見る',card:'プロフィール',playing:'🟢 {0} をプレイ中',ago:'{0} · {1}前',mn:'{0}分',hr:'{0}時間',dy:'{0}日',now:'たった今'},
 zh:{"friends":"👥 好友","ftitle":"好友","fnote":"在这里添加的好友在所有游戏中也是好友。","search":"按昵称查找好友","add":"添加好友","sent":"已发送请求","isFriend":"好友","accept":"接受","decline":"拒绝","cancel":"取消","remove":"删除","sure":"确定删除？","inc":"收到的请求","out":"发出的请求","list":"好友列表","empty":"还没有好友。用昵称搜索看看吧。","none":"没有人使用这个昵称。","short":"请至少输入两个字。","needNick":"设置一个昵称，让好友能找到你。","nickPh":"昵称（最多15个字）","save":"保存","err":"出错了，请稍后再试。","toast":"{0} 向你发送了好友请求","view":"查看","card":"个人资料","playing":"🟢 正在玩 {0}","ago":"{0} · {1}前","mn":"{0}分钟","hr":"{0}小时","dy":"{0}天","now":"刚刚"},
 pt:{"friends":"👥 Amigos","ftitle":"Amigos","fnote":"Amigos que você faz aqui também são amigos em todos os jogos.","search":"Buscar amigos pelo apelido","add":"Adicionar amigo","sent":"Pedido enviado","isFriend":"Amigo","accept":"Aceitar","decline":"Recusar","cancel":"Cancelar","remove":"Remover","sure":"Remover?","inc":"Pedidos para você","out":"Pedidos enviados","list":"Amigos","empty":"Nenhum amigo ainda. Busque pelo apelido.","none":"Ninguém tem esse apelido.","short":"Digite pelo menos dois caracteres.","needNick":"Escolha um apelido para os amigos te encontrarem.","nickPh":"Apelido (até 15)","save":"Salvar","err":"Algo deu errado. Tente de novo em breve.","toast":"{0} te enviou um pedido de amizade","view":"Ver","card":"Perfil","playing":"🟢 Jogando {0}","ago":"{0} · há {1}","mn":"{0} min","hr":"{0} h","dy":"{0} d","now":"agora mesmo"},
 ru:{"friends":"👥 Друзья","ftitle":"Друзья","fnote":"Друзья, добавленные здесь, будут друзьями и во всех играх.","search":"Найти друзей по нику","add":"Добавить в друзья","sent":"Запрос отправлен","isFriend":"Друг","accept":"Принять","decline":"Отклонить","cancel":"Отмена","remove":"Удалить","sure":"Удалить?","inc":"Входящие запросы","out":"Отправленные запросы","list":"Список друзей","empty":"Друзей пока нет. Поищите по нику.","none":"Ни у кого нет такого ника.","short":"Введите хотя бы два символа.","needNick":"Выберите ник, чтобы друзья могли вас найти.","nickPh":"Ник (до 15)","save":"Сохранить","err":"Что-то пошло не так. Попробуйте позже.","toast":"{0} отправил(а) вам запрос в друзья","view":"Открыть","card":"Профиль","playing":"🟢 Играет в {0}","ago":"{0} · {1} назад","mn":"{0} мин","hr":"{0} ч","dy":"{0} д","now":"только что"},
 tr:{"friends":"👥 Arkadaşlar","ftitle":"Arkadaşlar","fnote":"Burada eklediğin arkadaşlar her oyunda da arkadaşındır.","search":"Takma adla arkadaş bul","add":"Arkadaş ekle","sent":"İstek gönderildi","isFriend":"Arkadaş","accept":"Kabul et","decline":"Reddet","cancel":"İptal","remove":"Kaldır","sure":"Kaldırılsın mı?","inc":"Sana gelen istekler","out":"Gönderilen istekler","list":"Arkadaş listesi","empty":"Henüz arkadaşın yok. Takma adla ara.","none":"Bu takma ada sahip kimse yok.","short":"En az iki karakter yaz.","needNick":"Arkadaşların seni bulabilsin diye bir takma ad seç.","nickPh":"Takma ad (en fazla 15)","save":"Kaydet","err":"Bir şeyler ters gitti. Birazdan tekrar dene.","toast":"{0} sana arkadaşlık isteği gönderdi","view":"Gör","card":"Profil","playing":"🟢 {0} oynuyor","ago":"{0} · {1} önce","mn":"{0} dk","hr":"{0} sa","dy":"{0} g","now":"az önce"},
 it:{"friends":"👥 Amici","ftitle":"Amici","fnote":"Gli amici che fai qui sono amici anche in ogni gioco.","search":"Cerca amici per nickname","add":"Aggiungi amico","sent":"Richiesta inviata","isFriend":"Amico","accept":"Accetta","decline":"Rifiuta","cancel":"Annulla","remove":"Rimuovi","sure":"Rimuovere?","inc":"Richieste per te","out":"Richieste inviate","list":"Amici","empty":"Ancora nessun amico. Cerca per nickname.","none":"Nessuno ha quel nickname.","short":"Scrivi almeno due caratteri.","needNick":"Scegli un nickname così gli amici possono trovarti.","nickPh":"Nickname (max 15)","save":"Salva","err":"Qualcosa è andato storto. Riprova tra poco.","toast":"{0} ti ha inviato una richiesta di amicizia","view":"Vedi","card":"Profilo","playing":"🟢 Sta giocando a {0}","ago":"{0} · {1} fa","mn":"{0}m","hr":"{0}h","dy":"{0}g","now":"proprio ora"},
 pl:{"friends":"👥 Znajomi","ftitle":"Znajomi","fnote":"Znajomi dodani tutaj są znajomymi w każdej grze.","search":"Szukaj znajomych po pseudonimie","add":"Dodaj znajomego","sent":"Wysłano zaproszenie","isFriend":"Znajomy","accept":"Akceptuj","decline":"Odrzuć","cancel":"Anuluj","remove":"Usuń","sure":"Usunąć?","inc":"Zaproszenia do ciebie","out":"Wysłane zaproszenia","list":"Znajomi","empty":"Brak znajomych. Szukaj po pseudonimie.","none":"Nikt nie ma takiego pseudonimu.","short":"Wpisz co najmniej dwa znaki.","needNick":"Wybierz pseudonim, by znajomi mogli cię znaleźć.","nickPh":"Pseudonim (do 15)","save":"Zapisz","err":"Coś poszło nie tak. Spróbuj za chwilę.","toast":"{0} wysłał ci zaproszenie do znajomych","view":"Zobacz","card":"Profil","playing":"🟢 Gra w {0}","ago":"{0} · {1} temu","mn":"{0} min","hr":"{0} godz.","dy":"{0} d.","now":"przed chwilą"},
 ar:{"friends":"👥 الأصدقاء","ftitle":"الأصدقاء","fnote":"الأصدقاء الذين تضيفهم هنا هم أصدقاؤك في كل لعبة أيضًا.","search":"ابحث عن أصدقاء بالاسم المستعار","add":"إضافة صديق","sent":"تم إرسال الطلب","isFriend":"صديق","accept":"قبول","decline":"رفض","cancel":"إلغاء","remove":"إزالة","sure":"إزالة؟","inc":"طلبات لك","out":"الطلبات المرسلة","list":"الأصدقاء","empty":"لا أصدقاء بعد. ابحث بالاسم المستعار.","none":"لا أحد لديه هذا الاسم المستعار.","short":"اكتب حرفين على الأقل.","needNick":"اختر اسمًا مستعارًا ليجدك أصدقاؤك.","nickPh":"الاسم المستعار (حتى 15)","save":"حفظ","err":"حدث خطأ ما. حاول مرة أخرى قريبًا.","toast":"أرسل إليك {0} طلب صداقة","view":"عرض","card":"الملف الشخصي","playing":"🟢 يلعب {0}","ago":"{0} · منذ {1}","mn":"{0} د","hr":"{0} س","dy":"{0} ي","now":"الآن"},
 nw:{"friends":"👥 Comrades","ftitle":"Comrades","fnote":"Comrades you make here is comrades in all joyduty plus.","search":"Seek comrades by comradename","add":"Plus comrade","sent":"Ask gived","isFriend":"Comrade","accept":"Accept","decline":"Decline","cancel":"Unthink","remove":"Unplus","sure":"Unplus?","inc":"Asks for you","out":"Gived asks","list":"Comrades","empty":"Uncomrades yet. Seek by comradename.","none":"Unperson have that comradename.","short":"Thing at doubleunplustwo comrades.","needNick":"Choose comradename pluscomrades can seek you.","nickPh":"Comradename (up to 15)","save":"Truekeep","err":"Thing goed ungood. Redo plusnow.","toast":"{0} gived you comrade ask","view":"See","card":"Personfile","playing":"🟢 Joydutying {0}","ago":"{0} · {1} unnow","mn":"{0}m","hr":"{0}h","dy":"{0}d","now":"only now"},
 gk:{"friends":"👥 친구들","ftitle":"친구들","fnote":"친구들 당신 만들다 여기 이다 친구들 안에 매 사냥감 또한.","search":"찾다 친구들 옆에 별명","add":"더하다 친구","sent":"요청 보낸","isFriend":"친구","accept":"Accept","decline":"Decline","cancel":"취소하다!","remove":"제거하다!","sure":"제거하다?","inc":"요청들 위하여 당신","out":"보낸 요청들","list":"친구들","empty":"아니요 친구들 아직. 수색하다 옆에 별명.","none":"Nobody 가지다 저것 별명.","short":"Type 에서 최소한 둘 성격들.","needNick":"곡괭이 하나의 별명 그래서 친구들 깡통 찾다 당신.","nickPh":"별명 (위로 에게 15)","save":"구하다!","err":"무언가 갔다 틀린. 시도하다 다시 곧.","toast":"{0} 보낸 당신 하나의 친구 요청","view":"경치","card":"옆얼굴","playing":"🟢 노는 중 {0}","ago":"{0} · {1} 전에","mn":"{0}m","hr":"{0}h","dy":"{0}d","now":"그냥 지금"}
};
var F=FL[lang()]||FL.en;
var TTL=3*60*60*1000, friends=[], frChan=null, frExpireAt=0;
function nickOf(p){ var n=p&&typeof p.display_name==='string'?p.display_name.trim():''; return n||(p&&p.username)||'???'; }
function likeEsc(s){ return String(s).replace(/[\\%_]/g,function(m){ return '\\'+m; }); }
function expired(r){ var t=r&&r.created_at?Date.parse(r.created_at):NaN; return isFinite(t)&&Date.now()-t>TTL; }
async function expireReq(force){ if(!sb||!user||(!force&&Date.now()-frExpireAt<60000)) return; frExpireAt=Date.now(); try{ await sb.rpc('expire_requests'); }catch(e){} }
async function loadFriends(){
  if(!sb||!user){ friends=[]; return friends; }
  await expireReq();
  var me=user.id, r=await sb.from('friendships').select('*').or('requester_id.eq.'+me+',addressee_id.eq.'+me);
  var rows=((r&&r.data)||[]).filter(function(x){ return !(x.status==='pending'&&expired(x)); });
  var ids=[]; rows.forEach(function(x){ var o=x.requester_id===me?x.addressee_id:x.requester_id; if(ids.indexOf(o)<0) ids.push(o); });
  var names={}; if(ids.length){ var p=await sb.from('profiles').select('id,username,display_name').in('id',ids); ((p&&p.data)||[]).forEach(function(x){ names[x.id]=nickOf(x); }); }
  var acc=rows.filter(function(x){ return x.status==='accepted'; }).map(function(x){ return x.requester_id===me?x.addressee_id:x.requester_id; }), pres={};
  if(acc.length){ try{ var pr=await sb.from('ff_presence').select('user_id,game,at').in('user_id',acc); ((pr&&!pr.error&&pr.data)||[]).forEach(function(x){ pres[x.user_id]=x; }); }catch(e){} }   // (empty before supabase-ff-hub.sql is run)
  /* the hub's online bar uses ff_online_friends (games + hub + Tools/Educations, 150 s); use the same answer here so both agree */
  if(acc.length){ try{ var of=await sb.rpc('ff_online_friends'); ((of&&!of.error&&of.data)||[]).forEach(function(x){ if(x&&x.user_id&&acc.indexOf(x.user_id)>=0) pres[x.user_id]={user_id:x.user_id,game:x.place,at:new Date().toISOString()}; }); }catch(e){} }
  friends=rows.map(function(x){ var o=x.requester_id===me?x.addressee_id:x.requester_id;
    return {rowId:x.id, status:x.status, otherId:o, name:names[o]||'???', incoming:x.addressee_id===me&&x.status==='pending', outgoing:x.requester_id===me&&x.status==='pending', pres:pres[o]||null}; });
  badge(); return friends;
}
/* what a friend is playing: "🟢 Stickseum 하는 중" while the game is open (it pings every minute), else the last game and how long ago */
var GNAME={stickseum:'Stickseum',crownenvoy:'Crown Envoy',beaconfall:'Beaconfall',isleport:'Isleport',dummyparty:'Dummy Party',vowkeep:'Vowkeep',seumarena:'SeumArena',tumblecrown:'Tumble Crown',gatecrash:'Gatecrash'};
function online(f){ var t=f&&f.pres&&Date.parse(f.pres.at); return !!(t&&Date.now()-t<150000); }
function placeName(id){ var l=(window.FF_REG||[]).concat(window.FF_SITES||[]); for(var i=0;i<l.length;i++) if(l[i].id===id) return l[i].name; return GNAME[id]||id; }
function isGame(id){ return id&&id!=='hub'&&id!=='educations'&&id!=='tools'; }
function presText(f){ var p=f&&f.pres; if(!p) return ''; var g=placeName(p.game), t=Date.parse(p.at); if(!t) return '';
  var m=Math.max(0,Math.round((Date.now()-t)/60000)); if(online(f)) return isGame(p.game)?fmt(F.playing,g):g;
  var a=m<1?F.now:(m<60?fmt(F.mn,m):(m<60*24?fmt(F.hr,Math.round(m/60)):fmt(F.dy,Math.round(m/1440)))); return m<1?g+' · '+a:fmt(F.ago,g).replace('{1}',a); }
function incomingCount(){ return friends.filter(function(f){ return f.incoming; }).length; }
function badge(){ var n=incomingCount(), bs=document.querySelectorAll('.ffa-chip>.ffa-badge:not(.ffa-nb),.ffa-menu [data-a=friends]>.ffa-badge'); for(var i=0;i<bs.length;i++){ bs[i].textContent=n>9?'9+':String(n); bs[i].style.display=n?'':'none'; } }
function watchFriends(){
  if(frChan){ try{ sb.removeChannel(frChan); }catch(e){} frChan=null; }
  if(!sb||!user) return;
  try{
    frChan=sb.channel('ffa-friendreq-'+user.id)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'friendships',filter:'addressee_id=eq.'+user.id},function(pl){ loadFriends().then(function(){ var f=friends.filter(function(x){ return pl&&pl.new&&x.rowId===pl.new.id; })[0]; if(f) toast(fmt(F.toast,f.name)); fpaint(); }); })
      .on('postgres_changes',{event:'UPDATE',schema:'public',table:'friendships'},function(){ loadFriends().then(fpaint); })
      .on('postgres_changes',{event:'DELETE',schema:'public',table:'friendships'},function(){ loadFriends().then(fpaint); })
      .subscribe();
  }catch(e){}
}
async function searchUsers(q){
  q=String(q||'').trim(); if(q.length<2||!sb||!user) return [];
  var r=await sb.from('profiles').select('id,username,display_name').ilike('display_name','%'+likeEsc(q)+'%').neq('id',user.id).limit(30);
  var lq=q.toLowerCase(), rows=((r&&r.data)||[]).filter(function(u){ return u&&u.display_name; });
  function rank(u){ var n=u.display_name.toLowerCase(); return n===lq?0:(n.indexOf(lq)===0?1:2); }
  return rows.sort(function(a,b){ return rank(a)-rank(b)||String(a.display_name).localeCompare(String(b.display_name),'ko'); }).slice(0,8);
}
async function request(id){ await expireReq(true); var r=await sb.from('friendships').insert({requester_id:user.id, addressee_id:id}); await loadFriends(); return r; }
async function respond(rowId, ok){ var r=ok?await sb.from('friendships').update({status:'accepted'}).eq('id',rowId):await sb.from('friendships').delete().eq('id',rowId); await loadFriends(); return r; }
async function removeRow(rowId){ var r=await sb.from('friendships').delete().eq('id',rowId); await loadFriends(); return r; }
/* 프로필(사진·소개·이름)은 허브 계정 하나를 기준으로 Games·Educations·Tools·허브 어디서든 바꿀 수 있어요. */
var editOk=true, HOT={ko:{note:'프로필과 이름은 허브에서만 바꿀 수 있어요.',go:'허브에서 바꾸기'},en:{note:'Your profile and name can only be changed on the hub.',go:'Change on the hub'},es:{note:"El perfil y el nombre solo se pueden cambiar en el inicio.",go:"Cambiar en el inicio"},fr:{note:"Le profil et le pseudo ne peuvent être modifiés que sur l’accueil.",go:"Modifier sur l’accueil"},de:{note:"Profil und Name können nur auf der Startseite geändert werden.",go:"Auf der Startseite ändern"},ja:{note:"プロフィールと名前はハブでのみ変更できます。",go:"ハブで変更"},zh:{note:"个人资料和名字只能在主页修改。",go:"去主页修改"},pt:{note:"O perfil e o nome só podem ser alterados no início.",go:"Alterar no início"},ru:{note:"Профиль и имя можно менять только в хабе.",go:"Изменить в хабе"},tr:{note:"Profil ve ad yalnızca merkezden değiştirilebilir.",go:"Merkezden değiştir"},it:{note:"Profilo e nome si possono cambiare solo nell’hub.",go:"Cambia nell’hub"},pl:{note:"Profil i nazwę można zmienić tylko na hubie.",go:"Zmień na hubie"},ar:{note:"لا يمكن تغيير الملف الشخصي والاسم إلا من المركز.",go:"التغيير من المركز"},nw:{note:"Profile and name: only hub can change. Elsewhere unchangeable.",go:"Change on hub"},gk:{note:"프로필 그리고 이름 오직 허브 안에서 바꾸다 수 있다!",go:"허브 안에서 바꾸다!"}};
function HO(){ return HOT[lang()]||HOT.en; }
function hubNote(){ var H=HO(); return '<p>'+esc(H.note)+'</p><a class="ffa-btn" href="'+HUBSITE+'" style="text-decoration:none">'+esc(H.go)+'</a>'; }
async function setNick(n){ if(!editOk) return {error:true, hub:true}; n=String(n||'').trim().slice(0,15); if(!n) return {error:true}; var r=await sb.from('profiles').update({display_name:n}).eq('id',user.id); if(r&&r.error) return {error:true}; prof=Object.assign({},prof||{},{display_name:n}); paint(); nickEmit(); return {ok:true}; }

var FCSS='.ffa-badge{display:inline-block;min-width:18px;height:18px;line-height:18px;border-radius:9px;background:#ff5a4f;color:#fff;font-size:11px;font-weight:800;text-align:center;padding:0 5px;margin-left:6px;box-sizing:border-box}'+
 '#ffaFriends{position:fixed;inset:0;z-index:2147482400;background:var(--ffw-ov,rgba(5,6,10,.72));display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif}'+
 '#ffaFriends .b{width:100%;max-width:400px;max-height:calc(100vh - 32px);overflow:auto;background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:16px;padding:20px;color:var(--ffw-tx,#ece6d8);box-shadow:0 20px 50px rgba(0,0,0,.5);box-sizing:border-box}'+
 '#ffaFriends h3{margin:0 0 4px;font-size:19px}#ffaFriends .n{margin:0 0 14px;color:var(--ffw-dim,#a39c8c);font-size:13px}#ffaFriends h4{margin:16px 0 6px;font-size:13px;color:var(--ffw-dim,#a39c8c);font-weight:700}'+
 '#ffaFriends input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:inherit;font-size:16px}#ffaFriends input:focus{outline:none;border-color:var(--fry,#d9b45f)}'+
 '#ffaFriends .row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:var(--ffw-in,#151a25);margin-top:6px}#ffaFriends .row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;font-size:14px;cursor:pointer}'+
 '#ffaFriends .row button,#ffaFriends .nk button{border:0;border-radius:7px;padding:6px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:var(--ffw-hv,#232a3a);color:var(--ffw-tx,#ece6d8);white-space:nowrap}'+
 '#ffaFriends .row button.p,#ffaFriends .nk button{background:linear-gradient(135deg,var(--fry,#d9b45f),var(--fry2,#b8923a));color:#1a1206}#ffaFriends .row button:disabled{opacity:.6;cursor:default}#ffaFriends .row .tg{font-size:12px;color:var(--ffw-dim,#a39c8c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}#ffaFriends .row.on .tg{color:var(--ffw-ok,#7dff9b);font-weight:700}'+
 '#ffaFriends .e{color:var(--ffw-dim,#a39c8c);font-size:13px;padding:8px 2px}#ffaFriends .nk{display:flex;gap:8px;margin:0 0 6px}#ffaFriends .nk input{flex:1}#ffaFriends .x{float:right;background:none;border:0;color:var(--ffw-dim,#a39c8c);font-size:20px;cursor:pointer;line-height:1}'+
 '#ffaToast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147482600;background:var(--ffw-bg,#171717);border:1px solid var(--fry,#d9b45f);color:var(--ffw-tx,#ece6d8);border-radius:12px;padding:10px 14px;font:600 14px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.45);display:flex;gap:10px;align-items:center;max-width:calc(100vw - 32px)}'+
 '#ffaToast button{border:0;border-radius:7px;padding:5px 10px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,var(--fry,#d9b45f),var(--fry2,#b8923a));color:#1a1206}';
function fcss(){ if(document.getElementById('ffaFCss')) return; var s=document.createElement('style'); s.id='ffaFCss'; s.textContent=FCSS; document.head.appendChild(s); }
function toast(text){
  fcss(); var old=document.getElementById('ffaToast'); if(old) old.remove();
  var t=document.createElement('div'); t.id='ffaToast'; t.setAttribute('data-notr',''); t.innerHTML='<span>👋 '+esc(text)+'</span><button type="button">'+esc(F.view)+'</button>';
  t.querySelector('button').onclick=function(){ t.remove(); openFriends(); };
  document.body.appendChild(t); setTimeout(function(){ if(t.parentNode) t.remove(); },8000);
}
var fq='', fres=null, fbusy=false;
function fmodal(){
  fcss(); var el=document.getElementById('ffaFriends'); if(el) return el;
  el=document.createElement('div'); el.id='ffaFriends'; el.setAttribute('data-notr','');
  el.innerHTML='<div class="b"><button type="button" class="x" aria-label="'+esc(T.close)+'">×</button><h3>'+esc(F.ftitle)+'</h3><div class="n">'+esc(F.fnote)+'</div><div class="nkBox"></div>'+
    '<input class="q" type="search" autocomplete="off" spellcheck="false" maxlength="16" placeholder="'+esc(F.search)+'"><div class="res"></div><div class="lists"></div></div>';
  document.body.appendChild(el);
  el.addEventListener('click',function(e){ if(e.target===el) el.style.display='none'; });
  el.querySelector('.x').onclick=function(){ el.style.display='none'; };
  var timer=null; el.querySelector('.q').oninput=function(){ fq=this.value; clearTimeout(timer); timer=setTimeout(runSearch,300); };
  return el;
}
async function runSearch(){ var q=fq.trim(); if(!q){ fres=null; return fpaint(); } if(q.length<2){ fres='short'; return fpaint(); } var mine=q; var r=await searchUsers(q); if(fq.trim()===mine){ fres=r; fpaint(); } }
function relation(id){ for(var i=0;i<friends.length;i++) if(friends[i].otherId===id) return friends[i]; return null; }
function act(btn, fn){ btn.onclick=async function(e){ e.stopPropagation(); if(fbusy) return; fbusy=true; btn.disabled=true; var r; try{ r=await fn(); }catch(x){ r={error:x}; } fbusy=false; if(r&&r.error) toastErr(); fpaint(); }; }
function toastErr(){ var el=document.getElementById('ffaFriends'); var m=el&&el.querySelector('.res'); if(m){ var d=document.createElement('div'); d.className='e'; d.textContent=F.err; m.prepend(d); } }
function row(name, id, btns, tag){
  var d=document.createElement('div'); d.className='row';
  d.innerHTML='<span class="nm"></span>'+(tag?'<span class="tg"></span>':''); d.querySelector('.nm').textContent=name; if(tag) d.querySelector('.tg').textContent=tag;
  d.querySelector('.nm').onclick=function(){ openProfile(id); };
  (btns||[]).forEach(function(b){ var x=document.createElement('button'); x.type='button'; x.textContent=b[0]; if(b[2]) x.className=b[2]; if(b[1]) act(x,b[1]); else x.disabled=true; d.appendChild(x); });
  return d;
}
function fpaint(){
  var el=document.getElementById('ffaFriends'); if(!el||el.style.display==='none') return;
  if(!user){ el.style.display='none'; return; }
  var nk=el.querySelector('.nkBox'); nk.innerHTML='';
  if(!(prof&&prof.display_name&&String(prof.display_name).trim())){
    if(!editOk){ nk.innerHTML='<div class="n">'+esc(F.needNick)+'</div>'+hubNote(); }
    else{ nk.innerHTML='<div class="n">'+esc(F.needNick)+'</div><div class="nk"><input maxlength="15" placeholder="'+esc(F.nickPh)+'"><button type="button">'+esc(F.save)+'</button></div>';
    var inp=nk.querySelector('input'); act(nk.querySelector('button'), function(){ return setNick(inp.value); }); }
  }
  var res=el.querySelector('.res'); res.innerHTML='';
  if(fres==='short'){ res.innerHTML='<div class="e">'+esc(F.short)+'</div>'; }
  else if(Array.isArray(fres)){
    if(!fres.length) res.innerHTML='<div class="e">'+esc(F.none)+'</div>';
    fres.forEach(function(u){ var r=relation(u.id), name=nickOf(u);
      if(!r) res.appendChild(row(name,u.id,[[F.add,function(){ return request(u.id); },'p']]));
      else if(r.status==='accepted') res.appendChild(row(name,u.id,[],F.isFriend));
      else if(r.incoming) res.appendChild(row(name,u.id,[[F.accept,function(){ return respond(r.rowId,true); },'p'],[F.decline,function(){ return respond(r.rowId,false); }]]));
      else res.appendChild(row(name,u.id,[],F.sent)); });
  }
  var ls=el.querySelector('.lists'); ls.innerHTML='';
  function section(title, items, mk){ if(!items.length) return; var h=document.createElement('h4'); h.textContent=title+' ('+items.length+')'; ls.appendChild(h); items.forEach(function(f){ ls.appendChild(mk(f)); }); }
  section(F.inc, friends.filter(function(f){ return f.incoming; }), function(f){ return row(f.name,f.otherId,[[F.accept,function(){ return respond(f.rowId,true); },'p'],[F.decline,function(){ return respond(f.rowId,false); }]]); });
  var acc=friends.filter(function(f){ return f.status==='accepted'; }).sort(function(a,b){ return (online(b)-online(a))||a.name.localeCompare(b.name,'ko'); });
  if(acc.length) section(F.list, acc, function(f){ var d=row(f.name,f.otherId,[[F.card,function(){ openProfile(f.otherId); return null; }]],presText(f));
      var dm=document.createElement('button'); dm.type='button'; dm.className='dmb'; dm.textContent='💬'; dm.title=N.msg; dm.setAttribute('aria-label',N.msg); var un=dmUnread[f.otherId]||0; if(un){ var bg=document.createElement('span'); bg.className='ffa-badge'; bg.textContent=un>9?'9+':String(un); dm.appendChild(bg); } dm.onclick=function(e){ e.stopPropagation(); openDM(f.otherId); }; d.appendChild(dm);
      if(myRoom){ var iv=document.createElement('button'); iv.type='button'; iv.textContent=N.invBtn||NL.en.invBtn; iv.onclick=function(e){ e.stopPropagation(); iv.disabled=true; sendInvite(f.otherId).then(function(ok){ iv.disabled=false; toast(ok?(N.invDone||NL.en.invDone):(N.invFail||NL.en.invFail)); }); }; d.appendChild(iv); }
      if(online(f)) d.classList.add('on');
      var rm=document.createElement('button'); rm.type='button'; rm.textContent=F.remove;
      rm.onclick=async function(e){ e.stopPropagation(); if(fbusy) return; if(!rm.dataset.sure){ rm.dataset.sure='1'; rm.textContent=F.sure; setTimeout(function(){ if(rm.isConnected&&!fbusy){ delete rm.dataset.sure; rm.textContent=F.remove; } },3000); return; } fbusy=true; rm.disabled=true; var r; try{ r=await removeRow(f.rowId); }catch(x){ r={error:x}; } fbusy=false; if(r&&r.error) toastErr(); fpaint(); };
      d.appendChild(rm); return d; });
  else { var h=document.createElement('h4'); h.textContent=F.list; ls.appendChild(h); var e=document.createElement('div'); e.className='e'; e.textContent=F.empty; ls.appendChild(e); }
  section(F.out, friends.filter(function(f){ return f.outgoing; }), function(f){ return row(f.name,f.otherId,[[F.cancel,function(){ return respond(f.rowId,false); }]],F.sent); });
  section(N.blist, Object.keys(blocks), function(id){ return row(noteNames[id]||'???',id,[[N.unblock,function(){ return block(id,false); }]]); });
}
async function openFriends(){ if(!sb) return; if(!user) return openLogin(); closeMenus(); var el=fmodal(); el.style.display='flex'; fpaint(); await loadFriends(); fpaint(); }
subs.push(function(u){ friends=[]; badge(); watchFriends(); if(u) loadFriends().then(function(){ fpaint(); var n=incomingCount(); if(n){ var f=friends.filter(function(x){ return x.incoming; })[0]; toast(n>1?fmt(F.toast,f.name)+' (+'+(n-1)+')':fmt(F.toast,f.name)); } }); else { var el=document.getElementById('ffaFriends'); if(el) el.style.display='none'; } });
setInterval(function(){ if(user) loadFriends().then(fpaint).catch(function(){}); }, 10*60*1000);
setInterval(function(){ var el=document.getElementById('ffaFriends'); if(user&&el&&el.style.display!=='none') loadFriends().then(fpaint).catch(function(){}); }, 60*1000);

/* hub achievements: worked out from this account's games, friends and posts, then saved so others see them on the card (ff-profile.js) */
var hubT=null;
function syncHub(auto){ clearTimeout(hubT); hubT=setTimeout(function(){ if(!sb||!user) return;
    /* 페이지를 열 때마다 하면 프로필 파일(400KB)과 요청 20개가 매번 나가요: 계정마다 30분에 한 번만 (내 프로필 창을 열면 그때는 따로 바로 맞춰요) */
    if(auto===true) try{ var tk='ffHubSyncAt:'+user.id, now=Date.now(), last=+localStorage.getItem(tk)||0; if(now-last<30*60*1000) return; localStorage.setItem(tk,String(now)); }catch(e){}
    profileLib().then(function(ok){ if(ok&&window.FFProfile.syncHub) window.FFProfile.syncHub(sb, user.id); }); }, 1500); }
subs.push(function(u){ if(u) syncHub(true); });      /* 페이지를 열었을 때 자동으로 도는 것만 30분에 한 번이고, 글·댓글·좋아요·코인 뒤의 호출(hub.js)은 그대로 바로 해요 */

/* a shared card link: <hub>/?card=<login id> opens that person's profile card */
(function(){ var m=/[?&]card=([^&#]+)/.exec(location.search); if(!m) return; var id=decodeURIComponent(m[1]).slice(0,32);
  ready.then(async function(){ if(!sb) return; try{ var r=await sb.from('profiles').select('id').ilike('username', likeEsc(id)).limit(1); var row=r&&r.data&&r.data[0]; if(row) openProfile(row.id); }catch(e){} }); })();

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', paint); else paint();

/* ---- 🔔 notifications, 1:1 messages, block and report (supabase-ff-social.sql) ----
   The bell sits next to the nickname on the hub and every game site; a message window opens from the friends list. */
/* ---- ⚙️ settings: theme and text size (FFTheme in ff-lang.js), the same on the hub and every game site ---- */
var SL={
 ko:{lang:'언어',vlang:"가상 언어",set:'설정',theme:'테마',dark:'🌙 다크',light:'☀️ 라이트',yellow:'🟡 노랑',red:'🔴 빨강',blue:'🔵 파랑',size:'글자 크기',s:'작게',m:'보통',l:'크게',xl:'아주 크게',note:'허브와 게임 사이트에 같이 적용돼요.'},
 en:{lang:'Language',vlang:"Fictional languages",set:'Settings',theme:'Theme',dark:'🌙 Dark',light:'☀️ Light',yellow:'🟡 Yellow',red:'🔴 Red',blue:'🔵 Blue',size:'Text size',s:'Small',m:'Normal',l:'Large',xl:'Extra large',note:'Applies to the hub and the game sites.'},
 es:{lang:'Idioma',vlang:"Idiomas ficticios",set:'Ajustes',theme:'Tema',dark:'🌙 Oscuro',light:'☀️ Claro',yellow:'🟡 Amarillo',red:'🔴 Rojo',blue:'🔵 Azul',size:'Tamaño del texto',s:'Pequeño',m:'Normal',l:'Grande',xl:'Muy grande',note:'Se aplica al inicio y a las webs de los juegos.'},
 fr:{lang:'Langue',vlang:"Langues fictives",set:'Réglages',theme:'Thème',dark:'🌙 Sombre',light:'☀️ Clair',yellow:'🟡 Jaune',red:'🔴 Rouge',blue:'🔵 Bleu',size:'Taille du texte',s:'Petit',m:'Normal',l:'Grand',xl:'Très grand',note:'S’applique à l’accueil et aux sites des jeux.'},
 de:{lang:'Sprache',vlang:"Fiktive Sprachen",set:'Einstellungen',theme:'Design',dark:'🌙 Dunkel',light:'☀️ Hell',yellow:'🟡 Gelb',red:'🔴 Rot',blue:'🔵 Blau',size:'Textgröße',s:'Klein',m:'Normal',l:'Groß',xl:'Sehr groß',note:'Gilt für die Startseite und die Spielseiten.'},
 ja:{lang:'言語',vlang:"架空の言語",set:'設定',theme:'テーマ',dark:'🌙 ダーク',light:'☀️ ライト',yellow:'🟡 黄',red:'🔴 赤',blue:'🔵 青',size:'文字の大きさ',s:'小',m:'標準',l:'大',xl:'特大',note:'ハブとゲームサイトに一緒に適用されます。'},
 zh:{"lang":"语言",vlang:"虚构语言","set":"设置","theme":"主题","dark":"🌙 深色","light":"☀️ 浅色","yellow":"🟡 黄色","red":"🔴 红色","blue":"🔵 蓝色","size":"文字大小","s":"小","m":"标准","l":"大","xl":"特大","note":"同时应用于主页和游戏网站。"},
 pt:{"lang":"Idioma",vlang:"Idiomas fictícios","set":"Configurações","theme":"Tema","dark":"🌙 Escuro","light":"☀️ Claro","yellow":"🟡 Amarelo","red":"🔴 Vermelho","blue":"🔵 Azul","size":"Tamanho do texto","s":"Pequeno","m":"Normal","l":"Grande","xl":"Muito grande","note":"Vale para o início e os sites dos jogos."},
 ru:{"lang":"Язык",vlang:"Вымышленные языки","set":"Настройки","theme":"Тема","dark":"🌙 Тёмная","light":"☀️ Светлая","yellow":"🟡 Жёлтая","red":"🔴 Красная","blue":"🔵 Синяя","size":"Размер текста","s":"Мелкий","m":"Обычный","l":"Крупный","xl":"Очень крупный","note":"Применяется к хабу и сайтам игр."},
 tr:{"lang":"Dil",vlang:"Kurgusal diller","set":"Ayarlar","theme":"Tema","dark":"🌙 Koyu","light":"☀️ Açık","yellow":"🟡 Sarı","red":"🔴 Kırmızı","blue":"🔵 Mavi","size":"Yazı boyutu","s":"Küçük","m":"Normal","l":"Büyük","xl":"Çok büyük","note":"Merkeze ve oyun sitelerine uygulanır."},
 it:{"lang":"Lingua","vlang":"Lingue immaginarie","set":"Impostazioni","theme":"Tema","dark":"🌙 Scuro","light":"☀️ Chiaro","yellow":"🟡 Giallo","red":"🔴 Rosso","blue":"🔵 Blu","size":"Dimensione testo","s":"Piccolo","m":"Normale","l":"Grande","xl":"Molto grande","note":"Vale per l'hub e i siti dei giochi."},
 pl:{"lang":"Język","vlang":"Języki fikcyjne","set":"Ustawienia","theme":"Motyw","dark":"🌙 Ciemny","light":"☀️ Jasny","yellow":"🟡 Żółty","red":"🔴 Czerwony","blue":"🔵 Niebieski","size":"Rozmiar tekstu","s":"Mały","m":"Normalny","l":"Duży","xl":"Bardzo duży","note":"Dotyczy huba i stron gier."},
 ar:{"lang":"اللغة","vlang":"لغات خيالية","set":"الإعدادات","theme":"السمة","dark":"🌙 داكن","light":"☀️ فاتح","yellow":"🟡 أصفر","red":"🔴 أحمر","blue":"🔵 أزرق","size":"حجم النص","s":"صغير","m":"عادي","l":"كبير","xl":"كبير جدًا","note":"ينطبق على المركز ومواقع الألعاب."},
 nw:{"lang":"Speak","vlang":"Fictional speaks","set":"Rules","theme":"Theme","dark":"🌙 Unlight","light":"☀️ Light","yellow":"🟡 Yellow","red":"🔴 Red","blue":"🔵 Blue","size":"Speakwrite size","s":"Unbig","m":"Good","l":"Plusbig","xl":"Doubleplusbig","note":"Does to hub plus joyduty sites."},
 gk:{"lang":"언어","vlang":"Fictional 언어들","set":"환경들","theme":"주제","dark":"🌙 어두운","light":"☀️ 빛","yellow":"🟡 노란","red":"🔴 빨간","blue":"🔵 우울한","size":"본문 크기","s":"작은","m":"정상","l":"큰","xl":"Extra 큰","note":"Applies 에게 그 바퀴통 그리고 그 사냥감 현장들."}
};
var S_=SL[lang()]||SL.en;
/* fictional (joke) languages sit in their own group in every language picker */
var VIRT={nw:1,gk:1,au:1,sg:1,em:1};
function lgBtns(v){ return LANGS.filter(function(x){ return !VIRT[x[0]]===!v; }).map(function(x){ return '<button type="button" data-lg="'+x[0]+'">'+esc(x[1])+'</button>'; }).join(''); }
var LANGS=[['ko','한국어'],['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['ja','日本語'],['pt','Português (Brasil)'],['ru','Русский'],['tr','Türkçe'],['it','Italiano'],['pl','Polski'],['ar','العربية'],['nw','Newspeak'],['gk','번역기 한국어'],['au','Aurebesh'],['sg','Standard Galactic'],['em','😀💬']];
var SCSS='.ffa-set{background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;padding:6px 9px;font-size:15px;cursor:pointer;margin-right:6px;line-height:1.2;vertical-align:middle}.ffa-set:hover{border-color:var(--fry,#d9b45f)}'+
 '.ffa-setp{position:absolute;right:0;top:calc(100% + 6px);width:min(280px,calc(100vw - 24px));background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:12px;padding:10px 12px;z-index:2147482000;box-shadow:0 12px 30px rgba(0,0,0,.45);display:none;text-align:left;color:var(--ffw-tx,#ece6d8);font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif;white-space:normal}'+
 '.ffa-setp b{display:block;font-size:13px;color:var(--ffw-dim,#a39c8c);margin:6px 0 6px}.ffa-setp .g{display:flex;flex-wrap:wrap;gap:6px}.ffa-setp .g button{flex:1;background:var(--ffw-hv,#262420);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:8px;padding:7px 8px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;white-space:nowrap}'+
 '.ffa-setp .ffa-lg button{flex:1 1 30%}.ffa-setp .g button.on{background:linear-gradient(135deg,var(--fry,#d9b45f),var(--fry2,#b8923a));color:#1a1206;border-color:transparent}.ffa-setp small{display:block;color:var(--ffw-dim,#a39c8c);font-size:12px;margin-top:8px}';
function setPaint(){
  return; /* ⚙️ button replaced by the 설정 text link and /settings/ */
  if(!window.FFTheme) return; if(!document.getElementById('ffaSCss')){ var st=document.createElement('style'); st.id='ffaSCss'; st.textContent=SCSS; document.head.appendChild(st); }
  var ws=document.querySelectorAll('[data-ff-account] .ffa-wrap'); for(var i=0;i<ws.length;i++){ var w=ws[i]; if(w.querySelector('.ffa-set')) continue;
    var b=document.createElement('button'); b.type='button'; b.className='ffa-set'; b.textContent='⚙️'; b.title=S_.set; b.setAttribute('aria-label',S_.set);
    var p=document.createElement('span'); p.className='ffa-setp ffa-menu'; w.insertBefore(p, w.firstChild); w.insertBefore(b, w.firstChild);
    (function(b,p){ b.onclick=function(e){ e.stopPropagation(); var open=p.style.display==='block'; closeMenus(); if(open) return; setFill(p); p.style.display='block'; }; p.onclick=function(e){ e.stopPropagation(); }; })(b,p); }
}
function setFill(p){
  var cur=FFTheme.get();
  p.innerHTML='<b>'+esc(S_.theme)+'</b><div class="g">'+['dark','light'].map(function(k){ return '<button type="button" data-th="'+k+'">'+esc(S_[k])+'</button>'; }).join('')+'</div>'+
    '<b>'+esc(S_.size)+'</b><div class="g">'+FFTheme.sizes.map(function(z){ return '<button type="button" data-sz="'+z+'">'+esc(S_[z])+'</button>'; }).join('')+'</div>'+
    '<b>'+esc(S_.lang)+'</b><div class="g ffa-lg">'+lgBtns(0)+'</div><b>'+esc(S_.vlang||'Fictional languages')+'</b><div class="g ffa-lg">'+lgBtns(1)+'</div><small>'+esc(S_.note)+'</small>';
  [].forEach.call(p.querySelectorAll('[data-lg]'),function(x){ var l=x.getAttribute('data-lg'); var cur=(window.FFLang&&FFLang.pick)?FFLang.pick():lang(); x.classList.toggle('on',l===cur); x.onclick=function(){ if(l===cur) return; try{ localStorage.setItem('arenaClashLang',l); }catch(e){} try{ if(window.FFLang) FFLang.set(l); }catch(e){} location.reload(); }; });
  [].forEach.call(p.querySelectorAll('[data-th]'),function(x){ x.classList.toggle('on',x.getAttribute('data-th')===cur.theme); x.onclick=function(){ FFTheme.set(x.getAttribute('data-th')); setFill(p); }; });
  [].forEach.call(p.querySelectorAll('[data-sz]'),function(x){ x.classList.toggle('on',x.getAttribute('data-sz')===cur.size); x.onclick=function(){ FFTheme.set(null,x.getAttribute('data-sz')); setFill(p); }; });
}

var NL={
 ko:{blist:'차단한 사람',bell:'알림',none:'새 알림이 없어요.',chat:'{0}님이 채팅을 보냈어요 💬',friendpost:'{0}님이 새 글을 올렸어요',mention:'{0}님이 나를 언급했어요',mentionc:'{0}님이 채팅에서 나를 불렀어요',coin:'{0}님이 Hub Coin을 보냈어요 🎁',comment:'{0}님이 내 글에 댓글을 남겼어요',like:'{0}님이 내 글을 좋아해요',friend:'{0}님이 친구 요청을 보냈어요',dm:'{0}님이 메시지를 보냈어요',invite:'{0}님이 {1} 방에 초대했어요 (코드 {2})',inviteOld:'{0}님의 초대가 지났어요',invBtn:'➕ 초대',invDone:'초대를 보냈어요',invFail:'초대를 보내지 못했어요. 잠시 뒤 다시 해 주세요.',
     feedback:'보낸 피드백을 관리자가 확인했어요',report:'보낸 신고를 관리자가 처리했어요',clear:'모두 지우기',msg:'💬 메시지',dmPh:'메시지 보내기',send:'보내기',dmEmpty:'아직 나눈 메시지가 없어요.',
     dmOnly:'친구끼리만 메시지를 보낼 수 있어요.',block:'🚫 차단',unblock:'차단 풀기',blocked:'차단한 사람이에요. 이 사람의 글과 채팅은 보이지 않아요.',report_:'🚩 신고',
     rTitle:'신고하기',rWhy:'이유',r1:'스팸 · 광고',r2:'욕설 · 괴롭힘',r3:'부적절한 사진',r4:'기타',rMore:'자세히 (선택)',rBlock:'이 사람도 차단하기',rSend:'신고 보내기',rDone:'신고했어요. 관리자가 확인할게요.',
     sureBlock:'정말 차단할까요?',blockedT:'차단했어요',err:'처리하지 못했어요. 잠시 뒤 다시 해 주세요.',notReady:'아직 준비 중이에요.'},
 en:{blist:'Blocked',bell:'Notifications',none:'No new notifications.',chat:'{0} sent you a chat message 💬',friendpost:'{0} posted something new',mention:'{0} mentioned you',mentionc:'{0} mentioned you in chat',coin:'{0} sent you Hub Coin 🎁',comment:'{0} commented on your post',like:'{0} liked your post',friend:'{0} sent you a friend request',dm:'{0} sent you a message',invite:'{0} invited you to a {1} room (code {2})',inviteOld:'{0}’s invite has expired',invBtn:'➕ Invite',invDone:'Invite sent',invFail:'Couldn’t send the invite. Try again soon.',
     feedback:'The admin has seen your feedback',report:'The admin has handled your report',clear:'Clear all',msg:'💬 Message',dmPh:'Send a message',send:'Send',dmEmpty:'No messages yet.',
     dmOnly:'Only friends can message each other.',block:'🚫 Block',unblock:'Unblock',blocked:'You blocked this person. Their posts and chat are hidden.',report_:'🚩 Report',
     rTitle:'Report',rWhy:'Reason',r1:'Spam · ads',r2:'Abuse · harassment',r3:'Inappropriate photo',r4:'Other',rMore:'Details (optional)',rBlock:'Also block this person',rSend:'Send report',rDone:'Reported. The admin will take a look.',
     sureBlock:'Block for sure?',blockedT:'Blocked',err:'Something went wrong. Try again soon.',notReady:'Not ready yet.'},
 es:{blist:'Bloqueados',bell:'Avisos',none:'No hay avisos nuevos.',mention:'{0} te mencionó',mentionc:'{0} te mencionó en el chat',coin:'{0} te envió Hub Coin 🎁',comment:'{0} comentó tu publicación',like:'A {0} le gustó tu publicación',friend:'{0} te envió una solicitud de amistad',dm:'{0} te envió un mensaje',invite:'{0} te invitó a una sala de {1} (código {2})',inviteOld:'La invitación de {0} ha caducado',invBtn:'➕ Invitar',invDone:'Invitación enviada',invFail:'No se pudo enviar la invitación. Inténtalo de nuevo.',
     feedback:'El administrador vio tus comentarios',report:'El administrador revisó tu denuncia',clear:'Borrar todo',msg:'💬 Mensaje',dmPh:'Envía un mensaje',send:'Enviar',dmEmpty:'Aún no hay mensajes.',
     dmOnly:'Solo los amigos pueden enviarse mensajes.',block:'🚫 Bloquear',unblock:'Desbloquear',blocked:'Bloqueaste a esta persona. Sus publicaciones y su chat están ocultos.',report_:'🚩 Denunciar',
     rTitle:'Denunciar',rWhy:'Motivo',r1:'Spam · anuncios',r2:'Insultos · acoso',r3:'Foto inapropiada',r4:'Otro',rMore:'Detalles (opcional)',rBlock:'Bloquear también a esta persona',rSend:'Enviar denuncia',rDone:'Denuncia enviada. El administrador la revisará.',
     sureBlock:'¿Bloquear de verdad?',blockedT:'Bloqueado',err:'Algo salió mal. Inténtalo de nuevo.',notReady:'Aún no está listo.'},
 fr:{blist:'Bloqués',bell:'Notifications',none:'Aucune nouvelle notification.',mention:'{0} t’a mentionné',mentionc:'{0} t’a mentionné dans le chat',coin:'{0} t’a envoyé des Hub Coin 🎁',comment:'{0} a commenté ton message',like:'{0} aime ton message',friend:'{0} t’a envoyé une demande d’ami',dm:'{0} t’a envoyé un message',invite:'{0} t’a invité dans un salon {1} (code {2})',inviteOld:'L’invitation de {0} a expiré',invBtn:'➕ Inviter',invDone:'Invitation envoyée',invFail:'Impossible d’envoyer l’invitation. Réessaie bientôt.',
     feedback:'L’admin a vu ton avis',report:'L’admin a traité ton signalement',clear:'Tout effacer',msg:'💬 Message',dmPh:'Envoyer un message',send:'Envoyer',dmEmpty:'Pas encore de messages.',
     dmOnly:'Seuls les amis peuvent s’écrire.',block:'🚫 Bloquer',unblock:'Débloquer',blocked:'Tu as bloqué cette personne. Ses messages et son chat sont masqués.',report_:'🚩 Signaler',
     rTitle:'Signaler',rWhy:'Raison',r1:'Spam · pub',r2:'Insultes · harcèlement',r3:'Photo inappropriée',r4:'Autre',rMore:'Détails (facultatif)',rBlock:'Bloquer aussi cette personne',rSend:'Envoyer',rDone:'Signalé. L’admin va vérifier.',
     sureBlock:'Vraiment bloquer ?',blockedT:'Bloqué',err:'Un problème est survenu. Réessaie bientôt.',notReady:'Pas encore prêt.'},
 de:{blist:'Blockiert',bell:'Benachrichtigungen',none:'Keine neuen Benachrichtigungen.',mention:'{0} hat dich erwähnt',mentionc:'{0} hat dich im Chat erwähnt',coin:'{0} hat dir Hub Coin geschickt 🎁',comment:'{0} hat deinen Beitrag kommentiert',like:'{0} gefällt dein Beitrag',friend:'{0} hat dir eine Freundschaftsanfrage geschickt',dm:'{0} hat dir eine Nachricht geschickt',invite:'{0} hat dich in einen {1}-Raum eingeladen (Code {2})',inviteOld:'Die Einladung von {0} ist abgelaufen',invBtn:'➕ Einladen',invDone:'Einladung gesendet',invFail:'Einladung konnte nicht gesendet werden. Bitte gleich nochmal.',
     feedback:'Der Admin hat dein Feedback gesehen',report:'Der Admin hat deine Meldung bearbeitet',clear:'Alle löschen',msg:'💬 Nachricht',dmPh:'Nachricht senden',send:'Senden',dmEmpty:'Noch keine Nachrichten.',
     dmOnly:'Nur Freunde können sich schreiben.',block:'🚫 Blockieren',unblock:'Entblocken',blocked:'Du hast diese Person blockiert. Ihre Beiträge und ihr Chat sind ausgeblendet.',report_:'🚩 Melden',
     rTitle:'Melden',rWhy:'Grund',r1:'Spam · Werbung',r2:'Beleidigung · Belästigung',r3:'Unangemessenes Foto',r4:'Sonstiges',rMore:'Details (optional)',rBlock:'Diese Person auch blockieren',rSend:'Meldung senden',rDone:'Gemeldet. Der Admin schaut es sich an.',
     sureBlock:'Wirklich blockieren?',blockedT:'Blockiert',err:'Das hat nicht geklappt. Bitte gleich nochmal.',notReady:'Noch nicht bereit.'},
 ja:{blist:'ブロック中',bell:'お知らせ',none:'新しいお知らせはありません。',mention:'{0}さんがあなたをメンションしました',mentionc:'{0}さんがチャットであなたを呼びました',coin:'{0}さんがHub Coinを送りました 🎁',comment:'{0}さんがあなたの投稿にコメントしました',like:'{0}さんがあなたの投稿にいいねしました',friend:'{0}さんからフレンド申請が届きました',dm:'{0}さんからメッセージが届きました',invite:'{0}さんが{1}の部屋に招待しました（コード {2}）',inviteOld:'{0}さんの招待は期限切れです',invBtn:'➕ 招待',invDone:'招待を送りました',invFail:'招待を送れませんでした。少し後でもう一度お試しください。',
     feedback:'送ったフィードバックを管理者が確認しました',report:'送った通報を管理者が処理しました',clear:'すべて消す',msg:'💬 メッセージ',dmPh:'メッセージを送る',send:'送信',dmEmpty:'まだメッセージはありません。',
     dmOnly:'フレンド同士だけメッセージを送れます。',block:'🚫 ブロック',unblock:'ブロック解除',blocked:'ブロックした人です。この人の投稿とチャットは表示されません。',report_:'🚩 通報',
     rTitle:'通報する',rWhy:'理由',r1:'スパム・宣伝',r2:'暴言・嫌がらせ',r3:'不適切な写真',r4:'その他',rMore:'詳しく（任意）',rBlock:'この人もブロックする',rSend:'通報を送る',rDone:'通報しました。管理者が確認します。',
     sureBlock:'本当にブロックしますか？',blockedT:'ブロックしました',err:'処理できませんでした。少し後でもう一度お試しください。',notReady:'まだ準備中です。'},
 zh:{"blist":"已屏蔽","bell":"通知","none":"没有新通知。","mention":"{0} 提到了你","mentionc":"{0} 在聊天中提到了你","coin":"{0} 送了你 Hub Coin 🎁","comment":"{0} 评论了你的帖子","like":"{0} 赞了你的帖子","friend":"{0} 向你发送了好友请求","dm":"{0} 给你发了消息","invite":"{0} 邀请你加入 {1} 房间（代码 {2}）","inviteOld":"{0} 的邀请已过期","invBtn":"➕ 邀请","invDone":"已发送邀请","invFail":"无法发送邀请，请稍后再试。","feedback":"管理员已查看你的反馈","report":"管理员已处理你的举报","clear":"全部清除","msg":"💬 消息","dmPh":"发送消息","send":"发送","dmEmpty":"还没有消息。","dmOnly":"只有好友之间才能发送消息。","block":"🚫 屏蔽","unblock":"取消屏蔽","blocked":"你已屏蔽此人。对方的帖子和聊天将被隐藏。","report_":"🚩 举报","rTitle":"举报","rWhy":"原因","r1":"垃圾信息 · 广告","r2":"辱骂 · 骚扰","r3":"不当图片","r4":"其他","rMore":"详细说明（选填）","rBlock":"同时屏蔽此人","rSend":"提交举报","rDone":"已举报，管理员会查看。","sureBlock":"确定要屏蔽吗？","blockedT":"已屏蔽","err":"出错了，请稍后再试。","notReady":"尚未准备好。"},
 pt:{"blist":"Bloqueados","bell":"Notificações","none":"Nenhuma notificação nova.","mention":"{0} mencionou você","mentionc":"{0} mencionou você no chat","coin":"{0} te enviou Hub Coin 🎁","comment":"{0} comentou no seu post","like":"{0} curtiu seu post","friend":"{0} te enviou um pedido de amizade","dm":"{0} te enviou uma mensagem","invite":"{0} te convidou para uma sala de {1} (código {2})","inviteOld":"O convite de {0} expirou","invBtn":"➕ Convidar","invDone":"Convite enviado","invFail":"Não foi possível enviar o convite. Tente de novo em breve.","feedback":"O admin viu seu feedback","report":"O admin tratou sua denúncia","clear":"Limpar tudo","msg":"💬 Mensagem","dmPh":"Enviar mensagem","send":"Enviar","dmEmpty":"Nenhuma mensagem ainda.","dmOnly":"Só amigos podem trocar mensagens.","block":"🚫 Bloquear","unblock":"Desbloquear","blocked":"Você bloqueou esta pessoa. Os posts e o chat dela ficam ocultos.","report_":"🚩 Denunciar","rTitle":"Denunciar","rWhy":"Motivo","r1":"Spam · anúncios","r2":"Ofensa · assédio","r3":"Foto imprópria","r4":"Outro","rMore":"Detalhes (opcional)","rBlock":"Bloquear esta pessoa também","rSend":"Enviar denúncia","rDone":"Denúncia enviada. O admin vai verificar.","sureBlock":"Bloquear mesmo?","blockedT":"Bloqueado","err":"Algo deu errado. Tente de novo em breve.","notReady":"Ainda não está pronto."},
 ru:{"blist":"Заблокированные","bell":"Уведомления","none":"Новых уведомлений нет.","mention":"{0} упомянул(а) вас","mentionc":"{0} упомянул(а) вас в чате","coin":"{0} отправил(а) вам Hub Coin 🎁","comment":"{0} прокомментировал(а) ваш пост","like":"{0} понравился ваш пост","friend":"{0} отправил(а) вам запрос в друзья","dm":"{0} отправил(а) вам сообщение","invite":"{0} приглашает вас в комнату {1} (код {2})","inviteOld":"Приглашение от {0} истекло","invBtn":"➕ Пригласить","invDone":"Приглашение отправлено","invFail":"Не удалось отправить приглашение. Попробуйте позже.","feedback":"Администратор увидел ваш отзыв","report":"Администратор обработал вашу жалобу","clear":"Очистить всё","msg":"💬 Сообщение","dmPh":"Отправить сообщение","send":"Отправить","dmEmpty":"Сообщений пока нет.","dmOnly":"Писать друг другу могут только друзья.","block":"🚫 Заблокировать","unblock":"Разблокировать","blocked":"Вы заблокировали этого человека. Его посты и чат скрыты.","report_":"🚩 Пожаловаться","rTitle":"Пожаловаться","rWhy":"Причина","r1":"Спам · реклама","r2":"Оскорбления · травля","r3":"Неприемлемое фото","r4":"Другое","rMore":"Подробности (необязательно)","rBlock":"Также заблокировать этого человека","rSend":"Отправить жалобу","rDone":"Жалоба отправлена. Администратор посмотрит.","sureBlock":"Точно заблокировать?","blockedT":"Заблокировано","err":"Что-то пошло не так. Попробуйте позже.","notReady":"Ещё не готово."},
 tr:{"blist":"Engellenenler","bell":"Bildirimler","none":"Yeni bildirim yok.","mention":"{0} senden bahsetti","mentionc":"{0} sohbette senden bahsetti","coin":"{0} sana Hub Coin gönderdi 🎁","comment":"{0} gönderine yorum yaptı","like":"{0} gönderini beğendi","friend":"{0} sana arkadaşlık isteği gönderdi","dm":"{0} sana mesaj gönderdi","invite":"{0} seni bir {1} odasına davet etti (kod {2})","inviteOld":"{0} kişisinin daveti sona erdi","invBtn":"➕ Davet et","invDone":"Davet gönderildi","invFail":"Davet gönderilemedi. Birazdan tekrar dene.","feedback":"Yönetici geri bildirimini gördü","report":"Yönetici şikâyetini ele aldı","clear":"Hepsini temizle","msg":"💬 Mesaj","dmPh":"Mesaj gönder","send":"Gönder","dmEmpty":"Henüz mesaj yok.","dmOnly":"Yalnızca arkadaşlar mesajlaşabilir.","block":"🚫 Engelle","unblock":"Engeli kaldır","blocked":"Bu kişiyi engelledin. Gönderileri ve sohbeti gizli.","report_":"🚩 Şikâyet et","rTitle":"Şikâyet et","rWhy":"Sebep","r1":"Spam · reklam","r2":"Hakaret · taciz","r3":"Uygunsuz fotoğraf","r4":"Diğer","rMore":"Ayrıntılar (isteğe bağlı)","rBlock":"Bu kişiyi de engelle","rSend":"Şikâyeti gönder","rDone":"Şikâyet edildi. Yönetici bakacak.","sureBlock":"Engellensin mi?","blockedT":"Engellendi","err":"Bir şeyler ters gitti. Birazdan tekrar dene.","notReady":"Henüz hazır değil."},
 it:{"blist":"Bloccati","bell":"Notifiche","none":"Nessuna nuova notifica.","mention":"{0} ti ha menzionato","mentionc":"{0} ti ha menzionato in chat","coin":"{0} ti ha inviato Hub Coin 🎁","comment":"{0} ha commentato il tuo post","like":"A {0} piace il tuo post","friend":"{0} ti ha inviato una richiesta di amicizia","dm":"{0} ti ha inviato un messaggio","invite":"{0} ti ha invitato in una stanza di {1} (codice {2})","inviteOld":"L'invito di {0} è scaduto","invBtn":"➕ Invita","invDone":"Invito inviato","invFail":"Impossibile inviare l'invito. Riprova tra poco.","feedback":"L'admin ha visto il tuo feedback","report":"L'admin ha gestito la tua segnalazione","clear":"Cancella tutto","msg":"💬 Messaggio","dmPh":"Invia un messaggio","send":"Invia","dmEmpty":"Ancora nessun messaggio.","dmOnly":"Solo gli amici possono scriversi.","block":"🚫 Blocca","unblock":"Sblocca","blocked":"Hai bloccato questa persona. I suoi post e la sua chat sono nascosti.","report_":"🚩 Segnala","rTitle":"Segnala","rWhy":"Motivo","r1":"Spam · pubblicità","r2":"Insulti · molestie","r3":"Foto inappropriata","r4":"Altro","rMore":"Dettagli (facoltativo)","rBlock":"Blocca anche questa persona","rSend":"Invia segnalazione","rDone":"Segnalato. L'admin darà un'occhiata.","sureBlock":"Bloccare davvero?","blockedT":"Bloccati","err":"Qualcosa è andato storto. Riprova tra poco.","notReady":"Non ancora pronto."},
 pl:{"blist":"Zablokowani","bell":"Powiadomienia","none":"Brak nowych powiadomień.","mention":"{0} oznaczył cię","mentionc":"{0} oznaczył cię na czacie","coin":"{0} wysłał ci Hub Coin 🎁","comment":"{0} skomentował twój wpis","like":"{0} polubił twój wpis","friend":"{0} wysłał ci zaproszenie do znajomych","dm":"{0} wysłał ci wiadomość","invite":"{0} zaprosił cię do pokoju {1} (kod {2})","inviteOld":"Zaproszenie od {0} wygasło","invBtn":"➕ Zaproś","invDone":"Wysłano zaproszenie","invFail":"Nie udało się wysłać zaproszenia. Spróbuj za chwilę.","feedback":"Admin zobaczył twoją opinię","report":"Admin zajął się twoim zgłoszeniem","clear":"Wyczyść wszystko","msg":"💬 Wiadomość","dmPh":"Wyślij wiadomość","send":"Wyślij","dmEmpty":"Brak wiadomości.","dmOnly":"Tylko znajomi mogą do siebie pisać.","block":"🚫 Zablokuj","unblock":"Odblokuj","blocked":"Zablokowałeś tę osobę. Jej wpisy i czat są ukryte.","report_":"🚩 Zgłoś","rTitle":"Zgłoś","rWhy":"Powód","r1":"Spam · reklamy","r2":"Obelgi · nękanie","r3":"Nieodpowiednie zdjęcie","r4":"Inne","rMore":"Szczegóły (opcjonalnie)","rBlock":"Zablokuj też tę osobę","rSend":"Wyślij zgłoszenie","rDone":"Zgłoszono. Admin to sprawdzi.","sureBlock":"Na pewno zablokować?","blockedT":"Zablokowani","err":"Coś poszło nie tak. Spróbuj za chwilę.","notReady":"Jeszcze niegotowe."},
 ar:{"blist":"المحظورون","bell":"الإشعارات","none":"لا إشعارات جديدة.","mention":"أشار إليك {0}","mentionc":"أشار إليك {0} في الدردشة","coin":"أرسل إليك {0} عملات Hub Coin 🎁","comment":"علّق {0} على منشورك","like":"أُعجب {0} بمنشورك","friend":"أرسل إليك {0} طلب صداقة","dm":"أرسل إليك {0} رسالة","invite":"دعاك {0} إلى غرفة {1} (الرمز {2})","inviteOld":"انتهت صلاحية دعوة {0}","invBtn":"➕ دعوة","invDone":"تم إرسال الدعوة","invFail":"تعذر إرسال الدعوة. حاول مرة أخرى قريبًا.","feedback":"اطّلع المشرف على ملاحظتك","report":"عالج المشرف بلاغك","clear":"مسح الكل","msg":"💬 رسالة","dmPh":"أرسل رسالة","send":"إرسال","dmEmpty":"لا رسائل بعد.","dmOnly":"يمكن للأصدقاء فقط مراسلة بعضهم.","block":"🚫 حظر","unblock":"إلغاء الحظر","blocked":"لقد حظرت هذا الشخص. منشوراته ودردشته مخفية.","report_":"🚩 إبلاغ","rTitle":"إبلاغ","rWhy":"السبب","r1":"رسائل مزعجة · إعلانات","r2":"إساءة · تحرش","r3":"صورة غير لائقة","r4":"أخرى","rMore":"التفاصيل (اختياري)","rBlock":"احظر هذا الشخص أيضًا","rSend":"أرسل البلاغ","rDone":"تم الإبلاغ. سيطّلع المشرف عليه.","sureBlock":"هل تريد الحظر فعلًا؟","blockedT":"المحظورون","err":"حدث خطأ ما. حاول مرة أخرى قريبًا.","notReady":"غير جاهز بعد."},
 nw:{"blist":"Unpersoned","bell":"Telescreens","none":"No new messages from the Party.","mention":"{0} mentioned you","mentionc":"{0} mentioned you in speakwrite","coin":"{0} gived you Hub Plenty 🎁","comment":"{0} commented on your speakwrite","like":"{0} liked your speakwrite","friend":"{0} gived you comrade ask","dm":"{0} gived you speakwrite","invite":"{0} summoned you to {1} place (cipher {2})","inviteOld":"{0}’s summon have expired","invBtn":"➕ Summon","invDone":"Summon gived","invFail":"Uncan give summon. Redo plusnow.","feedback":"Big Brother has seen your feedback","report":"Big Brother has handled your report","clear":"Clear all","msg":"💬 Speakwrite","dmPh":"Give speakwrite","send":"Give","dmEmpty":"Unspeakwrites yet.","dmOnly":"Only comrades can speakwrite all unsame.","block":"🚫 Unperson","unblock":"Unblock","blocked":"You unpersoned this comrade. Their speakwrites plus speakwrite is unseen.","report_":"🚩 Report to thinkpol","rTitle":"Report to thinkpol","rWhy":"Reason","r1":"Spam · ads","r2":"Abuse · harassment","r3":"Inappropriate telepic","r4":"Unsame","rMore":"Details (unmust)","rBlock":"Plus unperson this comrade","rSend":"Give report to thinkpol","rDone":"Reported. Thinkpol will take a look.","sureBlock":"Unperson for sure?","blockedT":"Unpersoned","err":"Thing goed ungood. Redo plusnow.","notReady":"Unready yet."},
 gk:{"blist":"막힌","bell":"통지들","none":"아니요 새로운 통지들.","mention":"{0} 언급된 당신","mentionc":"{0} 언급된 당신 안에 수다","coin":"{0} 보낸 당신 바퀴통 동전 🎁","comment":"{0} 논평했다 위에 당신의 기둥","like":"{0} 처럼했다 당신의 기둥","friend":"{0} 보낸 당신 하나의 친구 요청","dm":"{0} 보낸 당신 하나의 전갈","invite":"{0} 초대된 당신 에게 하나의 {1} 방 (암호 {2})","inviteOld":"{0}님의 초대하기가 지났습니다","invBtn":"➕ 초대하다!","invDone":"초대하다 보낸","invFail":"할 수 있었다 아니다 보내다 그 초대하다. 시도하다 다시 곧.","feedback":"그 행정 가지다 보인 당신의 되먹임","report":"그 행정 가지다 손잡이 달린 당신의 보고서","clear":"맑은 모든","msg":"💬 전갈","dmPh":"보내다 하나의 전갈","send":"보내다!","dmEmpty":"아니요 전갈들 아직.","dmOnly":"오직 친구들 깡통 전갈 각각 다른.","block":"🚫 구역","unblock":"Unblock","blocked":"당신 막힌 이것 사람. 그들의 기둥들 그리고 수다 이다 hidden.","report_":"🚩 보고서","rTitle":"보고서","rWhy":"Reason","r1":"Spam · ads","r2":"Abuse · harassment","r3":"Inappropriate 사진","r4":"다른","rMore":"Details (선택적인)","rBlock":"또한 구역 이것 사람","rSend":"보내다 보고서","rDone":"보고서했다. 그 행정 의지 가지고 가다 하나의 보다.","sureBlock":"구역 위하여 확실한?","blockedT":"막힌","err":"무언가 갔다 틀린. 시도하다 다시 곧.","notReady":"아니다 준비된 아직."}
};
var N=NL[lang()]||NL.en, invMap={}, myRoom=null, notes=[], noteNames={}, noteChan=null, blocks={}, dmUnread={}, dmWith=null, dmRows=[], dmPoll=null;
var NCSS='[data-ff-account] .ffa-wrap{white-space:nowrap}.ffa-bell{position:relative;background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;padding:6px 9px;font-size:15px;cursor:pointer;margin-right:6px;line-height:1.2;vertical-align:middle}.ffa-bell:hover{border-color:var(--fry,#d9b45f)}'+
 '.ffa-bell .ffa-nb{position:absolute;top:-6px;right:-6px;margin:0}'+
 '.ffa-notes{position:absolute;right:0;top:calc(100% + 6px);width:min(340px,calc(100vw - 24px));max-height:min(420px,70vh);overflow:auto;background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:12px;padding:6px;z-index:2147482000;box-shadow:0 12px 30px rgba(0,0,0,.45);display:none;text-align:left;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif}'+
 '.ffa-notes h5{margin:4px 8px 6px;font-size:13px;color:var(--ffw-dim,#a39c8c);display:flex;justify-content:space-between}.ffa-notes h5 a{color:var(--ffw-dim,#a39c8c);cursor:pointer;font-weight:600}'+
 '.ffa-notes .nt{display:block;width:100%;text-align:left;background:none;border:0;color:var(--ffw-tx,#ece6d8);font:inherit;font-size:13.5px;padding:9px 10px;border-radius:8px;cursor:pointer;line-height:1.4}.ffa-notes .nt:hover{background:var(--ffw-hv,#262420)}.ffa-notes .nt.new{background:rgba(217,180,95,.10)}'+
 '.ffa-notes .nt small{display:block;color:var(--ffw-dim,#a39c8c);font-size:11.5px;margin-top:2px}.ffa-notes .e{color:var(--ffw-dim,#a39c8c);font-size:13px;padding:12px 10px}'+
 '#ffaDM,#ffaRep{position:fixed;inset:0;z-index:2147482450;background:var(--ffw-ov,rgba(5,6,10,.72));display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif}'+
 '#ffaDM .b,#ffaRep .b{width:100%;max-width:420px;max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:var(--ffw-bg,#171717);border:1px solid var(--ffw-ln,#2e2b25);border-radius:16px;padding:16px;color:var(--ffw-tx,#ece6d8);box-shadow:0 20px 50px rgba(0,0,0,.5);box-sizing:border-box}'+
 '#ffaDM .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}#ffaDM .hd b{flex:1;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}'+
 '#ffaDM .hd button,#ffaRep button.x{background:none;border:0;color:var(--ffw-dim,#a39c8c);font-size:13px;cursor:pointer;padding:4px 6px;border-radius:6px}#ffaDM .hd button:hover{color:var(--ffw-tx,#ece6d8);background:var(--ffw-hv,#262420)}#ffaDM .hd .x,#ffaRep .x{font-size:20px;line-height:1}'+
 '#ffaDM .ms{flex:1;min-height:240px;height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px 2px;overscroll-behavior:contain}'+
 '#ffaDM .m{max-width:80%;align-self:flex-start;background:var(--ffw-in,#1a2030);border:1px solid var(--ffw-ln,#2e2b25);border-radius:12px;padding:7px 11px;font-size:14.5px;white-space:pre-wrap;word-break:break-word}#ffaDM .m.me{align-self:flex-end;background:rgba(217,180,95,.16);border-color:rgba(217,180,95,.35)}'+
 '#ffaDM .m small{display:block;color:var(--ffw-dim,#a39c8c);font-size:11px;margin-top:2px}#ffaDM .e,#ffaRep .e{color:var(--ffw-dim,#a39c8c);font-size:13px;padding:8px 2px}#ffaDM .w{color:var(--ffw-err,#ff9b7a);font-size:13px;min-height:0}'+
 '#ffaDM form{display:flex;gap:8px;margin-top:8px}#ffaDM input,#ffaRep textarea,#ffaRep select{flex:1;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:1px solid var(--ffw-ln,#2e2b25);background:var(--ffw-in,#0e0e0e);color:var(--ffw-tx,#ece6d8);font:inherit;font-size:16px}'+
 '#ffaDM form button,#ffaRep .go{border:0;border-radius:9px;padding:9px 14px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,var(--fry,#d9b45f),var(--fry2,#b8923a));color:#1a1206;white-space:nowrap}'+
 '#ffaRep h3{margin:0 0 10px;font-size:18px;display:flex;justify-content:space-between}#ffaRep label{display:block;font-size:13px;color:var(--ffw-dim,#a39c8c);margin:8px 0 4px}#ffaRep .ck{display:flex;gap:8px;align-items:center;color:var(--ffw-tx,#ece6d8);font-size:14px;margin:10px 0}#ffaRep .ck input{width:auto}#ffaRep .go{margin-top:8px}#ffaRep .m{color:#ffd36b;font-size:13.5px;min-height:0;margin-top:8px}'+
 '#ffaFriends .row .nm{min-width:64px}#ffaFriends .row .tg{flex-shrink:1;min-width:0}#ffaFriends .row .dmb{position:relative}#ffaFriends .row .dmb .ffa-badge{position:absolute;top:-7px;right:-7px;margin:0}';
function ncss(){ fcss(); if(document.getElementById('ffaNCss')) return; var s=document.createElement('style'); s.id='ffaNCss'; s.textContent=NCSS; document.head.appendChild(s); }
function ago2(iso){ var t=Date.parse(iso), m=Math.max(0,Math.round((Date.now()-t)/60000)); return m<1?F.now:(m<60?fmt(F.mn,m):(m<1440?fmt(F.hr,Math.round(m/60)):fmt(F.dy,Math.round(m/1440)))); }
function noteText(n){ var nm=noteNames[n.actor_id]||'???', t=N[n.kind]||NL.en[n.kind]||'';
  if(n.kind==='invite'){ var v=invMap[n.ref]; if(!v||!inviteLive(v)) return fmt(N.inviteOld||NL.en.inviteOld,nm); return fmt(t,nm).replace('{1}',GNAME[v.game]||v.game).replace('{2}',v.code); }
  return fmt(t,nm); }
function inviteLive(v){ var t=Date.parse(v&&v.created_at); return !!t&&Date.now()-t<30*60*1000; }
function inviteUrl(v){ return HUB+v.path+(v.path.indexOf('?')<0?'?':'&')+'join='+encodeURIComponent(v.code)+'&room='+encodeURIComponent(v.code); }
async function loadNotes(){
  if(!sb||!user){ notes=[]; return; }
  try{ var r=await sb.from('ff_notes').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(40); if(r.error) return; notes=(r.data||[]).filter(function(n){ return npOn(n.kind); }); }catch(e){ return; }
  var ids=notes.map(function(n){ return n.actor_id; }).filter(function(x,i,a){ return x&&!noteNames[x]&&a.indexOf(x)===i; });
  if(ids.length){ var p=await sb.from('profiles').select('id,username,display_name').in('id',ids); ((p&&p.data)||[]).forEach(function(x){ noteNames[x.id]=nickOf(x); }); }
  var iv=notes.filter(function(n){ return n.kind==='invite'&&n.ref&&!invMap[n.ref]; }).map(function(n){ return n.ref; });
  if(iv.length) try{ var q=await sb.from('ff_invites').select('id,game,code,path,created_at').in('id',iv); ((q&&q.data)||[]).forEach(function(x){ invMap[x.id]=x; }); }catch(e){}
  bellBadge();
}
async function loadBlocks(){ blocks={}; if(!sb||!user) return; try{ var r=await sb.from('ff_blocks').select('blocked_id').eq('user_id',user.id); ((r&&!r.error&&r.data)||[]).forEach(function(x){ blocks[x.blocked_id]=1; }); }catch(e){}
  var ids=Object.keys(blocks).filter(function(x){ return !noteNames[x]; }); if(ids.length) try{ var p=await sb.from('profiles').select('id,username,display_name').in('id',ids); ((p&&p.data)||[]).forEach(function(x){ noteNames[x.id]=nickOf(x); }); }catch(e){}
  blocksChanged(); fpaint(); }
async function loadDmUnread(){ dmUnread={}; if(!sb||!user) return; try{ var r=await sb.from('ff_dm').select('sender_id').eq('recipient_id',user.id).is('read_at',null).limit(500); ((r&&!r.error&&r.data)||[]).forEach(function(x){ dmUnread[x.sender_id]=(dmUnread[x.sender_id]||0)+1; }); }catch(e){} }
var NGRP={mentionc:'mention',feedback:'admin',report:'admin'};
function npGet(){ try{ return JSON.parse(localStorage.getItem(userKey('ffNotePrefs'))||'{}')||{}; }catch(e){ return {}; } }
function npSet(k,on){ var p=npGet(); if(on) delete p[k]; else p[k]=false; try{ localStorage.setItem(userKey('ffNotePrefs'),JSON.stringify(p)); }catch(e){} }
function npOn(kind){ return npGet()[NGRP[kind]||kind]!==false; }
function unreadNotes(){ return notes.filter(function(n){ return !n.read; }).length; }
function bellBadge(){ var n=unreadNotes(), bs=document.querySelectorAll('.ffa-nb'); for(var i=0;i<bs.length;i++){ bs[i].textContent=n>9?'9+':String(n); bs[i].style.display=n?'':'none'; } }
function socialPaint(){
  if(!user) return; ncss();
  var ws=document.querySelectorAll('[data-ff-account] .ffa-wrap'); for(var i=0;i<ws.length;i++){ var w=ws[i]; if(w.querySelector('.ffa-bell')) continue;
    var b=document.createElement('button'); b.type='button'; b.className='ffa-bell'; b.title=N.bell; b.setAttribute('aria-label',N.bell); b.innerHTML='🔔<i class="ffa-badge ffa-nb" style="display:none;font-style:normal"></i>';
    var panel=document.createElement('span'); panel.className='ffa-notes'; w.insertBefore(panel, w.firstChild); w.insertBefore(b, w.firstChild);
    (function(b,panel){ b.onclick=function(e){ e.stopPropagation(); var open=panel.style.display==='block'; closeMenus(); if(open) return; panel.style.display='block'; paintNotes(panel); markRead(); }; panel.onclick=function(e){ e.stopPropagation(); }; })(b,panel); }
  bellBadge();
}
function paintNotes(panel){
  panel.innerHTML='<h5><span>🔔 '+esc(N.bell)+'</span>'+(notes.length?'<a data-a="clear">'+esc(N.clear)+'</a>':'')+'</h5>';
  if(!notes.length){ panel.insertAdjacentHTML('beforeend','<div class="e">'+esc(N.none)+'</div>'); }
  notes.forEach(function(n){ var b=document.createElement('button'); b.type='button'; b.className='nt'+(n.read?'':' new'); b.innerHTML=esc(noteText(n))+'<small>'+esc(ago2(n.created_at))+'</small>'; b.onclick=function(){ closeMenus(); goNote(n); }; panel.appendChild(b); });
  var c=panel.querySelector('[data-a=clear]'); if(c) c.onclick=async function(){ try{ await sb.from('ff_notes').delete().eq('user_id',user.id); }catch(e){} notes=[]; bellBadge(); paintNotes(panel); };
}
async function markRead(){ if(!unreadNotes()) return; var ids=notes.filter(function(n){ return !n.read; }).map(function(n){ return n.id; }); notes.forEach(function(n){ n.read=true; }); bellBadge(); try{ await sb.from('ff_notes').update({read:true}).in('id',ids); }catch(e){} }
/* 챗 화면에서 그 사람과의 대화를 보고 있으면 '채팅을 보냈어요' 알림은 바로 읽음 처리 (챗 화면이 FFAuth.readChat(보는 사람들 id 목록) 을 불러요) */
async function readChat(ids){ if(!sb||!user||!ids||!ids.length) return; var hit=notes.filter(function(n){ return n.kind==='chat'&&!n.read&&ids.indexOf(n.actor_id)>=0; }); if(!hit.length) return;
  hit.forEach(function(n){ n.read=true; }); bellBadge(); try{ await sb.from('ff_notes').update({read:true}).eq('user_id',user.id).eq('kind','chat').in('actor_id',ids).eq('read',false); }catch(e){} }
function goNote(n){
  var hubUrl=HUB;
  if(n.kind==='friend') return openFriends();
  if(n.kind==='invite'){ var v=invMap[n.ref]; if(v&&inviteLive(v)&&/^[a-z0-9_.\/-]+\.html$/i.test(v.path)&&v.path.indexOf('..')<0) window.open(inviteUrl(v),'_blank'); else toast(noteText(n)); return; }
  if(n.kind==='dm') return openDM(n.actor_id);
  if(n.kind==='chat'){ location.href='https://frenchfries777.com/chat/?msg='+encodeURIComponent(n.ref); return; }
  if(n.kind==='coin'){ if(window.FFHub&&FFHub.coin) return FFHub.coin(); location.href=hubUrl+'#coin'; return; }
  if(n.kind==='mentionc'){ if(window.FFHub) return FFHub.tab('chat'); location.href=hubUrl+'#chat'; return; }
  if(n.kind==='comment'||n.kind==='like'||n.kind==='mention'||n.kind==='friendpost'){ if(window.FFHub) return FFHub.openPost(n.ref); location.href=hubUrl+'?post='+encodeURIComponent(n.ref)+'#community'; return; }
  if(window.FFHub) return FFHub.tab('fb'); location.href=hubUrl+'#feedback';
}
function watchNotes(){
  if(noteChan){ try{ sb.removeChannel(noteChan); }catch(e){} noteChan=null; }
  if(!sb||!user) return;
  try{ noteChan=sb.channel('ffa-notes-'+user.id)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'ff_notes',filter:'user_id=eq.'+user.id},function(pl){ loadNotes().then(function(){ var n=pl&&pl.new; if(n&&n.kind==='dm'&&dmWith&&n.actor_id===dmWith){ seenDM(); return; } if(n&&n.kind==='chat'&&typeof window.ffChatViewing==='function'&&window.ffChatViewing(n.actor_id)){ readChat([n.actor_id]); return; } if(n&&n.kind!=='friend'&&npOn(n.kind)&&npGet().toast!==false){ toast(noteText(n)); var tt=document.getElementById('ffaToast'); if(tt) tt.querySelector('button').onclick=function(){ tt.remove(); goNote(n); }; } }); })
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'ff_dm',filter:'recipient_id=eq.'+user.id},function(pl){ var m=pl&&pl.new; if(!m) return; if(dmWith===m.sender_id){ if(!dmRows.some(function(x){ return x.id===m.id; })) dmRows.push(m); paintDM(); seenDM(); } else { dmUnread[m.sender_id]=(dmUnread[m.sender_id]||0)+1; fpaint(); } })
    .subscribe(); }catch(e){}
}
/* block / report */
async function sendInvite(uid){ if(!sb||!user||!myRoom) return false;
  try{ var r=await sb.rpc('ff_invite',{p_to:uid,p_game:myRoom.game,p_code:myRoom.code,p_path:myRoom.path}); return !(r&&r.error); }catch(e){ return false; } }
function setRoom(r){ myRoom=(r&&r.game&&r.code&&r.path)?{game:String(r.game),code:String(r.code),path:String(r.path)}:null; try{ fpaint(); }catch(e){} }
function isBlocked(id){ return !!blocks[id]; }
function blocksChanged(){ try{ window.dispatchEvent(new Event('ffblocks')); }catch(e){} }
async function block(id, on){ if(!sb||!user||!id||id===user.id) return {error:true}; var r=on===false?await sb.from('ff_blocks').delete().eq('user_id',user.id).eq('blocked_id',id):await sb.from('ff_blocks').insert({blocked_id:id});
  if(!r.error){ if(on===false) delete blocks[id]; else blocks[id]=1; blocksChanged(); } return r; }
function openReport(o){ /* o: {kind:'post'|'comment'|'chat'|'user', id, user, text} */
  if(!sb) return; if(!user) return openLogin(); ncss();
  var el=document.getElementById('ffaRep'); if(!el){ el=document.createElement('div'); el.id='ffaRep'; el.setAttribute('data-notr',''); document.body.appendChild(el); el.addEventListener('click',function(e){ if(e.target===el) el.style.display='none'; }); }
  el.innerHTML='<form class="b"><h3><span>'+esc(N.rTitle)+'</span><button type="button" class="x">×</button></h3><label>'+esc(N.rWhy)+'</label><select name="w"><option>'+esc(N.r1)+'</option><option>'+esc(N.r2)+'</option><option>'+esc(N.r3)+'</option><option>'+esc(N.r4)+'</option></select>'+
    '<label>'+esc(N.rMore)+'</label><textarea name="d" rows="3" maxlength="400"></textarea>'+(o.user&&o.user!==user.id?'<label class="ck"><input type="checkbox" name="b"> '+esc(N.rBlock)+'</label>':'')+'<button class="go">'+esc(N.rSend)+'</button><div class="m"></div></form>';
  el.style.display='flex'; el.querySelector('.x').onclick=function(){ el.style.display='none'; };
  el.querySelector('form').onsubmit=async function(e){ e.preventDefault(); var f=this, m=f.querySelector('.m'), go=f.querySelector('.go'); go.disabled=true;
    var reason=f.w.value+(f.d.value.trim()?' - '+f.d.value.trim():'');
    var r=await sb.from('ff_reports').insert({kind:o.kind, target_id:o.id||null, target_user:o.user||null, reason:reason.slice(0,500), snapshot:String(o.text||'').slice(0,600)});
    if(r.error){ go.disabled=false; m.textContent=/does not exist|schema cache|PGRST20/i.test(String(r.error.message||'')+' '+r.error.code)?N.notReady:(/too many/i.test(String(r.error.message))?N.err:N.err); return; }
    if(f.b&&f.b.checked) await block(o.user);
    m.textContent=N.rDone; setTimeout(function(){ el.style.display='none'; },1400); };
}
/* 1:1 messages (friends only) */
function dmModal(){
  ncss(); var el=document.getElementById('ffaDM'); if(el) return el;
  el=document.createElement('div'); el.id='ffaDM'; el.setAttribute('data-notr','');
  el.innerHTML='<div class="b"><div class="hd"><b></b><button type="button" class="rp"></button><button type="button" class="bk"></button><button type="button" class="x" aria-label="'+esc(T.close)+'">×</button></div><div class="ms"></div><div class="w"></div><form><input maxlength="1000" autocomplete="off"><button></button></form></div>';
  document.body.appendChild(el);
  el.addEventListener('click',function(e){ if(e.target===el) closeDM(); }); el.querySelector('.x').onclick=closeDM;
  el.querySelector('.hd b').onclick=function(){ if(dmWith) openProfile(dmWith); };
  el.querySelector('form').onsubmit=async function(e){ e.preventDefault(); var i=this.querySelector('input'), v=i.value.trim(); if(!v||!dmWith) return; i.value='';
    var r=await sb.from('ff_dm').insert({recipient_id:dmWith, body:v}).select().single(); var w=el.querySelector('.w');
    if(r.error){ i.value=v; w.textContent=/row-level|policy/i.test(String(r.error.message||''))?N.dmOnly:(/does not exist|schema cache|PGRST20/i.test(String(r.error.message||'')+' '+r.error.code)?N.notReady:N.err); return; }
    w.textContent=''; if(r.data&&!dmRows.some(function(x){ return x.id===r.data.id; })) dmRows.push(r.data); paintDM(); };
  return el;
}
function closeDM(){ var el=document.getElementById('ffaDM'); if(el) el.style.display='none'; dmWith=null; clearInterval(dmPoll); dmPoll=null; }
async function openDM(id){
  if(!sb) return; if(!user) return openLogin(); closeMenus(); var el=dmModal(); dmWith=id; dmRows=[];
  var nm=noteNames[id]; var f=friends.filter(function(x){ return x.otherId===id; })[0]; if(f) nm=f.name;
  if(!nm){ try{ var p=await sb.from('profiles').select('id,username,display_name').eq('id',id).single(); nm=p&&p.data?nickOf(p.data):'???'; }catch(e){ nm='???'; } }
  el.querySelector('.hd b').textContent=nm; el.querySelector('input').placeholder=N.dmPh; el.querySelector('form button').textContent=N.send;
  var rp=el.querySelector('.rp'), bk=el.querySelector('.bk'); rp.textContent=N.report_; bk.textContent=isBlocked(id)?N.unblock:N.block;
  rp.onclick=function(){ openReport({kind:'user', user:id, text:dmRows.filter(function(x){ return x.sender_id===id; }).slice(-3).map(function(x){ return x.body; }).join(' / ')}); };
  bk.onclick=async function(){ if(isBlocked(id)){ await block(id,false); bk.textContent=N.block; paintDM(); return; } if(!bk.dataset.s){ bk.dataset.s=1; bk.textContent=N.sureBlock; setTimeout(function(){ delete bk.dataset.s; if(!isBlocked(id)) bk.textContent=N.block; },3000); return; } delete bk.dataset.s; await block(id); bk.textContent=N.unblock; paintDM(); };
  el.querySelector('.w').textContent=''; el.style.display='flex'; paintDM(); await pullDM(); seenDM();
  clearInterval(dmPoll); dmPoll=setInterval(function(){ if(dmWith&&document.visibilityState!=='hidden') pullDM().then(seenDM); }, 6000);
  setTimeout(function(){ try{ el.querySelector('input').focus(); }catch(e){} },30);
}
async function pullDM(){
  if(!dmWith) return; var me=user.id, o=dmWith;
  var r=await sb.from('ff_dm').select('*').or('and(sender_id.eq.'+me+',recipient_id.eq.'+o+'),and(sender_id.eq.'+o+',recipient_id.eq.'+me+')').order('created_at',{ascending:false}).limit(100);
  if(r.error){ var el=document.getElementById('ffaDM'); if(el) el.querySelector('.w').textContent=/does not exist|schema cache|PGRST20/i.test(String(r.error.message||'')+' '+r.error.code)?N.notReady:''; return; }
  if(dmWith!==o) return; dmRows=(r.data||[]).reverse(); paintDM();
}
async function seenDM(){ if(!dmWith) return; var o=dmWith; delete dmUnread[o]; fpaint();
  /* 이 사람의 대화창을 열면 🔔 알림에 쌓인 그 사람의 메시지 알림도 읽음 처리해서 숫자가 바로 사라져요 */
  var dn=notes.filter(function(n){ return n.kind==='dm'&&n.actor_id===o&&!n.read; }); if(dn.length){ dn.forEach(function(n){ n.read=true; }); bellBadge(); try{ sb.from('ff_notes').update({read:true}).in('id',dn.map(function(n){ return n.id; })).then(function(){},function(){}); }catch(e){} }
  try{ await sb.from('ff_dm').update({read_at:new Date().toISOString()}).eq('recipient_id',user.id).eq('sender_id',o).is('read_at',null); }catch(e){} }
function paintDM(){
  var el=document.getElementById('ffaDM'); if(!el||!dmWith) return; var box=el.querySelector('.ms'), stick=box.scrollHeight-box.scrollTop-box.clientHeight<60||!box.dataset.once; box.innerHTML='';
  if(isBlocked(dmWith)){ box.innerHTML='<div class="e">'+esc(N.blocked)+'</div>'; return; }
  if(!dmRows.length) box.innerHTML='<div class="e">'+esc(N.dmEmpty)+'</div>';
  dmRows.forEach(function(m){ var d=document.createElement('div'); d.className='m'+(m.sender_id===user.id?' me':''); d.textContent=m.body; var s=document.createElement('small'); s.textContent=ago2(m.created_at); d.appendChild(s); box.appendChild(d); });
  if(stick){ box.dataset.once=1; box.scrollTop=box.scrollHeight; }
}
subs.push(function(u){ notes=[]; blocks={}; dmUnread={}; bellBadge(); watchNotes(); if(u){ loadBlocks(); loadDmUnread().then(fpaint); loadNotes().then(function(){ socialPaint(); }); } else closeDM(); });
setInterval(function(){ if(user) loadNotes().catch(function(){}); }, 5*60*1000);

/* ---- 📊 투표 버튼: 열린 투표가 있을 때만 계정 버튼 왼쪽에 떠요 (관리자는 투표를 올릴 수 있게 늘 보여요).
   아직 안 한 투표가 있으면 빨간 숫자. 누르면 허브의 투표 창 (다른 사이트에서는 허브로 이동) ---- */
var VT={ko:'투표',en:'Vote',es:'Votar',fr:'Vote',de:'Umfrage',ja:'投票',zh:"投票",pt:"Votar",ru:"Опрос",tr:"Oylama",it:"Vota",pl:"Głosuj",ar:"صوّت",nw:"Goodthinkvote",gk:"투표"}, vState={show:false, todo:0};
async function pollCheck(){
  if(!sb) return; var st={show:false, todo:0};
  try{
    var r=await sb.from('ff_polls').select('id,ends_at').eq('active',true).limit(30), now=Date.now();
    var open=((r&&!r.error&&r.data)||[]).filter(function(x){ return !x.ends_at||Date.parse(x.ends_at)>now; }).map(function(x){ return x.id; });
    st.show=open.length>0;
    if(user){
      if(open.length){ var v=await sb.from('ff_votes').select('poll_id').eq('user_id',user.id).in('poll_id',open); var done={}; ((v&&!v.error&&v.data)||[]).forEach(function(x){ done[x.poll_id]=1; }); st.todo=open.filter(function(id){ return !done[id]; }).length; }
      if(!st.show){ var a=await sb.rpc('ff_is_admin'); if(a&&a.data===true) st.show=true; }
    }
  }catch(e){}
  vState=st; votePaint();
}
function votePaint(){
  if(!document.getElementById('ffa-vcss')){ var c=document.createElement('style'); c.id='ffa-vcss';
    c.textContent='.ffa-vote{position:relative;background:var(--ffw-bg,#171717);color:var(--ffw-tx,#ece6d8);border:1px solid var(--ffw-ln,#2e2b25);border-radius:9px;padding:6px 9px;font-size:15px;cursor:pointer;margin-right:6px;line-height:1.2;vertical-align:middle;font-family:inherit}.ffa-vote:hover{border-color:var(--fry,#d9b45f)}.ffa-vote .t{font-size:13px;font-weight:700;margin-left:4px}.ffa-vote .ffa-vb{position:absolute;top:-6px;right:-6px;margin:0;display:inline-block;min-width:18px;height:18px;line-height:18px;border-radius:9px;background:#ff5a4f;color:#fff;font-size:11px;font-weight:800;text-align:center;padding:0 5px;box-sizing:border-box}@media(max-width:560px){.ffa-vote .t{display:none}}';
    document.head.appendChild(c); }
  var ws=document.querySelectorAll('[data-ff-account] .ffa-wrap');
  for(var i=0;i<ws.length;i++){ var w=ws[i], b=w.querySelector('.ffa-vote');
    if(!vState.show){ if(b) b.remove(); continue; }
    if(!b){ b=document.createElement('button'); b.type='button'; b.className='ffa-vote';
      b.onclick=function(e){ e.stopPropagation(); closeMenus(); if(window.FFHub&&FFHub.polls) return FFHub.polls(); location.href=HUBSITE+'#poll'; };
      var me=w.querySelector('.ffa-chip,.ffa-btn'); w.insertBefore(b, me||null); }
    var t=VT[lang()]||VT.en; b.title=t; b.setAttribute('aria-label',t);
    b.innerHTML='📊<span class="t">'+esc(t)+'</span>'+(vState.todo?'<i class="ffa-vb" style="font-style:normal">'+(vState.todo>9?'9+':vState.todo)+'</i>':''); }
}
subs.push(function(){ pollCheck(); });
setInterval(function(){ if(document.visibilityState!=='hidden') pollCheck(); }, 5*60*1000);
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible') pollCheck(); });

window.FFAuth={ guestName:gnGet, setGuestName:gnSet, openGuestName:openGuestName, welcome:welcome, ready:ready, pollCheck:pollCheck, client:function(){ return sb; }, user:function(){ return user; }, profile:function(){ return prof; }, nickname:nick,
  canEditProfile:function(){ return editOk; }, hubUrl:HUBSITE,
  onChange:function(f){ if(typeof f==='function') subs.push(f); }, onNick:function(f){ if(typeof f!=='function') return; nickSubs.push(f); ready.then(function(){ if(user){ try{ f(nick(), user, prof); }catch(e){} } }); }, setNick:setNick, refreshNick:function(){ return nickRefresh(true); }, openLogin:openLogin, openProfile:openProfile, openFriends:openFriends, friends:function(){ return friends.slice(); }, signOut:signOut, refresh:paint, syncHub:syncHub,
  openDM:openDM, readChat:readChat, setRoom:setRoom, openReport:openReport, openAcct:openAcct, notePrefs:{get:npGet,set:npSet}, userKey:userKey, lang:lang, loadDevs:loadDevs, devRole:devRole, devBadge:devBadge, block:block, isBlocked:isBlocked, blocked:function(){ return Object.assign({},blocks); } };
})();

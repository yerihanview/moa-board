// 모든 페이지가 같이 쓰는 함수 모음
// 계정 · 보드 · 카드는 Supabase(인터넷 데이터베이스)에 저장한다.
// 각 페이지는 이 파일보다 먼저 supabase-js(CDN)를 불러와야 한다.

// 공개해도 되는 값이다. 데이터는 키가 아니라 Supabase의 접근 규칙(RLS)이 지킨다.
// service_role 키는 절대 여기에 넣지 않는다.
const SUPABASE_URL = "https://ctaxkvtpvdbgtpplbjul.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN0YXhrdnRwdmRiZ3RwcGxianVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTg0NTUsImV4cCI6MjExMzE5NDQ1NX0.watODYX5oKbS0VkgujdnN5kYQoQ7nILtyN99o4mQ-NA";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// ---------- 오류 메시지 ----------

// Supabase 오류를 화면에 그대로 보여 줄 한국어 Error로 바꾼다
function friendly(error, fallback) {
  const text = String(error?.message || "");
  if (/failed to fetch|networkerror|load failed/i.test(text)) return new Error("인터넷 연결을 확인해 주세요.");
  return new Error(fallback || text || "알 수 없는 오류가 났습니다.");
}

// ---------- 계정 ----------

// 이 함수들은 실패하면 화면에 그대로 보여 줄 한국어 메시지로 Error를 던진다
async function signUp(email, password) {
  email = email.trim().toLowerCase();
  if (password.length < 6) throw new Error("비밀번호를 6자 이상으로 정해 주세요.");
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) {
    if (/already|registered/i.test(error.message)) throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
    throw friendly(error);
  }
  // 이메일 확인이 켜져 있으면 세션이 없다. 이 프로젝트는 꺼 두었다.
  if (!data.session) throw new Error("가입은 됐지만 이메일 확인이 필요합니다. 받은 편지함을 확인해 주세요.");
  return { id: data.user.id, email };
}

async function signIn(email, password) {
  email = email.trim().toLowerCase();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    if (/invalid login/i.test(error.message)) throw new Error("이메일 또는 비밀번호가 맞지 않습니다.");
    throw friendly(error);
  }
  return { id: data.user.id, email };
}

async function signOut() {
  await sb.auth.signOut();
}

// 로그인한 사람 { id, email } 또는 null. (이 기기에 저장된 로그인 정보를 읽으므로 빠르다)
async function currentUser() {
  const { data } = await sb.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 ----------

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const { data, error } = await sb
    .from("boards")
    .select("*, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false });
  if (error) throw friendly(error, "보드를 불러오지 못했습니다.");
  return data.map(({ cards, ...b }) => ({ ...b, card_count: cards?.[0]?.count ?? 0 }));
}

async function createBoard({ title, description }) {
  const user = await currentUser();
  if (!user) throw new Error("로그인이 필요합니다");
  const { data, error } = await sb
    .from("boards")
    .insert({ owner: user.id, title, description: description || null })
    .select()
    .single();
  if (error) throw friendly(error, "보드를 만들지 못했습니다.");
  return data;
}

// 보드가 없으면(또는 주소가 잘못됐으면) null
async function getBoard(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id || "")) return null;
  const { data, error } = await sb.from("boards").select("*").eq("id", id).maybeSingle();
  if (error) throw friendly(error, "보드를 불러오지 못했습니다.");
  return data;
}

// ---------- 카드 ----------

// ponytail: 최근 100장만 돌려준다. 사진이 글자로 같이 오기 때문에 많이 받으면 느리다.
// 더 필요하면 "더 보기" 페이지 나누기를 붙인다
async function listCards(boardId) {
  const { data, error } = await sb
    .from("cards")
    .select("*")
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw friendly(error, "카드를 불러오지 못했습니다.");
  return data;
}

async function addCard({ board_id, author_name, content, color, image }) {
  const { data, error } = await sb
    .from("cards")
    .insert({ board_id, author_name, content, color, image: image || null })
    .select()
    .single();
  if (error) throw friendly(error, "카드를 붙이지 못했습니다.");
  return data;
}

// 보드 주인만 지울 수 있다. 접근 규칙에 막히면 오류 없이 0장이 지워지므로 직접 확인한다
async function deleteCard(id) {
  const { data, error } = await sb.from("cards").delete().eq("id", id).select("id");
  if (error) throw friendly(error, "카드를 지우지 못했습니다.");
  if (!data.length) throw new Error("보드 주인만 지울 수 있습니다");
}

// 이 보드의 카드가 붙거나 지워지면 onChange를 부른다 (다른 사람·다른 기기 포함)
function watchCards(boardId, onChange) {
  let timer;
  const changed = () => { clearTimeout(timer); timer = setTimeout(onChange, 150); };
  sb.channel("cards-" + boardId)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId }, changed)
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "cards" }, changed)
    .subscribe();
}

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}

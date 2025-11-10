// /js/chat.js
import { supabase, currentUser } from "./supabase.js";

const matchList = document.getElementById("matchList");
const chatPanel = document.getElementById("chatPanel");
const chatBox = document.getElementById("chat");
const chatWith = document.getElementById("chatWith");
const sendBtn = document.getElementById("sendBtn");
const msgInput = document.getElementById("msgInput");

let activeMatchId = null;
let subscription = null;

async function ensureAuth() {
  const user = await currentUser();
  if (!user) location.href = "/";
  return user;
}

async function loadMatches() {
  const user = await ensureAuth();
  const { data: matches, error } = await supabase
    .from("matches")
    .select("*")
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`);

  if (error) return console.error(error);
  renderMatches(matches || []);
}

function renderMatches(matches) {
  matchList.innerHTML = "";
  if (!matches.length) {
    matchList.innerHTML =
      '<div class="muted">Noch keine Matches. Like andere Nutzer, um Matches zu erhalten.</div>';
    return;
  }
  matches.forEach((m) => {
    const partnerId = m.user_a === supabase.auth.getUser ? m.user_b : m.user_b; // placeholder
    const el = document.createElement("div");
    el.textContent = `Match • ${m.id}`;
    el.onclick = () => openChat(m.id);
    matchList.appendChild(el);
  });
}

async function openChat(matchId) {
  activeMatchId = matchId;
  chatPanel.style.display = "block";
  chatBox.innerHTML = "";
  chatWith.textContent = `Chat • ${matchId}`;

  const { data: messages, error } = await supabase
    .from("messages")
    .select("*")
    .eq("match_id", matchId)
    .order("created_at", { ascending: true });

  if (error) return console.error(error);
  messages.forEach((m) => appendMessage(m));

  // unsubscribe previous
  if (subscription) await subscription.unsubscribe();

  subscription = supabase
    .channel(`messages:match:${matchId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `match_id=eq.${matchId}`,
      },
      (payload) => {
        appendMessage(payload.new);
      }
    )
    .subscribe();
}

function appendMessage(m) {
  const p = document.createElement("div");
  p.textContent = `${m.message}`;
  p.style.padding = "6px";
  p.style.borderRadius = "8px";
  p.style.marginBottom = "6px";
  chatBox.appendChild(p);
  chatBox.scrollTop = chatBox.scrollHeight;
}

sendBtn.onclick = async () => {
  const text = msgInput.value.trim();
  if (!text || !activeMatchId) return;
  const user = await ensureAuth();
  const { error } = await supabase.from("messages").insert({
    match_id: activeMatchId,
    sender_id: user.id,
    message: text,
  });
  if (error) return console.error(error);
  msgInput.value = "";
};

loadMatches();

// /js/discover.js
import { supabase, currentUser } from "./supabase.js";

const suggestionsEl = document.getElementById("suggestions");
const reloadBtn = document.getElementById("reloadBtn");

async function ensureAuth() {
  const user = await currentUser();
  if (!user) location.href = "/";
  return user;
}

function shuffle(arr) {
  return arr.sort(() => 0.5 - Math.random());
}

async function loadSuggestions() {
  const user = await ensureAuth();

  // eigenes Profil
  const { data: me } = await supabase
    .from("profiles")
    .select("city,hobbies,user_id")
    .eq("user_id", user.id)
    .single();
  if (!me) return (location.href = "/profile.html");

  // andere Nutzer in gleicher Stadt
  const { data: others, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("city", me.city)
    .neq("user_id", user.id);

  if (error) return console.error(error);

  const pool = shuffle(others || []).slice(0, 5);
  renderSuggestions(pool);
}

function renderSuggestions(users) {
  suggestionsEl.innerHTML = "";
  if (!users.length) {
    suggestionsEl.innerHTML =
      '<div class="card"><p class="muted">Keine Vorschläge in deiner Stadt. Versuche eine größere Stadt oder aktualisiere später.</p></div>';
    return;
  }

  users.forEach((u) => {
    const node = document.createElement("div");
    node.className = "suggestion";
    node.innerHTML = `
      <img src="${u.image_url || "/default.jpg"}" alt="Bild" />
      <h3>@${u.pseudonym || "User"}</h3>
      <p class="muted">${u.hobbies ? u.hobbies.join(", ") : ""}</p>
      <div class="row">
        <button class="like">❤️</button>
        <button class="skip ghost">Überspringen</button>
      </div>
    `;
    const likeBtn = node.querySelector(".like");
    likeBtn.onclick = () => likeUser(u.user_id);
    suggestionsEl.appendChild(node);
  });
}

async function likeUser(toUserId) {
  const user = await ensureAuth();
  const { error } = await supabase.from("likes").insert({
    from_user: user.id,
    to_user: toUserId,
  });
  if (error) {
    console.error(error);
    return alert("Like fehlgeschlagen: " + error.message);
  }
  alert("Like gesendet. Wenn der Nutzer zurückliked entsteht ein Match.");
  // optional: neu laden
  loadSuggestions();
}

reloadBtn.onclick = loadSuggestions;
loadSuggestions();

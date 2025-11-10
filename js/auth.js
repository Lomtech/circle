// /js/auth.js
import { supabase, currentUser } from './supabase.js';

const btnLogin = document.getElementById('btnLogin');
const btnSignup = document.getElementById('btnSignup');

btnLogin.onclick = async () => {
  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPass').value;
  const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
  if (error) return alert('Login fehlgeschlagen: ' + error.message);
  // Weiterleitung
  const user = await currentUser();
  if (user) location.href = '/profile.html';
};

btnSignup.onclick = async () => {
  const email = document.getElementById('signupEmail').value;
  const pass = document.getElementById('signupPass').value;
  const { error } = await supabase.auth.signUp({ email, password: pass });
  if (error) return alert('Registrierung fehlgeschlagen: ' + error.message);
  alert('Registriert — bitte checke deine E-Mails zur Verifizierung.');
};

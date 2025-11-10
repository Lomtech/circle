// /js/profile.js
import { supabase, currentUser } from './supabase.js';

const form = document.getElementById('profileForm');
const btnLogout = document.getElementById('btnLogout');

async function ensureAuth() {
  const user = await currentUser();
  if (!user) location.href = '/';
  return user;
}

btnLogout.onclick = async () => {
  await supabase.auth.signOut();
  location.href = '/';
};

async function loadProfile() {
  const user = await ensureAuth();
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();
  if (data) {
    document.getElementById('pseudonym').value = data.pseudonym || '';
    document.getElementById('age').value = data.age || '';
    document.getElementById('city').value = data.city || '';
    document.getElementById('hobbies').value = (data.hobbies || []).join(', ');
  }
}

async function uploadImage(file, userId) {
  if (!file) return null;
  const fileExt = file.name.split('.').pop();
  const filePath = `${userId}/${Date.now()}.${fileExt}`;
  const { data, error } = await supabase.storage
    .from('profile_pics')
    .upload(filePath, file, { upsert: true });
  if (error) { console.error(error); return null; }
  const { data: urlData } = supabase.storage.from('profile_pics').getPublicUrl(filePath);
  return urlData.publicUrl;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = await ensureAuth();
  const pseudonym = document.getElementById('pseudonym').value.trim();
  const age = parseInt(document.getElementById('age').value, 10);
  const city = document.getElementById('city').value.trim();
  const hobbies = document.getElementById('hobbies').value.split(',').map(s => s.trim()).filter(Boolean);
  const fileInput = document.getElementById('image');
  const file = fileInput.files[0];

  let imageUrl = null;
  if (file) imageUrl = await uploadImage(file, user.id);

  const payload = {
    user_id: user.id,
    pseudonym,
    age,
    city,
    hobbies,
    image_url: imageUrl
  };

  const { error } = await supabase.from('profiles').upsert(payload, { returning: 'minimal' });
  if (error) return alert('Speichern fehlgeschlagen: ' + error.message);
  location.href = '/discover.html';
});

loadProfile();

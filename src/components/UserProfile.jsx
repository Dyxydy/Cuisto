import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Camera, Check, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import BrandLoader from './BrandLoader';

const resizeAvatar = (file) => new Promise((resolve, reject) => {
  const image = new Image();
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('Impossible de lire cette image.'));
  reader.onload = () => {
    image.onerror = () => reject(new Error('Ce fichier image ne peut pas être utilisé.'));
    image.onload = () => {
      if (
        !image.naturalWidth || !image.naturalHeight ||
        image.naturalWidth > 20000 || image.naturalHeight > 20000 ||
        image.naturalWidth * image.naturalHeight > 40000000
      ) {
        reject(new Error('Cette image est trop grande pour être utilisée.'));
        return;
      }
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext('2d');
      const cropSize = Math.min(image.naturalWidth, image.naturalHeight);
      context.drawImage(image, (image.naturalWidth - cropSize) / 2, (image.naturalHeight - cropSize) / 2, cropSize, cropSize, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.78));
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

const supportedGenders = ['femme', 'homme'];

function readGuestProfile() {
  try {
    const stored = JSON.parse(localStorage.getItem('cuisto_guest_profile') || '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    return {
      full_name: typeof stored.full_name === 'string' ? stored.full_name : '',
      avatar_url: typeof stored.avatar_url === 'string' ? stored.avatar_url : '',
      gender: supportedGenders.includes(stored.gender) ? stored.gender : '',
    };
  } catch {
    return {};
  }
}

export default function UserProfile() {
  const { user, loading, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [gender, setGender] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.user_metadata?.full_name || '');
      setAvatar(user.user_metadata?.avatar_url || '');
      setGender(supportedGenders.includes(user.user_metadata?.gender) ? user.user_metadata.gender : '');
    } else if (!loading) {
      const localProfile = readGuestProfile();
      setName(localProfile.full_name || '');
      setAvatar(localProfile.avatar_url || '');
      setGender(supportedGenders.includes(localProfile.gender) ? localProfile.gender : '');
    }
  }, [user, loading]);

  const chooseAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setSaved(false);
    if (!file.type.startsWith('image/')) {
      setError('Choisissez un fichier image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('L’image doit faire moins de 10 Mo.');
      return;
    }
    try {
      setAvatar(await resizeAvatar(file));
    } catch (imageError) {
      setError(imageError.message);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      if (user) {
        await updateProfile(name, avatar, gender);
      } else {
        localStorage.setItem('cuisto_guest_profile', JSON.stringify({ full_name: name.trim(), avatar_url: avatar, gender }));
      }
      setSaved(true);
    } catch (saveError) {
      setError(saveError.message || 'Impossible d’enregistrer le profil.');
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    setError('');
    try {
      await signOut();
      navigate('/', { replace: true });
    } catch (signOutError) {
      setError(signOutError.message || 'Impossible de se déconnecter.');
    }
  };

  if (loading) return <main className="menu-page"><BrandLoader label="Chargement du profil" className="profile-loader" /></main>;

  return (
    <main className="menu-page profile-page">
      <header className="menu-topbar">
        <Link to="/menu" className="menu-home-link" aria-label="Retour au menu" viewTransition><Logo /></Link>
        <ThemeToggle />
      </header>
      <section className="profile-content">
        <Link to="/menu" className="profile-back" viewTransition><ArrowLeft size={17} /> Retour au menu</Link>
        <div className="profile-heading"><span>Mon espace</span><h1>Mon profil</h1><p>Gérez votre photo et vos informations personnelles.</p></div>
        <form className="profile-card" onSubmit={save}>
          <div className="profile-avatar-row">
            <div className="profile-avatar" aria-label="Photo de profil">
              {avatar ? <img src={avatar} alt="" /> : <UserRound size={38} aria-hidden="true" />}
            </div>
            <div className="profile-avatar-actions">
              <button type="button" className="profile-photo-button" onClick={() => fileInput.current?.click()}><Camera size={17} /> Modifier la photo</button>
              <input ref={fileInput} className="profile-file-input" type="file" accept="image/*" onChange={chooseAvatar} aria-label="Choisir une photo de profil" />
              <span>Image carrée recadrée automatiquement</span>
            </div>
          </div>
          <label htmlFor="user-profile-name">Nom affiché</label>
          <input id="user-profile-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={60} />
          {user && <><label htmlFor="user-profile-email">Adresse e-mail</label><input id="user-profile-email" value={user.email || ''} readOnly /></>}
          <label htmlFor="user-profile-gender">Genre <span>(facultatif)</span></label>
          <select id="user-profile-gender" value={gender} onChange={(event) => setGender(event.target.value)}>
            <option value="">Ne pas préciser</option>
            <option value="femme">Femme</option>
            <option value="homme">Homme</option>
          </select>
          {!user && <p className="profile-local-note">Ce profil est enregistré sur cet appareil.</p>}
          {error && <p className="profile-feedback is-error" role="alert"><AlertCircle size={17} />{error}</p>}
          {saved && <p className="profile-feedback is-success" role="status"><Check size={17} />Profil mis à jour.</p>}
          <button className="account-save-button" type="submit" disabled={saving}><span>{saving ? 'Enregistrement…' : 'Enregistrer les modifications'}</span></button>
        </form>
        {user && <button className="profile-logout" type="button" onClick={logout}><LogOut size={17} /> Se déconnecter</button>}
      </section>
    </main>
  );
}

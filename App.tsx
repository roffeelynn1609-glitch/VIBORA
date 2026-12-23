import {useCallback, useEffect, useState} from 'react';
import {AuthProvider, useAuth} from './context/AuthContext.tsx';
import {ToastProvider, useToast} from './context/ToastContext.tsx';
import {Navbar, type AppRoute} from './components/Navbar.tsx';
import {Footer} from './components/Footer.tsx';
import {LightboxModal} from './components/LightboxModal.tsx';
import {LandingPage} from './pages/LandingPage.tsx';
import {LoginPage} from './pages/LoginPage.tsx';
import {RegisterPage} from './pages/RegisterPage.tsx';
import {HomeFeedPage} from './pages/HomeFeedPage.tsx';
import {ExplorePage} from './pages/ExplorePage.tsx';
import {CreatePostPage} from './pages/CreatePostPage.tsx';
import {ProfilePage} from './pages/ProfilePage.tsx';
import {EditProfilePage} from './pages/EditProfilePage.tsx';
import {NotificationsPage} from './pages/NotificationsPage.tsx';
import {api} from './api.ts';
import type {PublicPost} from './types.ts';

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'welcome') return {page: 'landing'};
  if (clean === 'login') return {page: 'login'};
  if (clean === 'register') return {page: 'register'};
  if (clean === 'feed' || clean === 'home') return {page: 'feed'};
  if (clean === 'explore') return {page: 'explore'};
  if (clean === 'notifications') return {page: 'notifications'};
  if (clean === 'edit-profile') return {page: 'edit-profile'};
  if (clean === 'create') return {page: 'create'};
  if (clean.startsWith('create/edit/')) {
    return {page: 'create', editPostId: clean.replace('create/edit/', '')};
  }
  if (clean.startsWith('profile/')) {
    return {page: 'profile', username: decodeURIComponent(clean.replace('profile/', ''))};
  }
  if (clean === 'profile') return {page: 'profile'};
  return {page: 'landing'};
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'landing':
      return '#/';
    case 'login':
      return '#/login';
    case 'register':
      return '#/register';
    case 'feed':
      return '#/feed';
    case 'explore':
      return '#/explore';
    case 'notifications':
      return '#/notifications';
    case 'edit-profile':
      return '#/edit-profile';
    case 'create':
      return route.editPostId ? `#/create/edit/${route.editPostId}` : '#/create';
    case 'profile':
      return route.username ? `#/profile/${encodeURIComponent(route.username)}` : '#/profile';
  }
}

function AppShell() {
  const {user, loading, unreadNotifications} = useAuth();
  const {showToast} = useToast();

  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(window.location.hash));
  const [lightboxPost, setLightboxPost] = useState<PublicPost | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleLightboxLike = async (postId: string) => {
    if (!user) {
      setLightboxPost(null);
      showToast('Sign in to like posts.', 'info');
      navigate({page: 'login'});
      return;
    }
    try {
      const res = await api.toggleLike(postId);
      setLightboxPost((prev) =>
        prev && prev.id === postId
          ? {...prev, isLiked: res.isLiked, likesCount: res.likesCount}
          : prev,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update like.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDF4DC] flex items-center justify-center">
        <div className="text-center animate-pulse">
          <div className="font-display text-2xl font-bold tracking-[0.06em] text-[#533A71]">
            VIBORA
          </div>
          <p className="mt-1.5 text-xs text-[#5F5070]">Connect. Share. Inspire.</p>
        </div>
      </div>
    );
  }

  const isAuthPage = route.page === 'login' || route.page === 'register';

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF4DC] text-[#251A33]">
      <Navbar
        route={route}
        user={user}
        unreadCount={unreadNotifications}
        onNavigate={navigate}
      />

      <main className="flex-1 pb-20 md:pb-6">
        {route.page === 'landing' && <LandingPage onNavigate={navigate} />}
        {route.page === 'login' && <LoginPage onNavigate={navigate} />}
        {route.page === 'register' && <RegisterPage onNavigate={navigate} />}
        {route.page === 'feed' && (
          <HomeFeedPage onNavigate={navigate} onOpenLightbox={setLightboxPost} />
        )}
        {route.page === 'explore' && (
          <ExplorePage onNavigate={navigate} onOpenLightbox={setLightboxPost} />
        )}
        {route.page === 'create' && (
          <CreatePostPage editPostId={route.editPostId} onNavigate={navigate} />
        )}
        {route.page === 'profile' && (
          <ProfilePage
            username={route.username}
            onNavigate={navigate}
            onOpenLightbox={setLightboxPost}
          />
        )}
        {route.page === 'edit-profile' && <EditProfilePage onNavigate={navigate} />}
        {route.page === 'notifications' && <NotificationsPage onNavigate={navigate} />}
      </main>

      {!isAuthPage && <Footer onNavigate={navigate} />}

      <LightboxModal
        post={lightboxPost}
        onClose={() => setLightboxPost(null)}
        onNavigateProfile={(username) => navigate({page: 'profile', username})}
        onToggleLike={handleLightboxLike}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ToastProvider>
  );
}

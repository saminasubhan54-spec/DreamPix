import { useState, useEffect, useCallback } from 'react';
import { RouterProvider, createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonToast,
  IonSpinner,
  setupIonicReact
} from '@ionic/react';

import { home, apps, heart, createOutline, person, lockClosedOutline } from 'ionicons/icons';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';

import './theme/variables.css';
import './theme/global-fixes.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import RouteErrorBoundary from './components/RouteErrorBoundary';
import Splash from './pages/Splash';
import Home from './pages/Home';
import Categories from './pages/Categories';
import CategoryList from './pages/CategoryList';
import Favourites from './pages/Favourites';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import PromptDetail from './pages/PromptDetail';
import Search from './pages/Search';
import Settings from './pages/Settings';
import MyPrompts from './pages/MyPrompts';
import SubmitPrompt from './pages/SubmitPrompt';
import TrendDrop from './pages/TrendDrop';
import ImageToPrompt from './pages/ImageToPrompt';
import About from './pages/About';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import MediaStudio from './pages/MediaStudio';
import DeleteAccount from './pages/DeleteAccount';

setupIonicReact({
  animated: false,
  swipeBackEnabled: false,
});

import { useNavigate, useLocation } from 'react-router-dom';

import { useTranslation, I18nProvider } from './i18n/context';
import { useAuth } from './context/AuthContext';

const TabLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const [showAuthToast, setShowAuthToast] = useState(false);

  const triggerAuthToast = useCallback(() => {
    setShowAuthToast(false);
    setTimeout(() => {
      setShowAuthToast(true);
    }, 40);
  }, []);

  useEffect(() => {
    if (location.state?.authRequired) {
      triggerAuthToast();
      window.history.replaceState({}, document.title);
    }
  }, [location.state, triggerAuthToast]);

  const publicPaths = ['/login', '/register', '/privacy', '/terms', '/delete-account'];
  const isPublicPath = publicPaths.includes(pathname);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0B0F19' }}>
        <IonSpinner name="crescent" color="primary" />
      </div>
    );
  }

  if (!user && !isPublicPath) return <Navigate to="/login" replace />;
  if (user && (pathname === '/login' || pathname === '/register')) return <Navigate to="/home" replace />;

  const handleTabClick = (path: string, requiresAuth: boolean) => {
    if (requiresAuth && !user) {
      triggerAuthToast();
      navigate('/login');
    } else {
      navigate(path);
    }
  };

  return (
    <div className="ion-tabs-layout">
      <div className="ion-tabs-outlet-container" id="main-tabs-outlet">
        <Outlet />
      </div>
      {!isPublicPath && <IonTabBar slot="bottom" className="custom-tab-bar">
        <IonTabButton tab="home" selected={pathname === '/home' || pathname === '/'} onClick={() => navigate('/home')}>
          <IonIcon icon={home} />
          <IonLabel>{t('nav.home')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="categories" selected={pathname.startsWith('/categories')} onClick={() => navigate('/categories')}>
          <IonIcon icon={apps} />
          <IonLabel>{t('nav.explore')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="create" selected={pathname === '/submit'} onClick={() => handleTabClick('/submit', true)}>
          <IonIcon icon={createOutline} />
          <IonLabel>{t('nav.create')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="favourites" selected={pathname === '/favourites'} onClick={() => navigate('/favourites')}>
          <IonIcon icon={heart} />
          <IonLabel>{t('nav.saved')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="profile" selected={pathname.startsWith('/profile')} onClick={() => navigate('/profile')}>
          <IonIcon icon={person} />
          <IonLabel>{t('nav.profile')}</IonLabel>
        </IonTabButton>
      </IonTabBar>}

      <IonToast
        isOpen={showAuthToast}
        message={t('auth.signInRequired')}
        position="top"
        duration={3000}
        onDidDismiss={() => setShowAuthToast(false)}
        icon={lockClosedOutline}
      />
    </div>
  );
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <TabLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <Home /> },
      { path: 'home', element: <Home /> },
      { path: 'categories', element: <Categories /> },
      { path: 'category/:id', element: <CategoryList /> },
      { path: 'prompt/:id', element: <PromptDetail /> },
      { path: 'search', element: <Search /> },
      { path: 'trending', element: <TrendDrop /> },
      { path: 'image-to-prompt', element: <ImageToPrompt /> },
      { path: 'studio', element: <MediaStudio /> },
      { path: 'about', element: <About /> },
      { path: 'privacy', element: <PrivacyPolicy /> },
      { path: 'terms', element: <TermsOfService /> },
      { path: 'delete-account', element: <DeleteAccount /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'favourites', element: <Favourites /> },
      { path: 'profile', element: <Profile /> },
      { path: 'settings', element: <Settings /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'submit', element: <SubmitPrompt /> },
          { path: 'edit-prompt/:id', element: <SubmitPrompt /> },
          { path: 'edit-profile', element: <EditProfile /> },
          { path: 'my-prompts', element: <MyPrompts /> },
        ],
      },
      { path: '*', element: <Navigate to="/home" replace /> },
    ],
  },
  { path: '*', element: <Navigate to="/home" replace /> },
]);

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState<boolean>(true);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#0B0F19' }).catch(() => {});
      StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
    }
  }, []);

  return (
    <IonApp style={{ backgroundColor: '#0B0F19' }}>
      <I18nProvider>
        <AuthProvider>
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#0B0F19',
            }}
          >
            <RouterProvider router={router} />
          </div>

          {showSplash && (
            <Splash onComplete={() => setShowSplash(false)} durationMs={2700} />
          )}
        </AuthProvider>
      </I18nProvider>
    </IonApp>
  );
};

export default App;

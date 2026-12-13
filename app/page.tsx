'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import BirthdayCountdown from '@/components/BirthdayCountdown';
import { themes, ThemeKey } from '@/lib/themes';
import PasswordPopup from '@/components/PasswordPopup';
import { useTheme } from '@/context/ThemeContext';
import { useDemoConfig } from '@/context/DemoConfigContext';
import { Music, Volume2, VolumeX, Play, Pause } from 'lucide-react';
import AdminDashboardEmbedded from '@/components/AdminDashboardEmbedded';
import BirthdayDashboard from '@/components/BirthdayDashboard';
import BirthdayQuest from '@/components/BirthdayQuest';
import LangToggle from '@/components/LangToggle';
import { useT } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';

// Dynamically import components
const BirthdayAnimation = dynamic(
  () => import('@/components/BirthdayAnimation'),
  { ssr: false }
);
const PetalsEffect = dynamic(
  () => import('@/components/JapanesePetals'),
  { ssr: false }
);

// Default music (birthday song - you can replace with your own)
const DEFAULT_MUSIC_URL = '/music/birthday-song.mp3';

export default function HomePage() {
  const { currentTheme, themeKey, viewMode, setViewMode, setThemeKey } = useTheme();
  const { config, updateConfig } = useDemoConfig();
  const [showPassword, setShowPassword] = useState(false);
  const [slideWidth, setSlideWidth] = useState(1000);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [backgroundMusic, setBackgroundMusic] = useState<{ dataUrl: string; name: string } | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [carouselKey, setCarouselKey] = useState(0);
  const [carouselPhotos, setCarouselPhotos] = useState<string[]>([]);

  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  // After the password: the Birthday Quest first, then the surprise (wishes + letter).
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const { allDone } = useProgress();
  const { t } = useT();

  const dashboardRef = useRef<HTMLDivElement>(null);

  const scrollToDashboard = () => {
    if (viewMode === 'admin') return;
    setTimeout(() => {
      if (dashboardRef.current) {
        dashboardRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
          inline: 'nearest'
        });
      }
    }, 300);
  };

  // Load carousel photos from localStorage
  const loadCarouselPhotos = () => {
    const saved = localStorage.getItem('carouselPhotos');
    if (saved) {
      const photos = JSON.parse(saved);
      if (photos.length > 0) {
        // Use uploaded photos
        setCarouselPhotos(photos.map((p: any) => p.dataUrl));
      } else {
        // Saved but empty array - use config photos as fallback
        setCarouselPhotos(config.carousel_photos.map(p => p.image_url));
      }
    } else {
      // No saved photos - use config photos as fallback
      setCarouselPhotos(config.carousel_photos.map(p => p.image_url));
    }
  };

  // Listen for carousel updates
  useEffect(() => {
    loadCarouselPhotos();
    window.addEventListener('carouselUpdated', loadCarouselPhotos);
    return () => window.removeEventListener('carouselUpdated', loadCarouselPhotos);
  }, [config.carousel_photos]);

  // Force re-render when carouselKey changes
  useEffect(() => {
    const handleCarouselUpdate = () => {
      setCarouselKey(prev => prev + 1);
    };
    window.addEventListener('carouselUpdated', handleCarouselUpdate);
    return () => window.removeEventListener('carouselUpdated', handleCarouselUpdate);
  }, []);

  // Load music from localStorage or use default
  useEffect(() => {
    const saved = localStorage.getItem('backgroundMusic');
    let musicUrl = DEFAULT_MUSIC_URL;
    let musicName = 'Happy Birthday (Default)';

    if (saved) {
      const musicData = JSON.parse(saved);
      musicUrl = musicData.dataUrl;
      musicName = musicData.name;
      setBackgroundMusic(musicData);
    } else {
      setBackgroundMusic({ dataUrl: DEFAULT_MUSIC_URL, name: musicName });
    }

    const handleMusicUpdate = (event: CustomEvent) => {
      setBackgroundMusic(event.detail.music);
    };

    window.addEventListener('musicUpdated', handleMusicUpdate as EventListener);
    return () => window.removeEventListener('musicUpdated', handleMusicUpdate as EventListener);
  }, []);

  // Setup audio element
  useEffect(() => {
    if (!backgroundMusic?.dataUrl) return;

    const audio = new Audio(backgroundMusic.dataUrl);
    audio.loop = true;
    audio.volume = 0.3;
    audio.muted = isMusicMuted;
    audioRef.current = audio;

    audio.play().catch(e => {
      console.log('Autoplay prevented. User needs to click play.');
      setIsMusicPlaying(false);
    });

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [backgroundMusic, isMusicMuted]);

  // Toggle music play/pause
  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isMusicPlaying) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsMusicPlaying(true))
        .catch(e => console.log('Play failed:', e));
    }
  };

  // Toggle mute
  const toggleMute = () => {
    if (!audioRef.current) return;
    const newMuted = !isMusicMuted;
    audioRef.current.muted = newMuted;
    setIsMusicMuted(newMuted);
  };

  // Calculate carousel width
  useEffect(() => {
    const calculateWidth = () => {
      if (carouselRef.current) {
        const firstSet = carouselRef.current.children;
        let totalWidth = 0;
        for (let i = 0; i < 5; i++) {
          if (firstSet[i]) {
            totalWidth += (firstSet[i] as HTMLElement).offsetWidth;
            if (i < 4) {
              totalWidth += window.innerWidth < 640 ? 12 : 16;
            }
          }
        }
        if (totalWidth > 0) setSlideWidth(totalWidth);
      }
    };
    setTimeout(calculateWidth, 100);
    window.addEventListener('resize', calculateWidth);
    return () => window.removeEventListener('resize', calculateWidth);
  }, []);

  const switchTheme = (theme: ThemeKey) => {
    setThemeKey(theme);
  };

  const hasPhotos = carouselPhotos.length > 0;

  const scrollToAdminDashboard = () => {
    setTimeout(() => {
      const adminElement = document.querySelector('.admin-dashboard-container');
      if (adminElement) {
        adminElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
          inline: 'nearest'
        });
      }
    }, 100);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <main
      className="min-h-screen bg-cover bg-center bg-no-repeat flex flex-col items-center transition-all duration-500"
      style={{
        backgroundImage: `url('${currentTheme.backgroundImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: currentTheme.background,
      }}
    >
      <div className="fixed inset-0 bg-white/30 backdrop-blur-sm pointer-events-none"></div>
      <PetalsEffect theme={currentTheme} />

      {/* View Mode Toggle */}
      <div className="fixed top-4 right-4 z-20 flex gap-2 bg-white/80 backdrop-blur-sm rounded-full p-1 shadow-lg">
        <button
          onClick={() => {
            setViewMode('user');
            setShowAdminDashboard(false);
            setShowPassword(false);
            setPasswordSuccess(false);
            setSurpriseOpen(false);
            scrollToTop();
          }}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${viewMode === 'user' && !showAdminDashboard ? 'text-white shadow-md' : 'text-gray-600 hover:bg-white/50'}`}
          style={{ backgroundColor: viewMode === 'user' && !showAdminDashboard ? currentTheme.button : 'transparent' }}
        >
          User View
        </button>
        <button
          onClick={() => {
            setViewMode('admin');
            setShowAdminDashboard(true);
            setShowPassword(false);
            setPasswordSuccess(false);
            setSurpriseOpen(false);
            scrollToAdminDashboard();
          }}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${viewMode === 'admin' ? 'text-white shadow-md' : 'text-gray-600 hover:bg-white/50'}`}
          style={{ backgroundColor: viewMode === 'admin' ? currentTheme.button : 'transparent' }}
        >
          Admin Dashboard
        </button>
      </div>

      {/* Theme Switcher (Admin Only) */}
      {showAdminDashboard && (
        <div className="fixed left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-3 flex flex-col gap-3">
          <p className="text-xs font-medium text-center text-gray-500 mb-1">Theme</p>
          <button onClick={() => switchTheme('pastel-pink')} className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-pink' ? 'ring-2 ring-offset-2' : ''}`} style={{ backgroundColor: '#FFD1DC' }} title="Pastel Pink" />
          <button onClick={() => switchTheme('pastel-blue')} className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-blue' ? 'ring-2 ring-offset-2' : ''}`} style={{ backgroundColor: '#A7C7E7' }} title="Pastel Blue" />
          <button onClick={() => switchTheme('pastel-yellow')} className={`w-8 h-8 rounded-full transition-all ${themeKey === 'pastel-yellow' ? 'ring-2 ring-offset-2' : ''}`} style={{ backgroundColor: '#FDFD97' }} title="Pastel Yellow" />
        </div>
      )}

      <div className="relative z-10 w-full">
        <div className="text-center p-8 max-w-2xl mx-auto w-full mt-8">
          <BirthdayAnimation name={config.birthday_person_name} theme={currentTheme} title={t('home.happyBirthday')} />
        </div>

        {/* Carousel */}
        <div className="w-full overflow-hidden py-4 sm:py-6">
          <motion.div
            key={carouselKey}
            ref={carouselRef}
            className="flex gap-3 sm:gap-4"
            animate={{ x: [0, -slideWidth] }}
            transition={{ x: { duration: 25, repeat: Infinity, ease: "linear", repeatType: "loop" } }}
            style={{ width: 'fit-content', willChange: 'transform' }}
          >
            {hasPhotos ? (
              [...Array(15)].map((_, index) => {
                const actualIndex = index % carouselPhotos.length;
                return (
                  <motion.div
                    key={index}
                    className="flex-shrink-0 w-24 sm:w-32 md:w-40 bg-white p-1.5 sm:p-2 pb-4 sm:pb-6 rounded-lg shadow-xl transform hover:scale-105 transition-transform cursor-pointer touch-manipulation"
                    style={{ rotate: actualIndex % 2 === 0 ? '3deg' : '-3deg', boxShadow: '0 8px 20px -5px rgba(0, 0, 0, 0.2)' }}
                    whileHover={{ rotate: 0, y: -8 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <img
                      src={carouselPhotos[actualIndex]}
                      alt={t('home.carouselAlt', { n: actualIndex + 1 })}
                      className="w-full aspect-square object-cover rounded-sm"
                    />
                    <div className="mt-1 sm:mt-1.5 h-[1.5rem] sm:h-[1.8rem]"></div>
                  </motion.div>
                );
              })
            ) : (
              [...Array(15)].map((_, index) => {
                const placeholders = ['📸', '🎂', '🎈', '🎁', '🎉'];
                const actualIndex = index % placeholders.length;
                return (
                  <motion.div
                    key={index}
                    className="flex-shrink-0 w-24 sm:w-32 md:w-40 bg-white p-1.5 sm:p-2 pb-4 sm:pb-6 rounded-lg shadow-xl transform hover:scale-105 transition-transform cursor-pointer touch-manipulation"
                    style={{ rotate: actualIndex % 2 === 0 ? '3deg' : '-3deg', boxShadow: '0 8px 20px -5px rgba(0, 0, 0, 0.2)' }}
                    whileHover={{ rotate: 0, y: -8 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="w-full aspect-square bg-gradient-to-br from-pastel-pink/30 to-pastel-blue/30 rounded-sm flex items-center justify-center text-4xl">
                      {placeholders[actualIndex]}
                    </div>
                    <div className="mt-1 sm:mt-1.5 h-[1.5rem] sm:h-[1.8rem]"></div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </div>

        <div className="text-center p-8 max-w-2xl mx-auto w-full">
          <button
            onClick={() => {
              setShowPassword(true);
              if (audioRef.current) {
                audioRef.current.volume = 0.3;
                audioRef.current.play()
                  .then(() => {
                    setIsMusicPlaying(true);
                    if (audioRef.current && isMusicMuted) {
                      audioRef.current.muted = false;
                      setIsMusicMuted(false);
                    }
                  })
                  .catch(e => console.log('Play failed:', e));
              }
            }}
            className="mt-1 px-4 py-4 text-white text-xl font-bold rounded-2xl shadow-xl hover:scale-105 transform transition-all duration-300 border-4 border-white/50 backdrop-blur-sm hover:shadow-2xl w-64 mx-auto block"
            style={{ backgroundColor: currentTheme.button }}
          >
            {t('home.openSurprise')}
          </button>
          <Link
            href="/demo-wish"
            className="block mt-1 text-sm underline transition-colors"
            style={{ fontSize: '1.0rem', color: currentTheme.text }}
          >
            💌 {t('home.sendWish', { name: config.birthday_person_name.split(' ')[0] })} 💌
          </Link>
        </div>

        {/* After the password (user view only): the Birthday Quest, then the wishes dashboard */}
        {passwordSuccess && viewMode !== 'admin' && (
          <div ref={dashboardRef} className="w-full py-12 mt-8">
            {surpriseOpen ? (
              <div className="max-w-6xl mx-auto px-4">
                <BirthdayDashboard onReplayGames={() => { setSurpriseOpen(false); scrollToDashboard(); }} />
              </div>
            ) : (
              <BirthdayQuest onFinish={() => { setSurpriseOpen(true); scrollToDashboard(); }} />
            )}
          </div>
        )}
      </div>

      {/* Admin Dashboard - Reveals below the homepage content like a curtain */}
      {showAdminDashboard && (
        <div className="relative z-10 w-full mt-8 animate-slide-up admin-dashboard-container">
          <div className="w-full px-4 pb-8 max-w-7xl mx-auto">
            <AdminDashboardEmbedded />
          </div>
        </div>
      )}

      <LangToggle className="fixed bottom-4 left-4 z-20" />

      {/* Music Control - Always visible */}
      <div className="fixed bottom-4 right-4 z-20 bg-white/80 backdrop-blur-sm rounded-full p-2 shadow-lg flex gap-2">
        <button
          onClick={toggleMusic}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:scale-105"
          style={{ backgroundColor: backgroundMusic ? currentTheme.primary : '#cccccc' }}
          title={isMusicPlaying ? 'Pause music' : 'Play music'}
        >
          {isMusicPlaying ? <Pause size={20} className="text-white" /> : <Play size={20} className="text-white" />}
        </button>

        <button
          onClick={toggleMute}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:scale-105"
          style={{ backgroundColor: currentTheme.secondary }}
          title={isMusicMuted ? 'Unmute' : 'Mute'}
        >
          {isMusicMuted ? <VolumeX size={20} className="text-white" /> : <Volume2 size={20} className="text-white" />}
        </button>
      </div>

      {showPassword && (
        <PasswordPopup
          key={themeKey}
          onClose={() => setShowPassword(false)}
          correctPassword={config.password}
          onSuccess={() => {
            setPasswordSuccess(true);
            setSurpriseOpen(allDone);
            scrollToDashboard();
          }}
          isAdminMode={viewMode === 'admin'}
        />
      )}
    </main>
  );
}
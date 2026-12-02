import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Public Pages (exact alphapost.io route inventory)
import { Home } from './pages/Home';
import { ToolsDirectory } from './pages/ToolsDirectory';
import { ToolDetail } from './pages/ToolDetail';
import { Community } from './pages/Community';
import { Blog } from './pages/Blog';
import { BlogPost } from './pages/BlogPost';
import { AppDownload } from './pages/AppDownload';
import { Auth } from './pages/Auth';
import { Guides } from './pages/Guides';
import { VideosTV } from './pages/VideosTV';

// Shared No-Login Interactive SEO Tools & Dashboard Studios
import { DashboardLayout } from './pages/Dashboard/DashboardLayout';
import { DashboardHome } from './pages/Dashboard/DashboardHome';
import { BloggerStudio } from './pages/Dashboard/BloggerStudio';
import { AlphaBloggingStudio } from './pages/Dashboard/AlphaBloggingStudio';
import { NewsMakerStudio } from './pages/Dashboard/NewsMakerStudio';
import { WordPressStudio } from './pages/Dashboard/WordPressStudio';
import { DevToStudio } from './pages/Dashboard/DevToStudio';
import { TrafficGainerStudio } from './pages/Dashboard/TrafficGainerStudio';
import { SocialChannelsStudio } from './pages/Dashboard/SocialChannelsStudio';
import { CarouselStudio } from './pages/Dashboard/CarouselStudio';
import { WebsiteToSocialStudio } from './pages/Dashboard/WebsiteToSocialStudio';
import { ShortsVideoStudio } from './pages/Dashboard/ShortsVideoStudio';
import { VideoTranslatorStudio } from './pages/Dashboard/VideoTranslatorStudio';
import { YouTubeDailymotionStudio } from './pages/Dashboard/YouTubeDailymotionStudio';
import { ScriptsMakerStudio } from './pages/Dashboard/ScriptsMakerStudio';
import { VoiceMakerStudio } from './pages/Dashboard/VoiceMakerStudio';
import { VideoEditorStudio } from './pages/Dashboard/VideoEditorStudio';
import { BeeTikTokStudio } from './pages/Dashboard/BeeTikTokStudio';
import { PinterestStudio } from './pages/Dashboard/PinterestStudio';
import { KeywordResearch } from './pages/Dashboard/KeywordResearch';
import { AeoChecker } from './pages/Dashboard/AeoChecker';
import { EmulatorFreeStudio } from './pages/Dashboard/EmulatorFreeStudio';
import { CronScheduler } from './pages/Dashboard/CronScheduler';
import { AccountsHub } from './pages/Dashboard/AccountsHub';
import { BillingStudio } from './pages/Dashboard/BillingStudio';
import { AdminPanel } from './pages/Dashboard/AdminPanel';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col justify-between">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* ================= PUBLIC ALPHAPOST PAGES ================= */}
        <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
        <Route path="/tools" element={<PublicLayout><ToolsDirectory /></PublicLayout>} />
        <Route path="/tools/:slug" element={<PublicLayout><ToolDetail /></PublicLayout>} />
        <Route path="/community" element={<PublicLayout><Community /></PublicLayout>} />
        <Route path="/blog" element={<PublicLayout><Blog /></PublicLayout>} />
        <Route path="/blog/:slug" element={<PublicLayout><BlogPost /></PublicLayout>} />
        <Route path="/videos" element={<PublicLayout><VideosTV /></PublicLayout>} />
        <Route path="/app" element={<PublicLayout><AppDownload /></PublicLayout>} />
        <Route path="/login" element={<PublicLayout><Auth /></PublicLayout>} />
        <Route path="/register" element={<PublicLayout><Auth /></PublicLayout>} />
        <Route path="/signup" element={<PublicLayout><Auth /></PublicLayout>} />

        {/* Public No-Login Interactive Tools */}
        <Route path="/aeo-checker" element={<PublicLayout><AeoChecker standalone /></PublicLayout>} />
        <Route path="/free-keyword-research-tool" element={<PublicLayout><KeywordResearch standalone /></PublicLayout>} />

        {/* Setup Guides & Legal Pages */}
        <Route path="/gemini-setup" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/github-setup" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/blogger-setup" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/pinterest-setup" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/how-it-works" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/seo-content-writing-free" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/security" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/about" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/terms" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/privacy" element={<PublicLayout><Guides /></PublicLayout>} />
        <Route path="/faq" element={<PublicLayout><Guides /></PublicLayout>} />

        {/* ================= 28-TOOL CREATOR STUDIO WORKSPACE ================= */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />

          {/* Category 2: Blogging (5) */}
          <Route path="blogger" element={<BloggerStudio />} />
          <Route path="alpha-blogging" element={<AlphaBloggingStudio />} />
          <Route path="news-maker" element={<NewsMakerStudio />} />
          <Route path="wordpress" element={<WordPressStudio />} />
          <Route path="devto" element={<DevToStudio />} />
          <Route path="traffic-gainer" element={<TrafficGainerStudio />} />

          {/* Category 3: Social Posting (8) */}
          <Route path="facebook" element={<SocialChannelsStudio defaultPlatform="facebook" />} />
          <Route path="instagram" element={<SocialChannelsStudio defaultPlatform="instagram" />} />
          <Route path="carousel" element={<CarouselStudio />} />
          <Route path="website-to-social" element={<WebsiteToSocialStudio />} />
          <Route path="twitter" element={<SocialChannelsStudio defaultPlatform="twitter" />} />
          <Route path="telegram" element={<SocialChannelsStudio defaultPlatform="telegram" />} />
          <Route path="tiktok" element={<SocialChannelsStudio defaultPlatform="tiktok" />} />
          <Route path="bluesky" element={<SocialChannelsStudio defaultPlatform="bluesky" />} />

          {/* Category 4: Videos & Voice (8) */}
          <Route path="ai-video-maker" element={<ShortsVideoStudio mode="ai-video" />} />
          <Route path="shorts-maker" element={<ShortsVideoStudio mode="shorts-clipper" />} />
          <Route path="video-translator" element={<VideoTranslatorStudio />} />
          <Route path="youtube-dailymotion" element={<YouTubeDailymotionStudio />} />
          <Route path="scripts-maker" element={<ScriptsMakerStudio />} />
          <Route path="voice-maker" element={<VoiceMakerStudio />} />
          <Route path="video-editor" element={<VideoEditorStudio />} />
          <Route path="bee-tiktok" element={<BeeTikTokStudio />} />

          {/* Category 5: Pinterest (3) */}
          <Route path="pinterest" element={<PinterestStudio initialTab="auto-pin" />} />
          <Route path="pin-blogger" element={<PinterestStudio initialTab="pin-blogger" />} />
          <Route path="pinterest-prompts" element={<PinterestStudio initialTab="prompts" />} />

          {/* Category 6: Research & SEO (2) */}
          <Route path="keywords" element={<KeywordResearch />} />
          <Route path="aeo" element={<AeoChecker />} />

          {/* Category 7: Utility & Core Controls */}
          <Route path="emulator" element={<EmulatorFreeStudio />} />
          <Route path="cron" element={<CronScheduler />} />
          <Route path="accounts" element={<AccountsHub />} />
          <Route path="billing" element={<BillingStudio />} />
          <Route path="admin" element={<AdminPanel />} />

          {/* Legacy route aliases */}
          <Route path="shorts" element={<ShortsVideoStudio mode="shorts-clipper" />} />
          <Route path="social" element={<SocialChannelsStudio defaultPlatform="telegram" />} />
          <Route path="social-studio" element={<SocialChannelsStudio defaultPlatform="facebook" />} />
          <Route path="blog-automation" element={<BloggerStudio />} />
          <Route path="keyword-research" element={<KeywordResearch />} />
          <Route path="aeo-checker" element={<AeoChecker />} />
          <Route path="settings" element={<AccountsHub />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;

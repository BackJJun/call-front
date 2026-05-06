import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';
import { 
  FaHeadset, 
  FaFileAlt, 
  FaCheckCircle, 
  FaArrowRight,
  FaMagic,
  FaBars,
  FaTimes,
  FaFacebookF,
  FaCommentDots,
  FaBlog
} from 'react-icons/fa';
import './LandingPage.css';
import { LanguageSelector } from '../components/layout/LanguageSelector';

export const LandingPage: React.FC = () => {
  const { t } = useLanguage();
  const { theme } = useTheme(); // Keep theme context for class if needed, but remove toggle
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  const navLinks = (
    <>
      <a onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>{t('navProduct')}</a>
      <a onClick={(e) => { e.preventDefault(); navigate('/pricing'); }}>{t('pricingMenu')}</a>
    </>
  );

  return (
    <div className={`landing-page ${theme}`}>
      {/* Navigation */}
      <nav className={`landing-nav ${isScrolled ? 'scrolled' : ''}`}>
        <div className="landing-logo" onClick={() => navigate('/')}>
          <img src="/callboto-logo.png" alt="CallBoto" style={{ height: '50px', width: 'auto' }} />
        </div>

        {/* Desktop Menu - Centered */}
        <div className="landing-nav-links desktop-only">
          {navLinks}
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
            <LanguageSelector />
            <button className="btn-landing-login" onClick={() => navigate('/login')}>
                {t('navLogin')}
            </button>
             {/* Mobile Menu Button */}
            <button 
                className="mobile-menu-btn" 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                style={{display: 'none'}}
            >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-overlay">
           {navLinks}
           <button className="btn-landing-login" onClick={() => navigate('/login')}>
              {t('navLogin')}
           </button>
        </div>
      )}

      {/* Hero Section */}
      <header className="landing-hero">
        {/* Background Ripples (First Page Only) */}
        <div className="neu-shape ripple-center-outer"></div>
        <div className="neu-shape ripple-center-inner"></div>
        <div className="neu-shape ripple-br-outer"></div>
        <div className="neu-shape ripple-br-inner"></div>
        <div className="neu-shape global-glow"></div>

        <h1 className="landing-title" style={{ whiteSpace: 'pre-line' }}>
          {t('landingHeroTitle')}
        </h1>
        <p className="landing-subtitle" style={{ whiteSpace: 'pre-line' }}>{t('landingHeroSubtitle')}</p>
        
        <div className="landing-cta-group">
          <button className="btn-cta-primary" onClick={() => scrollToSection('contact')}>
            {t('landingStartButton')}
          </button>
          <button className="btn-cta-secondary" onClick={() => navigate('/pricing')}>
            {t('landingContactButton')}
          </button>
        </div>

        <div className="landing-hero-image-container">
            <div className="landing-hero-image">
                <img 
                  src="/call boto langing 1.png" 
                  alt="Dashboard Preview" 
                  style={{ width: '100%', height: 'auto', display: 'block' }} 
                />
            </div>
        </div>
      </header>

      {/* Features Detail Section */}
      <section id="features" className="landing-features">
        {/* Feature 1: Dashboard (Text Left, Image Grid Right) */}
        <div className="feature-block">
          <div className="feature-text">
            <span className="feature-label">실시간 인바운드 콜 현황</span>
            <h2 className="feature-title" style={{ whiteSpace: 'pre-line' }}>{t('landingFeature1Title')}</h2>
            <p className="feature-desc" style={{ whiteSpace: 'pre-line' }}>{t('landingFeature1Desc')}</p>
          </div>
          <div className="feature-visual">
             <div className="feature-1-grid">
               {/* Top Row: 2 Cards */}
               <div className="feature-1-row-top">
                 <div style={{ flex: 1 }}>
                   <img src="/call boto langing2-실시간1.png" alt="Stat Widget 1" className="feature-img-card" />
                 </div>
                 <div style={{ flex: 1 }}>
                   <img src="/call boto langing2-실시간2.png" alt="Stat Widget 2" className="feature-img-card" />
                 </div>
               </div>
               
               {/* Bottom Row: 3 Cards */}
               <div className="feature-1-row-bottom">
                 <div style={{ flex: 1 }}>
                   <img src="/call boto langing2-실시간3.png" alt="Stat Widget 3" className="feature-img-card" />
                 </div>
                 <div style={{ flex: 1 }}>
                   <img src="/call boto langing2-실시간4.png" alt="Stat Widget 4" className="feature-img-card" />
                 </div>
                  <div style={{ flex: 1 }}>
                   <img src="/call boto langing2-실시간.png" alt="Stat Widget 5" className="feature-img-card" />
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Feature 2: Call List (Image Left, Text Right) */}
        <div className="feature-block reverse">
          <div className="feature-text">
            <span className="feature-label">실시간 진행되는 통화 리스트</span>
            <h2 className="feature-title" style={{ whiteSpace: 'pre-line' }}>{t('landingFeature2Title')}</h2>
            <p className="feature-desc" style={{ whiteSpace: 'pre-line' }}>{t('landingFeature2Desc')}</p>
          </div>
          <div className="feature-visual">
             <img 
               src="/call boto langing2-call list.png" 
               alt="Live Call List" 
               className="feature-img-card"
               style={{ maxWidth: '90%', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }} 
             />
          </div>
        </div>

        {/* Feature 3: Call Types (Text Left, Image Right) */}
        <div className="feature-block">
          <div className="feature-text">
            <span className="feature-label">다양한 콜 타입</span>
            <h2 className="feature-title" style={{ whiteSpace: 'pre-line' }}>{t('landingFeature3Title')}</h2>
            <p className="feature-desc" style={{ whiteSpace: 'pre-line' }}>{t('landingFeature3Desc')}</p>
          </div>
          <div className="feature-visual">
             <img 
               src="/call boto langing2-faq.png" 
               alt="AI Automation Types" 
               className="feature-img-card"
               style={{ maxWidth: '70%', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
             />
          </div>
        </div>
      </section>

      {/* Steps Section (Moved Here) */}
      <section className="landing-steps">
        <div className="section-header">
          <h2 className="section-title">{t('landingSimpleTitle')}</h2>
          <p className="section-subtitle">
             {t('landingSimpleSubtitle')}
          </p>
        </div>

        <div className="steps-container">
            {/* Step 1 */}
            <div className="step-item">
                <div className="step-icon-box">
                    <FaFileAlt />
                </div>
                <h3 className="step-title">{t('landingStep1')}</h3>
                <p className="step-desc" style={{ whiteSpace: 'pre-line' }}>{t('landingStep1Desc')}</p>
            </div>
            
            {/* Arrow */}
            <div className="step-arrow">
                 <FaArrowRight />
            </div>

            {/* Step 2 */}
            <div className="step-item">
                <div className="step-icon-box">
                    <FaMagic />
                </div>
                <h3 className="step-title">{t('landingStep2')}</h3>
                <p className="step-desc" style={{ whiteSpace: 'pre-line' }}>{t('landingStep2Desc')}</p>
            </div>

            {/* Arrow */}
            <div className="step-arrow">
                 <FaArrowRight />
            </div>

            {/* Step 3 */}
            <div className="step-item">
                <div className="step-icon-box">
                    <div style={{position: 'relative'}}>
                        <FaCheckCircle style={{position: 'absolute', right: -5, bottom: -5, fontSize: '1rem', color: '#22c55e', background: 'white', borderRadius: '50%'}} />
                        <FaHeadset />
                    </div>
                </div>
                <h3 className="step-title">{t('landingStep3')}</h3>
                <p className="step-desc" style={{ whiteSpace: 'pre-line' }}>{t('landingStep3Desc')}</p>
            </div>
        </div>
      </section>

      {/* Benefits / Grid of 6 */}
      <section id="why-us" className="landing-benefits-grid-section">
        <div className="benefits-grid-6">
           {/* Card 1 */}
           <div className="benefit-card">
             <div className="benefit-card-visual">
                <img src="/call boto langin3-1.png" alt="Benefit 1" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
             </div>
             <div className="benefit-card-content">
               <h3>{t('landingBenefit1Title')}</h3>
               <p style={{ whiteSpace: 'pre-line' }}>{t('landingBenefit1Desc')}</p>
             </div>
           </div>

           {/* Card 2 */}
           <div className="benefit-card">
             <div className="benefit-card-visual">
                <img src="/call boto langin3-2.png" alt="Benefit 2" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
             </div>
             <div className="benefit-card-content">
               <h3>{t('landingBenefit2Title')}</h3>
               <p style={{ whiteSpace: 'pre-line' }}>{t('landingBenefit2Desc')}</p>
             </div>
           </div>

           {/* Card 3 */}
           <div className="benefit-card">
             <div className="benefit-card-visual">
                <img src="/call boto langin3-3.png" alt="Benefit 3" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
             </div>
             <div className="benefit-card-content">
               <h3>{t('landingBenefit3Title')}</h3>
               <p style={{ whiteSpace: 'pre-line' }}>{t('landingBenefit3Desc')}</p>
             </div>
           </div>

           {/* Card 4 */}
           <div className="benefit-card">
             <div className="benefit-card-visual">
                 <img src="/call boto langin3-4.png" alt="Benefit 4" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
             </div>
             <div className="benefit-card-content">
               <h3>{t('landingBenefit4Title')}</h3>
               <p style={{ whiteSpace: 'pre-line' }}>{t('landingBenefit4Desc')}</p>
             </div>
           </div>

           {/* Card 5 */}
           <div className="benefit-card">
             <div className="benefit-card-visual">
                <img src="/call boto langin3-5.png" alt="Benefit 5" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
             </div>
             <div className="benefit-card-content">
               <h3>{t('landingBenefit5Title')}</h3>
               <p style={{ whiteSpace: 'pre-line' }}>{t('landingBenefit5Desc')}</p>
             </div>
           </div>

           {/* Card 6 */}
           <div className="benefit-card">
             <div className="benefit-card-visual">
                <img src="/call boto langin3-6.png" alt="Benefit 6" style={{width: '100%', height: '100%', objectFit: 'contain'}} />
             </div>
             <div className="benefit-card-content">
               <h3>{t('landingBenefit6Title')}</h3>
               <p style={{ whiteSpace: 'pre-line' }}>{t('landingBenefit6Desc')}</p>
             </div>
           </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="landing-bottom-cta-blue">
        <h2>{t('landingFooterCatch')}</h2>
        <button className="btn-cta-white" onClick={() => navigate('/login')}>
             {t('navLogin')}
        </button>
      </section>

      {/* Footer */}
      <footer className="landing-footer-dark">
        <div className="footer-inner">
          {/* Top Section: Logo, Links, Icons */}
          <div className="footer-top">
             <div className="footer-brand-area">
                <img src="/footer_logo.png" alt="furence" className="furence-logo-img" />
                <div className="footer-legal-links">
                   <span>이용약관</span>
                   <span className="bar">|</span>
                   <span className="highlight">개인정보취급방침</span>
                   <span className="bar">|</span>
                   <span>이메일주소수집거부</span>
                </div>
             </div>
             
             <div className="footer-socials">
                <button className="footer-icon-btn"><FaFacebookF /></button>
                <button className="footer-icon-btn"><FaCommentDots /></button>
                <button className="footer-icon-btn"><FaBlog /></button>
             </div>
          </div>

          {/* Middle Section: Company Info */}
          <div className="footer-info">
             <p>사업자등록번호: 117-81-61323 <span className="bar">|</span> 대표자: 신현상 <span className="bar">|</span> 주소: 서울특별시 금천구 디지털로 121(가산동 에이스가산타워 503호, 504호)</p>
             <p>TEL: 02-6443-5600 <span className="bar">|</span> FAX: 02-6443-5605 <span className="bar">|</span> COPYRIGHT (C) 2010 BY FURENCE CORP. ALL RIGHTS RESERVED</p>
          </div>

          <div className="footer-divider-line"></div>

          {/* Bottom Section: Certifications */}
          <div className="footer-certs">
             <div className="cert-logos">
                <img src="/footer_cert_badge.png" alt="ACT Certificate" className="cert-img" />
                <img src="/footer_kab.png" alt="KAB Certificate" className="cert-img" />
             </div>
             <div className="cert-details">
                <p>
                  <strong style={{ display: 'inline-block', width: '140px' }}>정보보안경영시스템</strong>
                  [인증범위] 컨택센터 시스템 및 AI기반 솔루션의 개발과 구축
                </p>
                <p>
                  <span style={{ display: 'inline-block', width: '140px' }}>ISO/IEC 27001 인증획득</span>
                  [유효기간] 2024. 11. 27 ~ 2027. 11. 26
                </p>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

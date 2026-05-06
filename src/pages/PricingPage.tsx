import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks';
import { useTheme } from '../hooks/useTheme';
import { FaGem, FaRocket, FaBuilding, FaBars, FaTimes, FaFacebookF, FaCommentDots, FaBlog } from 'react-icons/fa';
import { FiCheck } from 'react-icons/fi';
import { LanguageSelector } from '../components/layout/LanguageSelector';
import './PricingPage.css';

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  features: string[];
  isPopular?: boolean;
  icon: React.ReactNode;
}

export const PricingPage = () => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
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

  const navLinks = (
    <>
      <a onClick={(e) => { e.preventDefault(); navigate('/'); }}>{t('navProduct')}</a>
      <a onClick={(e) => { e.preventDefault(); }} className="active">{t('pricingMenu')}</a>
    </>
  );

  const plans: PricingPlan[] = [
    {
      id: 'basic',
      name: t('planBasic'),
      description: t('planBasicDesc'),
      price: billingCycle === 'monthly' ? 50000 : 500000,
      unit: billingCycle === 'monthly' ? t('perMonth') : t('perYear'),
      features: [
        t('feature1Basic'),
        t('feature2Basic'),
        t('feature3Basic'),
        t('feature4Basic'),
      ],
      icon: <FaGem />,
    },
    {
      id: 'professional',
      name: t('planProfessional'),
      description: t('planProDesc'),
      price: billingCycle === 'monthly' ? 100000 : 1000000,
      unit: billingCycle === 'monthly' ? t('perMonth') : t('perYear'),
      features: [
        t('feature1Pro'),
        t('feature2Pro'),
        t('feature3Pro'),
        t('feature4Pro'),
        t('feature5Pro'),
      ],
      isPopular: true,
      icon: <FaRocket />,
    },
    {
      id: 'enterprise',
      name: t('planEnterprise'),
      description: t('planEnterpriseDesc'),
      price: 0,
      unit: t('contactUs'),
      features: [
        t('feature1Enterprise'),
        t('feature2Enterprise'),
        t('feature3Enterprise'),
        t('feature4Enterprise'),
        t('feature5Enterprise'),
        t('feature6Enterprise'),
      ],
      icon: <FaBuilding />,
    },
  ];

  const formatPrice = (price: number) => {
    if (price === 0) return null;
    return new Intl.NumberFormat('ko-KR').format(price) + t('won');
  };

  return (
    <div className={`pricing-page ${theme}`}>
      {/* Navigation - Same as Landing Page */}
      <nav className={`landing-nav ${isScrolled ? 'scrolled' : ''}`}>
        <div className="landing-logo" onClick={() => navigate('/')}>
          <img src="/callboto-logo.png" alt="CallBoto" style={{ height: '50px', width: 'auto' }} />
        </div>

        <div className="landing-nav-links desktop-only">
          {navLinks}
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
            <LanguageSelector />
            <button className="btn-landing-login" onClick={() => navigate('/login')}>
                {t('navLogin')}
            </button>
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

      {/* Background Shapes */}
      <div className="pricing-bg-shapes">
        <div className="neu-shape ripple-center-outer"></div>
        <div className="neu-shape ripple-center-inner"></div>
        <div className="neu-shape ripple-br-outer"></div>
        <div className="neu-shape ripple-br-inner"></div>
        <div className="neu-shape global-glow"></div>
      </div>

      {/* Main Content */}
      <div className="pricing-page__content">
        <div className="pricing-page__header">
          <h1 className="pricing-page__title">{t('pricingTitle')}</h1>
          <p className="pricing-page__subtitle">{t('pricingSubtitle')}</p>

          <div className="pricing-page__billing-toggle">
            <button
              className={`pricing-page__billing-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              {t('monthly')}
            </button>
            <button
              className={`pricing-page__billing-btn ${billingCycle === 'yearly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('yearly')}
            >
              {t('yearly')}
            </button>
          </div>
        </div>

        <div className="pricing-page__plans">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`pricing-page__plan-card ${plan.isPopular ? 'popular' : ''}`}
            >
              {plan.isPopular && (
                <div className="pricing-page__popular-badge">{t('mostPopular')}</div>
              )}

              <div className="pricing-page__plan-header">
                <h3 className="pricing-page__plan-name">
                  <span className="pricing-page__plan-icon">{plan.icon}</span>
                  {plan.name}
                </h3>
                <p className="pricing-page__plan-description">{plan.description}</p>
                <div className="pricing-page__plan-price">
                  {plan.price > 0 ? (
                    <>
                      <span className="pricing-page__price-amount">{formatPrice(plan.price)}</span>
                      <span className="pricing-page__price-unit">/{plan.unit}</span>
                    </>
                  ) : (
                    <span className="pricing-page__contact-text">{t('contactUs')}</span>
                  )}
                </div>
              </div>

              <ul className="pricing-page__features">
                {plan.features.map((feature, index) => (
                  <li key={index} className="pricing-page__feature-item">
                    <FiCheck />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button className="pricing-page__cta-button">
                {t('getStarted')}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer - Same as Landing Page */}
      <footer className="landing-footer-dark">
        <div className="footer-inner">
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

          <div className="footer-info">
             <p>사업자등록번호: 117-81-61323 <span className="bar">|</span> 대표자: 신현상 <span className="bar">|</span> 주소: 서울특별시 금천구 디지털로 121(가산동 에이스가산타워 503호, 504호)</p>
             <p>TEL: 02-6443-5600 <span className="bar">|</span> FAX: 02-6443-5605 <span className="bar">|</span> COPYRIGHT (C) 2010 BY FURENCE CORP. ALL RIGHTS RESERVED</p>
          </div>

          <div className="footer-divider-line"></div>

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

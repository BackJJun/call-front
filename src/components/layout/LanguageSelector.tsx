import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../hooks';
import { Language } from '../../types';
import ReactCountryFlag from 'react-country-flag';
import { FiChevronDown } from 'react-icons/fi';
import './LanguageSelector.css';

const languageConfig = {
  ko: { countryCode: 'KR', name: '한국어' },
  ja: { countryCode: 'JP', name: '日本語' },
};

export const LanguageSelector = () => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = languageConfig[language];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (lang: Language) => {
    setLanguage(lang);
    setIsOpen(false);
  };

  return (
    <div className="language-selector" ref={dropdownRef}>
      <button
        className="language-selector__button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <ReactCountryFlag 
          countryCode={currentLang.countryCode}
          svg
          style={{
            width: '20px',
            height: '14px',
          }}
          title={currentLang.name}
        />
        <span>{currentLang.name}</span>
        <FiChevronDown className={`language-selector__chevron ${isOpen ? 'language-selector__chevron--open' : ''}`} />
      </button>

      {isOpen && (
        <div className="language-selector__dropdown" role="listbox">
          {Object.entries(languageConfig).map(([key, config]) => (
            <button
              key={key}
              className={`language-selector__option ${language === key ? 'language-selector__option--selected' : ''}`}
              onClick={() => handleSelect(key as Language)}
              role="option"
              aria-selected={language === key}
            >
              <ReactCountryFlag 
                countryCode={config.countryCode}
                svg
                style={{
                  width: '20px',
                  height: '14px',
                }}
                title={config.name}
              />
              <span>{config.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};


import { useEffect, useRef, useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import { FiChevronDown, FiClock, FiX } from 'react-icons/fi';
import './CommonSettingsPage.css';

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

interface HolidayItem {
  id: number;
  date: string;
  name: string;
}

const languageConfig: Record<string, { countryCode: string; name: string }> = {
  ko: { countryCode: 'KR', name: '한국어' },
  en: { countryCode: 'US', name: 'English' },
  ja: { countryCode: 'JP', name: '일본어' },
};

const timeOptions = (() => {
  const times: { value: string; label: string }[] = [];
  for (let i = 0; i < 24; i++) {
    const hour = i.toString().padStart(2, '0');
    ['00', '30'].forEach((min) => {
      const value = `${hour}:${min}`;
      let displayHour = i;
      let ampm = '오전';
      if (i >= 12) {
        ampm = '오후';
        if (i > 12) displayHour = i - 12;
      }
      if (displayHour === 0) displayHour = 12;
      times.push({
        value,
        label: `${ampm} ${displayHour.toString().padStart(2, '0')}:${min}`,
      });
    });
  }
  return times;
})();

export const CommonSettingsPage = () => {
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [isDirectAddOpen, setIsDirectAddOpen] = useState(false);
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayName, setHolidayName] = useState('');
  const [includePublicHoliday, setIncludePublicHoliday] = useState(false);
  const [weeklyRepeat, setWeeklyRepeat] = useState(false);

  const [workStartTime, setWorkStartTime] = useState('09:00');
  const [workEndTime, setWorkEndTime] = useState('18:00');
  const [isWorkStartOpen, setIsWorkStartOpen] = useState(false);
  const [isWorkEndOpen, setIsWorkEndOpen] = useState(false);

  const [breakStartTime, setBreakStartTime] = useState('12:00');
  const [breakEndTime, setBreakEndTime] = useState('13:00');
  const [isBreakStartOpen, setIsBreakStartOpen] = useState(false);
  const [isBreakEndOpen, setIsBreakEndOpen] = useState(false);

  const [startMent, setStartMent] = useState('');
  const [holidayMent, setHolidayMent] = useState('');
  const [breakMent, setBreakMent] = useState('');
  const [serviceLanguage, setServiceLanguage] = useState('ko');
  const [voice, setVoice] = useState('voice1');
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);

  const langDropdownRef = useRef<HTMLDivElement>(null);
  const workStartRef = useRef<HTMLDivElement>(null);
  const workEndRef = useRef<HTMLDivElement>(null);
  const breakStartRef = useRef<HTMLDivElement>(null);
  const breakEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
      if (workStartRef.current && !workStartRef.current.contains(event.target as Node)) {
        setIsWorkStartOpen(false);
      }
      if (workEndRef.current && !workEndRef.current.contains(event.target as Node)) {
        setIsWorkEndOpen(false);
      }
      if (breakStartRef.current && !breakStartRef.current.contains(event.target as Node)) {
        setIsBreakStartOpen(false);
      }
      if (breakEndRef.current && !breakEndRef.current.contains(event.target as Node)) {
        setIsBreakEndOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const addHoliday = () => {
    if (!holidayDate || !holidayName.trim()) return;
    setHolidays((prev) => [...prev, { id: Date.now(), date: holidayDate, name: holidayName.trim() }]);
    setHolidayDate('');
    setHolidayName('');
    setIsDirectAddOpen(false);
  };

  const removeHoliday = (id: number) => {
    setHolidays((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="common-settings-page">
      <div className="common-settings-card">
        <h2 className="common-settings-title">공통 설정</h2>
        <p className="common-settings-desc">
          휴일설정, 업무시간 설정, 휴게시간 설정, 기본멘트, 기본언어 및 음성을 설정해주세요.
        </p>

        <section className="settings-section">
          <h3>휴일 등록</h3>
          <div className="day-row">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                className={`day-btn ${selectedDays.includes(day) ? 'selected' : ''}`}
                onClick={() => toggleDay(day)}
              >
                {day}
              </button>
            ))}
            <button type="button" className="direct-add-btn" onClick={() => setIsDirectAddOpen((prev) => !prev)}>
              날짜 직접 추가
            </button>
            <label className="check-label">
              <input
                type="checkbox"
                checked={includePublicHoliday}
                onChange={(e) => setIncludePublicHoliday(e.target.checked)}
              />
              법정 공휴일 포함
            </label>
            <label className="check-label">
              <input type="checkbox" checked={weeklyRepeat} onChange={(e) => setWeeklyRepeat(e.target.checked)} />
              매주 반복
            </label>
          </div>

          {isDirectAddOpen && (
            <div className="holiday-input-row">
              <input type="date" value={holidayDate} onChange={(e) => setHolidayDate(e.target.value)} />
              <input
                type="text"
                placeholder="휴일명 입력"
                value={holidayName}
                onChange={(e) => setHolidayName(e.target.value)}
              />
              <button type="button" className="confirm-btn" onClick={addHoliday}>
                확인
              </button>
            </div>
          )}

          <div className="holiday-list">
            {holidays.map((h) => (
              <span key={h.id} className="holiday-chip">
                {h.date}({h.name})
                <button
                  type="button"
                  className="holiday-chip-remove"
                  onClick={() => removeHoliday(h.id)}
                  aria-label="휴일 제거"
                >
                  <FiX />
                </button>
              </span>
            ))}
          </div>
        </section>

        <section className="settings-section">
          <h3>업무시간 등록</h3>
          <div className="time-row">
            <div className="time-select" ref={workStartRef}>
              <button type="button" className="time-select-btn" onClick={() => setIsWorkStartOpen((prev) => !prev)}>
                <span>{workStartTime}</span>
                <FiChevronDown />
              </button>
              {isWorkStartOpen && (
                <div className="time-select-options">
                  {timeOptions.map((opt) => (
                    <button
                      key={`work-start-${opt.value}`}
                      type="button"
                      className="time-select-option"
                      onClick={() => {
                        setWorkStartTime(opt.value);
                        setIsWorkStartOpen(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="time-sep">~</span>
            <div className="time-select" ref={workEndRef}>
              <button type="button" className="time-select-btn" onClick={() => setIsWorkEndOpen((prev) => !prev)}>
                <span>{workEndTime}</span>
                <FiChevronDown />
              </button>
              {isWorkEndOpen && (
                <div className="time-select-options">
                  {timeOptions.map((opt) => (
                    <button
                      key={`work-end-${opt.value}`}
                      type="button"
                      className="time-select-option"
                      onClick={() => {
                        setWorkEndTime(opt.value);
                        setIsWorkEndOpen(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <FiClock className="time-icon" />
          </div>
        </section>

        <section className="settings-section">
          <h3>휴게시간 등록</h3>
          <div className="time-row">
            <div className="time-select" ref={breakStartRef}>
              <button type="button" className="time-select-btn" onClick={() => setIsBreakStartOpen((prev) => !prev)}>
                <span>{breakStartTime}</span>
                <FiChevronDown />
              </button>
              {isBreakStartOpen && (
                <div className="time-select-options">
                  {timeOptions.map((opt) => (
                    <button
                      key={`break-start-${opt.value}`}
                      type="button"
                      className="time-select-option"
                      onClick={() => {
                        setBreakStartTime(opt.value);
                        setIsBreakStartOpen(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="time-sep">~</span>
            <div className="time-select" ref={breakEndRef}>
              <button type="button" className="time-select-btn" onClick={() => setIsBreakEndOpen((prev) => !prev)}>
                <span>{breakEndTime}</span>
                <FiChevronDown />
              </button>
              {isBreakEndOpen && (
                <div className="time-select-options">
                  {timeOptions.map((opt) => (
                    <button
                      key={`break-end-${opt.value}`}
                      type="button"
                      className="time-select-option"
                      onClick={() => {
                        setBreakEndTime(opt.value);
                        setIsBreakEndOpen(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <FiClock className="time-icon" />
          </div>
        </section>

        <section className="settings-section">
          <h3>시작 멘트 등록</h3>
          <input
            className="full-input"
            value={startMent}
            placeholder="안녕하세요. 주식회사 퓨렌스입니다."
            onChange={(e) => setStartMent(e.target.value)}
          />
        </section>

        <section className="settings-section">
          <h3>휴일 멘트 등록</h3>
          <input
            className="full-input"
            value={holidayMent}
            placeholder="현재는 업무시간이 아닙니다."
            onChange={(e) => setHolidayMent(e.target.value)}
          />
        </section>

        <section className="settings-section">
          <h3>휴게시간 멘트 등록</h3>
          <input
            className="full-input"
            value={breakMent}
            placeholder="현재는 점심시간 입니다."
            onChange={(e) => setBreakMent(e.target.value)}
          />
        </section>

        <section className="settings-section two-col">
          <div>
            <h3>기본 언어 선택</h3>
            <div className="custom-select-container" ref={langDropdownRef}>
              <button type="button" className="custom-select-btn" onClick={() => setIsLangOpen((prev) => !prev)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ReactCountryFlag
                    countryCode={languageConfig[serviceLanguage].countryCode}
                    svg
                    style={{ width: '20px', height: '15px' }}
                  />
                  {languageConfig[serviceLanguage].name}
                </div>
                <FiChevronDown />
              </button>

              {isLangOpen && (
                <div className="custom-select-options">
                  {Object.keys(languageConfig).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="custom-option"
                      onClick={() => {
                        setServiceLanguage(key);
                        setIsLangOpen(false);
                      }}
                    >
                      <ReactCountryFlag
                        countryCode={languageConfig[key].countryCode}
                        svg
                        style={{ width: '20px', height: '15px' }}
                      />
                      {languageConfig[key].name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <h3>기본 음성 선택</h3>
            <select className="full-input" value={voice} onChange={(e) => setVoice(e.target.value)}>
              <option value="voice1">기본 음성 (여성)</option>
              <option value="voice2">기본 음성 (남성)</option>
            </select>
          </div>
        </section>
      </div>
    </div>
  );
};

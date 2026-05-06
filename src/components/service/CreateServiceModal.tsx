import { useState, useRef, useEffect, useMemo, useContext } from 'react';
import ReactCountryFlag from 'react-country-flag';
import { FiCheck, FiChevronLeft, FiChevronDown, FiArrowRight } from 'react-icons/fi';
import { LanguageContext } from '../../contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { ServiceDetailResponse } from '../../api/serviceApi';
import { getDepartments, Department, DepartmentListResponse, getAgents, AgentListResponse } from '../../api/departmentApi';
import { ContactListSection } from './common/ContactListSection';
import { ClaimSettingsSection } from './claim/ClaimSettingsSection';
import { OperatorOptionsSection } from './operator/OperatorOptionsSection';
import { useCreateServiceForm } from './common/useCreateServiceForm';
import './CreateServiceModal.css';

interface CreateServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: ServiceDetailResponse | null;
}

const days = ['월', '화', '수', '목', '금', '토', '일'];
const dayMap: { [key: string]: string } = {
  월: 'dayMon',
  화: 'dayTue',
  수: 'dayWed',
  목: 'dayThu',
  금: 'dayFri',
  토: 'daySat',
  일: 'daySun',
};

const languageConfig: Record<string, { countryCode: string, name: string }> = {
  ko: { countryCode: 'KR', name: '한국어' },
  en: { countryCode: 'US', name: 'English' },
  ja: { countryCode: 'JP', name: '日本語' },
};

export const CreateServiceModal = ({ isOpen, onClose, initialService = null }: CreateServiceModalProps) => {
  const { t } = useContext(LanguageContext)!;
  const isEditMode = useMemo(() => {
    if (!initialService) return false;
    return initialService.svc_id !== undefined;
  }, [initialService]);
  const editingServiceId = useMemo(() => {
    if (!initialService) return undefined;
    const rawId = initialService.svc_id;
    if (typeof rawId === 'string' || typeof rawId === 'number') return rawId;
    return undefined;
  }, [initialService]);
  const {
    step,
    selectedType,
    serviceName,
    setServiceName,
    openTime,
    setOpenTime,
    closeTime,
    setCloseTime,
    startMent,
    setStartMent,
    outOfHoursMessage,
    setOutOfHoursMessage,
    holidayMessage,
    setHolidayMessage,
    selectedDays,
    includePublicHolidays,
    setIncludePublicHolidays,
    serviceLanguage,
    setServiceLanguage,
    voice,
    setVoice,
    contactList,
    setContactList,
    isContactModalOpen,
    setIsContactModalOpen,
    newContact,
    setNewContact,
    useSecondaryPhone,
    useStartConfirmMent,
    setUseStartConfirmMent,
    startConfirmMent,
    setStartConfirmMent,
    useFinalConfirmMent,
    setUseFinalConfirmMent,
    useSimilarConfirmMent,
    setUseSimilarConfirmMent,
    operatorListType,
    setOperatorListType,
    whiteHasNumberAction,
    setWhiteHasNumberAction,
    whiteNoNumberAction,
    setWhiteNoNumberAction,
    blackHasNumberAction,
    setBlackHasNumberAction,
    blackNoNumberAction,
    setBlackNoNumberAction,
    whiteRejectMent,
    setWhiteRejectMent,
    blackRejectMent,
    setBlackRejectMent,
    connectionType,
    setConnectionType,
    notificationMethods,
    numberType,
    setNumberType,
    existingNumber,
    setExistingNumber,
    channelPack,
    setChannelPack,
    overflowPolicy,
    setOverflowPolicy,
    errors,
    steps,
    totalSteps,
    isContactStep,
    isNumberStep,
    isScenarioStep,
    isCompleteStep,
    handleSelectType,
    handleNext,
    handleBack,
    toggleDay,
    handleAddContact,
    handleDeleteContact,
    toggleNotificationMethod,
  } = useCreateServiceForm({
    isOpen,
    isEditMode,
    initialService,
    editingServiceId,
    t,
  });

  const [isLangOpen, setIsLangOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  // Load Departments for Contact Modal
  const { data: deptData, isPending: isDeptLoading, error: deptError } = useQuery<DepartmentListResponse>({
    queryKey: ['departments', 'contact-modal'],
    queryFn: () => getDepartments(1, 100), // Fetch up to 100
    enabled: isContactModalOpen,
    staleTime: 5 * 60 * 1000,
  });

  // Debug Departments Data
  useEffect(() => {
    if (isContactModalOpen) {
      console.log('Fetching Departments:', { isDeptLoading, deptError, deptData });
    }
  }, [isContactModalOpen, isDeptLoading, deptError, deptData]);

  const departmentsList: Department[] = useMemo(() => {
    if (!deptData) return [];
    return deptData.departments || deptData.items || [];
  }, [deptData]);


  // Load Agents for Contact List (Step 3)
  const { data: agentsData } = useQuery<AgentListResponse>({
    queryKey: ['agents', 'modal-list'],
    queryFn: () => getAgents(1, 100),
    enabled: isContactStep && isOpen,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (isContactStep && agentsData?.items && contactList.length === 0) {
      setContactList(agentsData.items.map((agent) => ({
        id: agent.agent_id || Date.now() + Math.floor(Math.random() * 1000),
        agent_id: agent.agent_id,
        name: agent.agent_name,
        position: agent.position || '',
        role: '',
        phone: agent.phone_number || '',
        secondary_phone: '',
        email: agent.email || '',
        dept_id: agent.dept_id,
        dept_name: agent.dept_name,
      })));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isContactStep, agentsData]);

  const timeOptions = useMemo(() => {
    const times: { value: string, label: string }[] = [];
    for (let i = 0; i < 24; i++) {
      const hour = i.toString().padStart(2, '0');
      ['00', '30'].forEach((min) => {
        const timeVal = `${hour}:${min}`;
        let displayHour = i;
        let ampm = t('timeAm');
        if (i >= 12) {
          ampm = t('timePm');
          if (i > 12) displayHour = i - 12;
        }
        if (displayHour === 0) displayHour = 12;
        const displayLabel = `${ampm} ${displayHour.toString().padStart(2, '0')}:${min}`;
        times.push({ value: timeVal, label: displayLabel });
      });
    }
    return times;
  }, [t]);

  const modalBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [step]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [langDropdownRef]);

  if (!isOpen) return null;
  const handleSelectDepartment = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const deptId = Number(e.target.value);
    const deptName = departmentsList.find(d => d.dept_id === deptId)?.dept_name || '';
    setNewContact({
      ...newContact,
      dept_id: deptId,
      dept_name: deptName,
    });
  };

  // Helper to render guide box content based on channel pack
  const renderGuideContent = () => {
    if (!channelPack) return null;
    const channelCount = parseInt(channelPack.replace('ch', ''));
    const callsPerHour = channelCount * 25; 
    
    return (
      <ul className="guide-list">
        <li className="guide-item">
          {t('guideCurrent').replace('{pack}', channelPack).replace('{count}', channelCount.toString())}
        </li>
        <li className="guide-item">
          {t('guideTime').replace('{calls}', callsPerHour.toString())}
        </li>
        <li className="guide-item">{t('guideOverflow')}</li>
      </ul>
    );
  };
  
  const channelPacks: Array<'1ch' | '5ch' | '10ch' | '20ch'> = ['1ch', '5ch', '10ch', '20ch'];


  return (
    <div className="create-service-modal-overlay">
      <div className="create-service-modal">
        {/* Sidebar */}
        <div className="modal-sidebar">
          <div className="modal-sidebar-title">{isEditMode ? t('updateServiceTitle') : t('createServiceTitle')}</div>
          
          {steps.map((s) => (
            <div 
              key={s.id} 
              className={`step-item ${step === s.id ? 'active' : ''} ${step > s.id ? 'completed' : ''}`}
            >
              <div className="step-indicator">
                <div className="step-number">
                  {step > s.id ? <FiCheck /> : s.id}
                </div>
                <div className="step-line"></div>
              </div>
              <div className="step-content">
                <div className="step-title">{s.title}</div>
                {s.desc && <div className="step-desc" style={{ whiteSpace: 'pre-line' }}>{s.desc}</div>}
              </div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="modal-content-area" style={{ position: 'relative' }}>
          <div className="modal-body" ref={modalBodyRef}>
            
            {/* Step 1: ?쒕퉬??????좏깮 */}
            {step === 1 && (
              <>
                <div className="content-step-label">{t('step')} 1</div>
                <div className="content-title">{t('step1')}</div>
                <div className="content-desc">{t('step1Desc')}</div>

                <div className="service-type-list">
                  {/* FAQ */}
                  <div 
                    className={`service-type-card ${selectedType === 'FAQ' ? 'selected' : ''} ${errors.serviceType ? 'error' : ''}`}
                    onClick={() => handleSelectType('FAQ')}
                  >
                    <div className="card-header">
                      <div className="card-badge-title">
                        <span className="service-badge badge-faq">{t('serviceTypeFaq')}</span>
                        <span className="card-title">{t('faqDesc')}</span>
                      </div>
                      {selectedType === 'FAQ' && <div className="check-icon"><FiCheck /></div>}
                    </div>
                    <div className="card-desc">{t('faqDesc')}</div>
                    <div className="card-sub-info">{t('faqSub')}</div>
                  </div>

                  {/* 援먰솚??*/}
                  <div 
                    className={`service-type-card ${selectedType === 'OPERATOR' ? 'selected' : ''} ${errors.serviceType ? 'error' : ''}`}
                    onClick={() => handleSelectType('OPERATOR')}
                  >
                    <div className="card-header">
                      <div className="card-badge-title">
                        <span className="service-badge badge-operator">{t('serviceTypeOperator')}</span>
                        <span className="card-title">{t('operatorDesc')}</span>
                      </div>
                      {selectedType === 'OPERATOR' && <div className="check-icon"><FiCheck /></div>}
                    </div>
                    <div className="card-desc">{t('operatorDesc')}</div>
                    <div className="card-sub-info">{t('operatorSub')}</div>
                  </div>
                  
                  {/* 肄쒕갚 */}
                  <div 
                    className={`service-type-card ${selectedType === 'CALLBACK' ? 'selected' : ''} ${errors.serviceType ? 'error' : ''}`}
                    onClick={() => handleSelectType('CALLBACK')}
                  >
                    <div className="card-header">
                      <div className="card-badge-title">
                        <span className="service-badge badge-callback">{t('serviceTypeCallback')}</span>
                        <span className="card-title">{t('callbackTitle')}</span>
                      </div>
                      {selectedType === 'CALLBACK' && <div className="check-icon"><FiCheck /></div>}
                    </div>
                    <div className="card-desc">{t('callbackDesc')}</div>
                    <div className="card-sub-info">{t('callbackSub')}</div>
                  </div>

                  {/* ?대젅??*/}
                  <div 
                    className={`service-type-card ${selectedType === 'CLAIM' ? 'selected' : ''} ${errors.serviceType ? 'error' : ''}`}
                    onClick={() => handleSelectType('CLAIM')}
                  >
                    <div className="card-header">
                      <div className="card-badge-title">
                        <span className="service-badge badge-claim">{t('serviceTypeClaim')}</span>
                        <span className="card-title">{t('claimTitle')}</span>
                      </div>
                      {selectedType === 'CLAIM' && <div className="check-icon"><FiCheck /></div>}
                    </div>
                    <div className="card-desc">{t('claimDesc')}</div>
                    <div className="card-sub-info">{t('claimSub')}</div>
                  </div>

                  {/* ?덉빟 */}
                  <div 
                    className={`service-type-card ${selectedType === 'RESERVATION' ? 'selected' : ''} ${errors.serviceType ? 'error' : ''}`}
                    onClick={() => handleSelectType('RESERVATION')}
                  >
                    <div className="card-header">
                      <div className="card-badge-title">
                        <span className="service-badge badge-reservation">{t('serviceTypeReservation')}</span>
                        <span className="card-title">{t('reservationTitle')}</span>
                      </div>
                      {selectedType === 'RESERVATION' && <div className="check-icon"><FiCheck /></div>}
                    </div>
                    <div className="card-desc">{t('reservationDesc')}</div>
                    <div className="card-sub-info">{t('reservationSub')}</div>
                  </div>
                </div>
              </>
            )}

            {/* Step 2: 湲곕낯?뺣낫 ?낅젰 */}
            {step === 2 && (
              <>
                <div className="content-step-label">{t('step')} 2</div>
                <div className="content-title">{t('basicInfoInput')}</div>
                <div className="content-desc">{t('basicInfoDesc')}</div>

                <div className="form-group">
                  <label className="form-label">{t('serviceName')}</label>
                  <input 
                    type="text" 
                    className={`form-input ${errors.serviceName ? 'error' : ''}`}
                    placeholder={t('inputServiceName')} 
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('businessHours')}</label>
                  <div className="form-row">
                     <div className="form-col">
                        <select 
                          className={`form-select ${errors.openTime ? 'error' : ''}`}
                          value={openTime}
                          onChange={(e) => setOpenTime(e.target.value)}
                        >
                          {timeOptions.map(opt => (
                            <option key={`open-${opt.value}`} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                     </div>
                     <div style={{ display: 'flex', alignItems: 'center', margin: '0 8px' }}>~</div>
                     <div className="form-col">
                        <select 
                          className={`form-select ${errors.closeTime ? 'error' : ''}`}
                          value={closeTime}
                          onChange={(e) => setCloseTime(e.target.value)}
                        >
                          {timeOptions.map(opt => (
                            <option key={`close-${opt.value}`} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                     </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('startMent')}</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={t('startMentPlaceholder')}
                    value={startMent}
                    onChange={(e) => setStartMent(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('outOfHoursMessage')}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t('outOfHoursPlaceholder')}
                    value={outOfHoursMessage}
                    onChange={(e) => setOutOfHoursMessage(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t('holidaySettings')}</label>
                  <div className="day-selector">
                    {days.map(day => (
                      <button 
                        key={day} 
                        className={`day-btn ${selectedDays.includes(day) ? 'selected' : ''} ${errors.selectedDays ? 'error' : ''}`}
                        onClick={() => toggleDay(day)}
                      >
                        {t(dayMap[day])}
                      </button>
                    ))}
                  </div>
                  <div 
                    className="checkbox-label"
                    onClick={() => setIncludePublicHolidays(!includePublicHolidays)}
                  >
                    <div className={`custom-checkbox ${includePublicHolidays ? 'checked' : ''}`}>
                      {includePublicHolidays && <FiCheck size={14} />}
                    </div>
                    {t('includePublicHolidays')}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{t('holidayMessage')}</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={t('holidayPlaceholder')}
                    value={holidayMessage}
                    onChange={(e) => setHolidayMessage(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-col">
                    <label className="form-label">{t('defaultLanguage')}</label>
                    <div className="custom-select-container" ref={langDropdownRef}>
                      <button 
                        className="custom-select-btn"
                        onClick={() => setIsLangOpen(!isLangOpen)}
                      >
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
                  <div className="form-col">
                    <label className="form-label">{t('defaultVoice')}</label>
                    <select 
                      className={`form-select ${errors.voice ? 'error' : ''}`}
                      value={voice}
                      onChange={(e) => setVoice(e.target.value)}
                    >
                      <option value="" disabled>{t('voiceDefault')}</option>
                      <option value="voice1">{t('voice1')}</option>
                      <option value="voice2">{t('voice2')}</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Step 3 (Extended): ?곕씫泥?由ъ뒪??or ?대젅???ㅼ젙 */}
            {isContactStep && (
              <>
                <div className="content-step-label">{t('step')} 3</div>
                <div className="content-title">
                  {selectedType === 'CLAIM' ? t('claimSettings') : t('contactList')}
                </div>
                
                <ContactListSection
                  t={t}
                  selectedType={selectedType}
                  contactList={contactList}
                  useSecondaryPhone={useSecondaryPhone}
                  errors={errors}
                  onAddContact={() => setIsContactModalOpen(true)}
                  onDeleteContact={handleDeleteContact}
                  onSecondaryPhoneChange={(id, value) => {
                    setContactList(contactList.map((c) => (c.id === id ? { ...c, secondary_phone: value } : c)));
                  }}
                />

                {selectedType === 'OPERATOR' && (
                  <OperatorOptionsSection
                    errors={errors}
                    t={t}
                    useSecondaryPhone={useSecondaryPhone}
                    useStartConfirmMent={useStartConfirmMent}
                    startConfirmMent={startConfirmMent}
                    useFinalConfirmMent={useFinalConfirmMent}
                    useSimilarConfirmMent={useSimilarConfirmMent}
                    operatorListType={operatorListType}
                    whiteHasNumberAction={whiteHasNumberAction}
                    whiteNoNumberAction={whiteNoNumberAction}
                    blackHasNumberAction={blackHasNumberAction}
                    blackNoNumberAction={blackNoNumberAction}
                    whiteRejectMent={whiteRejectMent}
                    blackRejectMent={blackRejectMent}
                    setUseStartConfirmMent={setUseStartConfirmMent}
                    setStartConfirmMent={setStartConfirmMent}
                    setUseFinalConfirmMent={setUseFinalConfirmMent}
                    setUseSimilarConfirmMent={setUseSimilarConfirmMent}
                    setOperatorListType={setOperatorListType}
                    setWhiteHasNumberAction={setWhiteHasNumberAction}
                    setWhiteNoNumberAction={setWhiteNoNumberAction}
                    setBlackHasNumberAction={setBlackHasNumberAction}
                    setBlackNoNumberAction={setBlackNoNumberAction}
                    setWhiteRejectMent={setWhiteRejectMent}
                    setBlackRejectMent={setBlackRejectMent}
                  />
                )}

                {/* Claim Specific Options */}
                {selectedType === 'CLAIM' && (
                  <ClaimSettingsSection
                    t={t}
                    errors={errors}
                    connectionType={connectionType}
                    notificationMethods={notificationMethods}
                    setConnectionType={setConnectionType}
                    toggleNotificationMethod={toggleNotificationMethod}
                  />
                )}
              </>
            )}

            {/* Step 3 (Normal) / Step 4 (Extended): 踰덊샇/梨꾨꼸 ?곌껐 */}
            {isNumberStep && (
              <>
                <div className="content-step-label">{t('step')} {step}</div>
                <div className="content-title">{t('numberChannelConnect')}</div>
                <div className="content-desc">{t('numberChannelDesc')}</div>

                <div className="form-group">
                  <label className="form-label">{t('selectNumber')}</label>
                  <div className="radio-card-group">
                    <div 
                      className={`radio-card ${numberType === 'existing' ? 'selected' : ''} ${errors.numberType ? 'error' : ''}`}
                      onClick={() => setNumberType('existing')}
                    >
                      <div className="radio-card-content">
                        <span className="radio-card-title">{t('useExistingNumber')}</span>
                        <span className="radio-card-desc">{t('useExistingNumberDesc')}</span>
                      </div>
                      <div className="radio-check">
                        {numberType === 'existing' && <FiCheck />}
                      </div>
                    </div>
                    <div 
                      className={`radio-card ${numberType === 'new' ? 'selected' : ''} ${errors.numberType ? 'error' : ''}`}
                      onClick={() => setNumberType('new')}
                    >
                      <div className="radio-card-content">
                        <span className="radio-card-title">{t('requestNewNumber')}</span>
                        <span className="radio-card-desc">{t('requestNewNumberDesc')}</span>
                      </div>
                      <div className="radio-check">
                        {numberType === 'new' && <FiCheck />}
                      </div>
                    </div>
                  </div>
                </div>

                {numberType === 'existing' && (
                  <div className="form-group">
                    <label className="form-label">{t('selectExistingNumber')}</label>
                    <select 
                      className={`form-select ${errors.existingNumber ? 'error' : ''}`}
                      value={existingNumber}
                      onChange={(e) => setExistingNumber(e.target.value)}
                    >
                      <option value="" disabled>{t('selectExistingNumber')}</option>
                      <option value="070-0000-0000">070-0000-0000</option>
                      <option value="070-1234-5678">070-1234-5678</option>
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{t('selectChannelPack')}</label>
                  <div className="radio-card-group">
                    {channelPacks.map((ch) => (
                      <div 
                        key={ch}
                        className={`radio-card ${channelPack === ch ? 'selected' : ''} ${errors.channelPack ? 'error' : ''}`}
                        onClick={() => setChannelPack(ch)}
                        style={{ padding: '12px' }}
                      >
                        <div className="radio-card-content">
                          <span className="radio-card-title">{ch}</span>
                          <span className="radio-card-desc">
                            {ch === '1ch' && t('smallScale')}
                            {ch === '5ch' && t('generalRec')}
                            {ch === '10ch' && t('midScale')}
                            {ch === '20ch' && t('largeScale')}
                          </span>
                        </div>
                        <div className="radio-check" style={{ width: '16px', height: '16px', fontSize: '10px' }}>
                          {channelPack === ch && <FiCheck />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="guide-box">
                  <div className="guide-title">{t('guideTitle')}</div>
                  {renderGuideContent()}
                </div>

                <div className="form-group">
                  <label className="form-label">{t('overflowPolicy')}</label>
                  <select 
                    className={`form-select ${errors.overflowPolicy ? 'error' : ''}`}
                    value={overflowPolicy}
                    onChange={(e) => setOverflowPolicy(e.target.value)}
                  >
                    <option value="" disabled>{t('overflowPolicy')}</option>
                    <option value="standby">{t('policyStandby')}</option>
                    <option value="callback">{t('policyCallback')}</option>
                    <option value="drop">{t('policyDrop')}</option>
                  </select>
                  <div className="helper-text">{t('overflowPolicyDesc')}</div>
                </div>
              </>
            )}

            {/* Step 4 (Normal) / Step 5 (Extended): 湲곕낯 ?쒕굹由ъ삤 ?먮룞 ?앹꽦 諛??뺤씤 */}
            {isScenarioStep && (
              <>
                <div className="content-step-label">{t('step')} {step}</div>
                <div className="content-title">{t('scenarioCheck')}</div>
                <div className="content-desc">{t('scenarioCheckDesc')}</div>

                <div className="scenario-section-title">{t('callScenario')}</div>
                <div className="scenario-flow">
                  <div className="flow-node">{t('flowStart')}</div>
                  <div className="flow-arrow"><FiArrowRight /></div>
                  <div className="flow-node">{t('flowGreeting')}</div>
                  <div className="flow-arrow"><FiArrowRight /></div>
                  <div className="flow-node">{t('flowQuestion')}</div>
                  <div className="flow-arrow"><FiArrowRight /></div>
                  <div className="flow-node">{t('flowCheck')}</div>
                  <div className="flow-arrow"><FiArrowRight /></div>
                  <div className="flow-node">{t('flowMatch')}</div>
                  <div className="flow-arrow"><FiArrowRight /></div>
                  <div className="flow-node">{t('flowResult')}</div>
                </div>
              </>
            )}

            {/* Final Step: ?앹꽦 ?꾨즺 */}
            {isCompleteStep && (
              <div className="step5-container">
                <div className="success-icon-large">
                  <FiCheck />
                </div>
                <div className="step5-title">{t('creationComplete')}</div>
                <div className="step5-desc">{t('creationCompleteDesc')}</div>
                <button 
                  className="btn-next" 
                  style={{ marginTop: '32px' }} 
                  onClick={onClose}
                >
                  {t('close')}
                </button>
              </div>
            )}
          </div>

          {!isCompleteStep && (
            <div className="modal-footer">
              {step > 1 && step < totalSteps && (
                <button className="btn-back" onClick={handleBack}>
                  <FiChevronLeft /> {t('prev')}
                </button>
              )}
              
              {step < totalSteps && <button className="btn-cancel" onClick={onClose}>{t('cancel')}</button>}
              
              <button className="btn-next" onClick={step === totalSteps ? onClose : handleNext}>
                {step === totalSteps ? t('close') : (step === totalSteps - 1 ? (isEditMode ? t('updateService') : t('createService')) : t('next'))}
              </button>
            </div>
          )}

          {/* Contact Add Sub-Modal */}
          {isContactModalOpen && (
            <div className="sub-modal-overlay">
              <div className="sub-modal">
                <div className="sub-modal-title">{t('addContactTitle')}</div>
                
                <div className="form-group" style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
                  <label className="form-label">{t('selectDepartment')}</label>
                  <select 
                    className="form-select"
                    onChange={handleSelectDepartment}
                    defaultValue=""
                  >
                    <option value="" disabled>{t('selectDepartmentPlaceholder')}</option>
                    
                    {isDeptLoading && <option disabled>遺덈윭?ㅻ뒗 以?..</option>}
                    {deptError && <option disabled>遺???뺣낫瑜?遺덈윭?ㅼ? 紐삵뻽?듬땲??</option>}
                    {!isDeptLoading && !deptError && departmentsList.length === 0 && (
                      <option disabled>?깅줉??遺?쒓? ?놁뒿?덈떎.</option>
                    )}

                    {departmentsList.map(dept => (
                      <option key={dept.dept_id} value={dept.dept_id}>{dept.dept_name}</option>
                    ))}
                  </select>
                </div>
                


                <div className="form-row">
                  <div className="form-col">
                    <label className="form-label">{t('contactName')}</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder={t('namePlaceholder')}
                      value={newContact.name}
                      onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                    />
                  </div>
                  <div className="form-col">
                    <label className="form-label">{t('contactPosition')}</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder={t('positionPlaceholder')}
                      value={newContact.position}
                      onChange={(e) => setNewContact({...newContact, position: e.target.value})}
                    />
                  </div>
                </div>

                <div className="form-row" style={{ marginTop: '16px' }}>
                  <div className="form-col">
                    <label className="form-label">??븷</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="??븷 ?낅젰"
                      value={newContact.role}
                      onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row" style={{ marginTop: '16px' }}>
                  <div className="form-col">
                    <label className="form-label">{t('contactPhone')}</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder={t('phonePlaceholder')}
                      value={newContact.phone}
                      onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                    />
                  </div>
                  <div className="form-col">
                    <label className="form-label">
                      {selectedType === 'OPERATOR' ? t('contactSecondaryPhone') : t('contactEmail')}
                    </label>
                    <input
                      type={selectedType === 'OPERATOR' ? 'text' : 'email'}
                      className="form-input"
                      placeholder={selectedType === 'OPERATOR' ? t('secondaryPhonePlaceholder') : t('emailPlaceholder')}
                      value={selectedType === 'OPERATOR' ? (newContact.secondary_phone || '') : newContact.email}
                      onChange={(e) => setNewContact({
                        ...newContact,
                        ...(selectedType === 'OPERATOR' ? { secondary_phone: e.target.value } : { email: e.target.value }),
                      })}
                    />
                  </div>
                </div>

                <div className="sub-modal-footer">
                  <button className="btn-sub-cancel" onClick={() => setIsContactModalOpen(false)}>{t('cancel')}</button>
                  <button className="btn-sub-save" onClick={handleAddContact}>{t('complete')}</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};


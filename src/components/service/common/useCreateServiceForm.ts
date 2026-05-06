import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { createService, updateService, ServiceDetailResponse } from '../../../api/serviceApi';
import { Contact, ListNoNumberActionType, ListNumberActionType, OperatorListType, ServiceType } from './serviceFormTypes';

interface UseCreateServiceFormParams {
  isOpen: boolean;
  isEditMode: boolean;
  initialService: ServiceDetailResponse | null;
  editingServiceId: string | number | undefined;
  t: (key: string) => string;
}

const dayFromNumber: Record<number, string> = {
  0: '월',
  1: '화',
  2: '수',
  3: '목',
  4: '금',
  5: '토',
  6: '일',
};

export const useCreateServiceForm = ({
  isOpen,
  isEditMode,
  initialService,
  editingServiceId,
  t,
}: UseCreateServiceFormParams) => {
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<ServiceType | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [openTime, setOpenTime] = useState('09:00');
  const [closeTime, setCloseTime] = useState('18:00');
  const [startMent, setStartMent] = useState('');
  const [outOfHoursMessage, setOutOfHoursMessage] = useState('');
  const [holidayMessage, setHolidayMessage] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [includePublicHolidays, setIncludePublicHolidays] = useState(false);
  const [serviceLanguage, setServiceLanguage] = useState('ko');
  const [voice, setVoice] = useState('voice1');
  const [contactList, setContactList] = useState<Contact[]>([]);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [newContact, setNewContact] = useState<Omit<Contact, 'id'>>({
    name: '',
    position: '',
    role: '',
    phone: '',
    secondary_phone: '',
    email: '',
    dept_id: undefined,
    dept_name: '',
  });
  const [useSecondaryPhone, setUseSecondaryPhone] = useState(false);
  const [useStartConfirmMent, setUseStartConfirmMent] = useState(false);
  const [startConfirmMent, setStartConfirmMent] = useState('');
  const [useFinalConfirmMent, setUseFinalConfirmMent] = useState(false);
  const [finalConfirmMent, setFinalConfirmMent] = useState('');
  const [useSimilarConfirmMent, setUseSimilarConfirmMent] = useState(false);
  const [similarConfirmMent, setSimilarConfirmMent] = useState('');
  const [operatorListType, setOperatorListType] = useState<OperatorListType>(null);
  const [whiteHasNumberAction, setWhiteHasNumberAction] = useState<ListNumberActionType>(null);
  const [whiteNoNumberAction, setWhiteNoNumberAction] = useState<ListNoNumberActionType>(null);
  const [blackHasNumberAction, setBlackHasNumberAction] = useState<ListNoNumberActionType>(null);
  const [blackNoNumberAction, setBlackNoNumberAction] = useState<ListNumberActionType>(null);
  const [whiteRejectMent, setWhiteRejectMent] = useState('');
  const [blackRejectMent, setBlackRejectMent] = useState('');
  const [connectionType, setConnectionType] = useState<'use' | 'unused' | null>(null);
  const [notificationMethods, setNotificationMethods] = useState<string[]>([]);
  const [numberType, setNumberType] = useState<'existing' | 'new' | null>(null);
  const [existingNumber, setExistingNumber] = useState('');
  const [channelPack, setChannelPack] = useState<'1ch' | '5ch' | '10ch' | '20ch' | null>(null);
  const [overflowPolicy, setOverflowPolicy] = useState('standby');
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const steps = useMemo(() => {
    const commonStart = [
      { id: 1, title: t('step1'), desc: t('step1Desc') },
      { id: 2, title: t('step2'), desc: t('step2Desc') },
    ];

    if (selectedType === 'OPERATOR' || selectedType === 'CALLBACK') {
      return [
        ...commonStart,
        { id: 3, title: t('contactList'), desc: t('step3ContactDesc') },
        { id: 4, title: t('numberChannelConnect'), desc: t('step4Desc') },
        { id: 5, title: t('scenarioCheck'), desc: t('step5Desc') },
        { id: 6, title: isEditMode ? t('updateService') : t('createService'), desc: '' },
      ];
    }

    if (selectedType === 'CLAIM') {
      return [
        ...commonStart,
        { id: 3, title: t('claimSettings'), desc: t('step3ClaimDesc') },
        { id: 4, title: t('numberChannelConnect'), desc: t('step4Desc') },
        { id: 5, title: t('scenarioCheck'), desc: t('step5Desc') },
        { id: 6, title: isEditMode ? t('updateService') : t('createService'), desc: '' },
      ];
    }

    return [
      ...commonStart,
      { id: 3, title: t('numberChannelConnect'), desc: t('step3Desc') || t('numberChannelDesc') },
      { id: 4, title: t('scenarioCheck'), desc: t('step5Desc') },
      { id: 5, title: isEditMode ? t('updateService') : t('createService'), desc: '' },
    ];
  }, [selectedType, t, isEditMode]);

  const totalSteps = steps.length;
  const isExtendedFlow = selectedType === 'OPERATOR' || selectedType === 'CLAIM' || selectedType === 'CALLBACK';
  const isContactStep = isExtendedFlow && step === 3;
  const isNumberStep = (!isExtendedFlow && step === 3) || (isExtendedFlow && step === 4);
  const isScenarioStep = (!isExtendedFlow && step === 4) || (isExtendedFlow && step === 5);
  const isCompleteStep = (!isExtendedFlow && step === 5) || (isExtendedFlow && step === 6);

  const resetForm = () => {
    setStep(1);
    setSelectedType(null);
    setServiceName('');
    setOpenTime('09:00');
    setCloseTime('18:00');
    setStartMent('');
    setOutOfHoursMessage('');
    setHolidayMessage('');
    setSelectedDays([]);
    setIncludePublicHolidays(false);
    setServiceLanguage('ko');
    setVoice('voice1');
    setContactList([]);
    setNewContact({ name: '', position: '', role: '', phone: '', secondary_phone: '', email: '', dept_id: undefined, dept_name: '' });
    setUseSecondaryPhone(false);
    setUseStartConfirmMent(false);
    setStartConfirmMent('');
    setUseFinalConfirmMent(false);
    setFinalConfirmMent('');
    setUseSimilarConfirmMent(false);
    setSimilarConfirmMent('');
    setOperatorListType(null);
    setWhiteHasNumberAction(null);
    setWhiteNoNumberAction(null);
    setBlackHasNumberAction(null);
    setBlackNoNumberAction(null);
    setWhiteRejectMent('');
    setBlackRejectMent('');
    setConnectionType(null);
    setNotificationMethods([]);
    setNumberType(null);
    setExistingNumber('');
    setChannelPack(null);
    setOverflowPolicy('standby');
    setErrors({});
  };

  const toBoolean = (value: unknown): boolean => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    if (typeof value === 'string') return value.toLowerCase() === 'true' || value === '1';
    return false;
  };

  const normalizeServiceType = (rawType: unknown): ServiceType | null => {
    const type = typeof rawType === 'string' ? rawType.toUpperCase() : '';
    if (type === 'RESERVE') return 'RESERVATION';
    if (type === 'FAQ' || type === 'OPERATOR' || type === 'CALLBACK' || type === 'CLAIM' || type === 'RESERVATION') {
      return type;
    }
    return null;
  };

  const applyInitialService = (service: ServiceDetailResponse) => {
    const normalizedType = normalizeServiceType(service.svc_type);
    const holidayDaysRaw = Array.isArray(service.holiday_days) ? service.holiday_days : [];
    const mappedDays = holidayDaysRaw
      .map((dayNum: unknown) => dayFromNumber[Number(dayNum)])
      .filter((day: string | undefined): day is string => Boolean(day));
    const operatorConfig = (
      normalizedType === 'OPERATOR'
        ? (service.common_config ?? service.svc_operator_config ?? service.operator_config ?? {})
        : (service.operator_config ?? {})
    ) as Record<string, unknown>;
    const operatorListTypeRaw = String(operatorConfig.operator_list_type ?? operatorConfig.list_type ?? '').toLowerCase();
    const operatorListTypeParsed: OperatorListType =
      operatorListTypeRaw === 'white' || operatorListTypeRaw === 'black' || operatorListTypeRaw === 'none'
        ? operatorListTypeRaw
        : null;
    const whiteHasNumberActionRaw = String(operatorConfig.white_has_number_action ?? '').toLowerCase();
    const whiteHasNumberActionParsed: ListNumberActionType =
      whiteHasNumberActionRaw === 'group_connect' || whiteHasNumberActionRaw === 'bot_connect'
        ? whiteHasNumberActionRaw
        : null;
    const whiteNoNumberActionRaw = String(operatorConfig.white_no_number_action ?? '').toLowerCase();
    const whiteNoNumberActionParsed: ListNoNumberActionType =
      whiteNoNumberActionRaw === 'reject' || whiteNoNumberActionRaw === 'receive'
        ? whiteNoNumberActionRaw
        : null;
    const blackHasNumberActionRaw = String(
      operatorConfig.black_has_number_action ?? operatorConfig.blacklist_action_type ?? operatorConfig.blacklist_action ?? ''
    ).toLowerCase();
    const blackHasNumberActionParsed: ListNoNumberActionType =
      blackHasNumberActionRaw === 'reject' || blackHasNumberActionRaw === 'receive'
        ? blackHasNumberActionRaw
        : null;
    const blackNoNumberActionRaw = String(operatorConfig.black_no_number_action ?? '').toLowerCase();
    const blackNoNumberActionParsed: ListNumberActionType =
      blackNoNumberActionRaw === 'group_connect' || blackNoNumberActionRaw === 'bot_connect'
        ? blackNoNumberActionRaw
        : null;
    const whiteRejectMentRaw = String(operatorConfig.white_reject_ment ?? '');
    const blackRejectMentRaw = String(operatorConfig.black_reject_ment ?? operatorConfig.blacklist_reject_ment ?? '');
    const contactsRaw = Array.isArray(service.contacts) && service.contacts.length > 0
      ? service.contacts
      : (Array.isArray(service.all_agent) ? service.all_agent : []);

    setStep(1);
    setSelectedType(normalizedType);
    setServiceName(String(service.svc_name ?? ''));
    setOpenTime(String(service.work_start_time ?? '09:00').slice(0, 5));
    setCloseTime(String(service.work_end_time ?? '18:00').slice(0, 5));
    setStartMent(String(service.start_ment ?? ''));
    setOutOfHoursMessage(String(service.out_of_work_ment ?? ''));
    setHolidayMessage(String(service.holiday_ment ?? ''));
    setSelectedDays(mappedDays);
    setIncludePublicHolidays(toBoolean(service.include_national_holiday));
    setServiceLanguage(String(service.base_language ?? 'ko'));
    setVoice(String(service.base_voice ?? 'voice1'));
    setConnectionType(toBoolean(service.claim_connection_use) ? 'use' : 'unused');
    const notificationConfig = service.notification_config as { methods?: string[] } | undefined;
    setNotificationMethods(Array.isArray(notificationConfig?.methods) ? notificationConfig.methods : []);
    setNumberType((service.number_type === 'existing' || service.number_type === 'new') ? service.number_type : null);
    setExistingNumber(String(service.phone_number ?? ''));
    setChannelPack(
      service.channel_pack === '1ch' || service.channel_pack === '5ch' || service.channel_pack === '10ch' || service.channel_pack === '20ch'
        ? service.channel_pack
        : null
    );
    setOverflowPolicy(String(service.overflow_policy ?? 'standby'));

    setContactList(contactsRaw.map((contact, index: number) => ({
      id: Number(contact.agent_id ?? index + 1),
      agent_id: contact.agent_id,
      name: String(contact.name ?? ''),
      position: String(contact.position ?? ''),
      role: String(contact.role ?? ''),
      phone: String(contact.phone ?? ''),
      secondary_phone: String(contact.secondary_phone ?? ''),
      email: String(contact.email ?? ''),
      dept_id: contact.dept_id ?? undefined,
      dept_name: '',
    })));

    setUseSecondaryPhone(false);
    setUseStartConfirmMent(toBoolean(operatorConfig.confirm_start_enabled));
    setStartConfirmMent(String(operatorConfig.confirm_start_ment ?? ''));
    setUseFinalConfirmMent(toBoolean(operatorConfig.final_confirm_enabled));
    setFinalConfirmMent(String(operatorConfig.final_confirm_ment ?? ''));
    setUseSimilarConfirmMent(toBoolean(operatorConfig.similar_people_enabled));
    setSimilarConfirmMent(String(operatorConfig.similar_people_ment ?? ''));
    setOperatorListType(operatorListTypeParsed);
    setWhiteHasNumberAction(whiteHasNumberActionParsed);
    setWhiteNoNumberAction(whiteNoNumberActionParsed);
    setBlackHasNumberAction(blackHasNumberActionParsed);
    setBlackNoNumberAction(blackNoNumberActionParsed);
    setWhiteRejectMent(whiteRejectMentRaw);
    setBlackRejectMent(blackRejectMentRaw);
    setErrors({});
  };

  useEffect(() => {
    if (isOpen) {
      if (isEditMode && initialService) {
        applyInitialService(initialService);
      } else {
        resetForm();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isEditMode, initialService]);

  const handleSelectType = (type: ServiceType) => {
    setSelectedType(type);
    setStep(1);
    setContactList([]);
    setUseSecondaryPhone(false);
    setUseStartConfirmMent(false);
    setStartConfirmMent('');
    setUseFinalConfirmMent(false);
    setFinalConfirmMent('');
    setUseSimilarConfirmMent(false);
    setSimilarConfirmMent('');
    setOperatorListType(null);
    setWhiteHasNumberAction(null);
    setWhiteNoNumberAction(null);
    setBlackHasNumberAction(null);
    setBlackNoNumberAction(null);
    setWhiteRejectMent('');
    setBlackRejectMent('');
    if (errors.serviceType) {
      const newErrors = { ...errors };
      delete newErrors.serviceType;
      setErrors(newErrors);
    }
  };

  const handleSubmit = async () => {
    try {
      const holidayMap: { [key: string]: number } = {
        월: 0, 화: 1, 수: 2, 목: 3, 금: 4, 토: 5, 일: 6,
      };
      const apiType = selectedType === 'RESERVATION' ? 'RESERVE' : selectedType;

      const requestData = {
        svc_name: serviceName,
        svc_type: apiType as 'FAQ' | 'OPERATOR' | 'CALLBACK' | 'CLAIM' | 'RESERVE',
        work_start_time: openTime ? `${openTime}:00` : undefined,
        work_end_time: closeTime ? `${closeTime}:00` : undefined,
        start_ment: startMent || undefined,
        out_of_work_ment: outOfHoursMessage || undefined,
        holiday_days: selectedDays.map((d) => holidayMap[d]),
        include_national_holiday: includePublicHolidays,
        holiday_ment: holidayMessage || undefined,
        base_language: serviceLanguage,
        base_voice: voice,
        ...(selectedType === 'CLAIM' ? { claim_connection_use: connectionType === 'use' } : {}),
        notification_config: notificationMethods.length > 0 ? { methods: notificationMethods } : undefined,
        contacts: contactList.length > 0 ? contactList.map(({ agent_id, name, position, role, phone, secondary_phone, email, dept_id }) => ({
          ...(agent_id !== undefined ? { agent_id } : {}),
          name,
          position,
          role,
          phone,
          ...(selectedType === 'OPERATOR' ? { secondary_phone: secondary_phone || undefined } : {}),
          email,
          dept_id,
        })) : undefined,
        ...(selectedType === 'OPERATOR' ? {
          use_secondary_phone: useSecondaryPhone,
          confirm_start_enabled: useStartConfirmMent,
          confirm_start_ment: startConfirmMent || undefined,
          final_confirm_enabled: useFinalConfirmMent,
          similar_people_enabled: useSimilarConfirmMent,
          similar_people_ment: similarConfirmMent || undefined,
          operator_list_type: operatorListType || undefined,
          white_has_number_action: operatorListType === 'white' ? (whiteHasNumberAction || undefined) : undefined,
          white_no_number_action: operatorListType === 'white' ? (whiteNoNumberAction || undefined) : undefined,
          white_reject_ment: operatorListType === 'white' && whiteNoNumberAction === 'reject' ? (whiteRejectMent || undefined) : undefined,
          black_has_number_action: operatorListType === 'black' ? (blackHasNumberAction || undefined) : undefined,
          black_no_number_action: operatorListType === 'black' ? (blackNoNumberAction || undefined) : undefined,
          black_reject_ment: operatorListType === 'black' && blackHasNumberAction === 'reject' ? (blackRejectMent || undefined) : undefined,
          blacklist_reject_ment: operatorListType === 'black' && blackHasNumberAction === 'reject' ? (blackRejectMent || undefined) : undefined,
        } : {}),
        number_type: numberType || undefined,
        phone_number: numberType === 'existing' ? existingNumber : undefined,
        channel_pack: channelPack || undefined,
        overflow_policy: overflowPolicy || undefined,
      };

      if (isEditMode && editingServiceId !== undefined) {
        await updateService(editingServiceId, requestData);
      } else {
        await createService(requestData);
      }

      toast.success(isEditMode ? (t('serviceUpdatedSuccess') || '서비스가 수정되었습니다.') : (t('serviceCreatedSuccess') || '서비스가 생성되었습니다.'));
      setStep((prev) => prev + 1);
    } catch (error) {
      console.error(error);
      toast.error(isEditMode ? (t('serviceUpdatedFail') || '서비스 수정에 실패했습니다.') : (t('serviceCreatedFail') || '서비스 생성에 실패했습니다.'));
    }
  };

  const handleNext = async () => {
    const newErrors: Record<string, boolean> = {};
    let isValid = true;

    if (step === 1) {
      if (!selectedType) {
        newErrors.serviceType = true;
        isValid = false;
      }
    }

    if (step === 2) {
      if (!serviceName) newErrors.serviceName = true;
      if (!voice) newErrors.voice = true;
      if (!openTime) newErrors.openTime = true;
      if (!closeTime) newErrors.closeTime = true;
      isValid = Object.keys(newErrors).length === 0;
    }

    if (isContactStep) {
      if (selectedType === 'CLAIM') {
        if (!connectionType) newErrors.connectionType = true;
      }
      if (selectedType === 'OPERATOR') {
        if (contactList.length === 0) newErrors.contacts = true;
        if (!operatorListType) newErrors.operator_list_type = true;
        if (operatorListType === 'white') {
          if (!whiteHasNumberAction) newErrors.white_has_number_action = true;
          if (!whiteNoNumberAction) newErrors.white_no_number_action = true;
          if (whiteNoNumberAction === 'reject' && !whiteRejectMent.trim()) newErrors.white_reject_ment = true;
        }
        if (operatorListType === 'black') {
          if (!blackHasNumberAction) newErrors.black_has_number_action = true;
          if (!blackNoNumberAction) newErrors.black_no_number_action = true;
          if (blackHasNumberAction === 'reject' && !blackRejectMent.trim()) newErrors.black_reject_ment = true;
        }
        if (useStartConfirmMent && !startConfirmMent) newErrors.start_confirm_ment = true;
      }
      isValid = Object.keys(newErrors).length === 0;
    }

    if (isNumberStep) {
      if (!numberType) newErrors.numberType = true;
      if (!channelPack) newErrors.channelPack = true;
      if (!overflowPolicy) newErrors.overflowPolicy = true;
      if (numberType === 'existing' && !existingNumber) newErrors.existingNumber = true;
      isValid = Object.keys(newErrors).length === 0;
    }

    if (!isValid) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else if (step === totalSteps - 1) {
      await handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleAddContact = () => {
    if (newContact.name && newContact.phone) {
      setContactList([...contactList, { ...newContact, id: Date.now() }]);
      setNewContact({ name: '', position: '', role: '', phone: '', secondary_phone: '', email: '', dept_id: undefined, dept_name: '' });
      setIsContactModalOpen(false);
    }
  };

  const handleDeleteContact = (id: number) => {
    setContactList(contactList.filter((c) => c.id !== id));
  };

  const toggleNotificationMethod = (method: string) => {
    if (notificationMethods.includes(method)) {
      setNotificationMethods(notificationMethods.filter((m) => m !== method));
    } else {
      setNotificationMethods([...notificationMethods, method]);
    }
  };

  return {
    step,
    setStep,
    selectedType,
    setSelectedType,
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
    setSelectedDays,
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
    setUseSecondaryPhone,
    useStartConfirmMent,
    setUseStartConfirmMent,
    startConfirmMent,
    setStartConfirmMent,
    useFinalConfirmMent,
    setUseFinalConfirmMent,
    finalConfirmMent,
    setFinalConfirmMent,
    useSimilarConfirmMent,
    setUseSimilarConfirmMent,
    similarConfirmMent,
    setSimilarConfirmMent,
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
    setNotificationMethods,
    numberType,
    setNumberType,
    existingNumber,
    setExistingNumber,
    channelPack,
    setChannelPack,
    overflowPolicy,
    setOverflowPolicy,
    errors,
    setErrors,
    steps,
    totalSteps,
    isExtendedFlow,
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
  };
};

/**
 * 날짜/시간 포맷팅 유틸리티
 */

import { Language } from '../types';

/**
 * 시간 문자열을 현재 언어에 맞게 포맷
 * @param time - ISO 시간 또는 "HH:MM" 형식 또는 "오후 1시 24분" 형식
 * @param language - 언어 설정
 */
export const formatTime = (time: string, language: Language): string => {
  if (!time) return '';
  
  let hours: number;
  let minutes: number;

  // ISO 8601 형식 체크 (예: "2025-01-23T14:30:00")
  if (time.includes('T') || time.includes('-')) {
    try {
      const date = new Date(time);
      if (isNaN(date.getTime())) return time;
      // 언어에 따른 시간대로 변환 (한국: Asia/Seoul, 일본: Asia/Tokyo)
      const timeZone = language === 'ja' ? 'Asia/Tokyo' : 'Asia/Seoul';
      const options: Intl.DateTimeFormatOptions = {
        timeZone,
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      };
      const timeString = date.toLocaleString('en-US', options);
      const [h, m] = timeString.split(':').map(Number);
      hours = h;
      minutes = m;
    } catch {
      return time;
    }
  } else if (time.includes('오후') || time.includes('오전')) {
    // "오후 1시 24분" 형식 파싱
    const isPM = time.includes('오후');
    const timeMatch = time.match(/(\d+)시\s*(\d+)분/);
    if (timeMatch) {
      hours = parseInt(timeMatch[1]);
      minutes = parseInt(timeMatch[2]);
      if (isPM && hours !== 12) hours += 12;
      if (!isPM && hours === 12) hours = 0;
    } else {
      return time;
    }
  } else if (time.includes(':')) {
    // "13:24" 형식 파싱
    const [h, m] = time.split(':').map(Number);
    hours = h;
    minutes = m;
  } else {
    return time;
  }

  if (language === 'ja') {
    // 일본어: 午後1時24分
    const period = hours >= 12 ? '午後' : '午前';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${period}${displayHours}時${minutes.toString().padStart(2, '0')}分`;
  } else {
    // 한국어: 오후 1시 24분
    const period = hours >= 12 ? '오후' : '오전';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${period} ${displayHours}시 ${minutes.toString().padStart(2, '0')}분`;
  }
};

/**
 * 날짜 문자열을 현재 언어에 맞게 포맷
 * @param date - ISO 날짜 또는 "YYYY년 MM월 DD일" 형식
 * @param language - 언어 설정
 */
export const formatDate = (date: string, language: Language): string => {
  if (!date) return '';
  
  // ISO 8601 형식 파싱 (예: "2025-01-23T14:30:00" 또는 "2025-01-23")
  const isoMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    
    if (language === 'ja') {
      return `${year}年${parseInt(month)}月${parseInt(day)}日`;
    } else {
      return `${year}년 ${parseInt(month)}월 ${parseInt(day)}일`;
    }
  }
  
  // "2025년 10월 16일" 형식 파싱
  const dateMatch = date.match(/(\d+)년\s*(\d+)월\s*(\d+)일/);
  if (dateMatch) {
    const [, year, month, day] = dateMatch;
    
    if (language === 'ja') {
      return `${year}年${month}月${day}日`;
    } else {
      return `${year}년 ${month}월 ${day}일`;
    }
  }
  
  return date;
};

/**
 * 날짜와 시간을 통합하여 포맷 (yyyy년 mm월 dd일 오후(오전) hh:mm)
 * @param dateTime - ISO 날짜시간 문자열
 * @param language - 언어 설정
 */
export const formatDateTime = (dateTime: string, language: Language): string => {
  if (!dateTime) return '';
  
  try {
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return dateTime;
    
    // 언어에 따른 시간대로 변환
    const timeZone = language === 'ja' ? 'Asia/Tokyo' : 'Asia/Seoul';
    const options: Intl.DateTimeFormatOptions = {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    };
    
    const formatter = new Intl.DateTimeFormat('en-US', options);
    const parts = formatter.formatToParts(date);
    
    const year = parseInt(parts.find(p => p.type === 'year')?.value || '0');
    const month = parseInt(parts.find(p => p.type === 'month')?.value || '0');
    const day = parseInt(parts.find(p => p.type === 'day')?.value || '0');
    const hours = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
    const minutes = parseInt(parts.find(p => p.type === 'minute')?.value || '0');
    
    // 시간 포맷팅
    let timeStr = '';
    if (language === 'ja') {
      const period = hours >= 12 ? '午後' : '午前';
      const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
      timeStr = `${period}${displayHours}時${minutes.toString().padStart(2, '0')}分`;
    } else {
      const period = hours >= 12 ? '오후' : '오전';
      const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
      timeStr = `${period} ${displayHours}시 ${minutes.toString().padStart(2, '0')}분`;
    }
    
    // 날짜 포맷팅
    let dateStr = '';
    if (language === 'ja') {
      dateStr = `${year}年${month}月${day}日`;
    } else {
      dateStr = `${year}년 ${month}월 ${day}일`;
    }
    
    return `${dateStr} ${timeStr}`;
  } catch (error) {
    console.error('날짜시간 포맷팅 오류:', error);
    return dateTime;
  }
};

/**
 * 숫자를 천 단위 구분 기호로 포맷
 * @param value - 포맷할 숫자
 * @returns 천 단위 구분 기호가 추가된 문자열 (예: 1000 → "1,000")
 */
export const formatNumber = (value: number): string => {
  return value.toLocaleString('en-US');
};

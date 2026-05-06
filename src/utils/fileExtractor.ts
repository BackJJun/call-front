/**
 * 파일 텍스트 추출 유틸리티
 */

import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import * as XLSX from 'xlsx';
import { PDF_WORKER_SRC } from '../constants';

// PDF.js worker 설정
pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;

/**
 * PDF 파일에서 텍스트 추출
 */
export const extractTextFromPDF = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n\n';
    }

    return fullText.trim();
  } catch (error) {
    console.error('PDF 텍스트 추출 중 오류:', error);
    throw new Error(`PDF 파일을 읽을 수 없습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
};

/**
 * DOCX 파일에서 텍스트 추출
 */
export const extractTextFromDOCX = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error('DOCX 텍스트 추출 중 오류:', error);
    throw new Error(`DOCX 파일을 읽을 수 없습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
};

/**
 * XLSX 파일에서 텍스트 추출
 * @param file - XLSX 파일
 * @param sheetLabel - 시트 레이블 (다국어 지원)
 */
export const extractTextFromXLSX = async (file: File, sheetLabel: string = '시트'): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    let fullText = '';

    workbook.SheetNames.forEach((sheetName: string) => {
      const worksheet = workbook.Sheets[sheetName];
      const sheetText = XLSX.utils.sheet_to_txt(worksheet);
      fullText += `[${sheetLabel}: ${sheetName}]\n${sheetText}\n\n`;
    });

    return fullText.trim();
  } catch (error) {
    console.error('XLSX 텍스트 추출 중 오류:', error);
    throw new Error(`XLSX 파일을 읽을 수 없습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
};

/**
 * 파일에서 텍스트 내용 추출 (파일 타입에 따라 자동 선택)
 * @param file - 추출할 파일
 * @param options - 추출 옵션
 */
export const extractFileContent = async (
  file: File,
  options: {
    sheetLabel?: string;
    unsupportedFormatMessage?: string;
    fileFormatLabel?: string;
    fileSizeLabel?: string;
    unknownLabel?: string;
  } = {}
): Promise<string> => {
  try {
    const fileName = file.name.toLowerCase();
    const fileType = file.type.toLowerCase();

    // PDF 파일
    if (fileName.endsWith('.pdf') || fileType.includes('pdf')) {
      return await extractTextFromPDF(file);
    }

    // DOCX 파일
    if (fileName.endsWith('.docx') || fileType.includes('wordprocessingml')) {
      return await extractTextFromDOCX(file);
    }

    // XLSX 파일
    if (fileName.endsWith('.xlsx') || fileType.includes('spreadsheetml')) {
      return await extractTextFromXLSX(file, options.sheetLabel || '시트');
    }

    // 텍스트 파일
    if (fileName.endsWith('.txt') || fileType.includes('text')) {
      return await file.text();
    }

    // 지원하지 않는 형식
    const unsupportedMsg = options.unsupportedFormatMessage || '지원되지 않는 파일 형식입니다.';
    const formatLabel = options.fileFormatLabel || '파일 형식';
    const sizeLabel = options.fileSizeLabel || '파일 크기';
    const unknownLabel = options.unknownLabel || '알 수 없음';
    
    return `[${file.name}]\n\n${unsupportedMsg}\n${formatLabel}: ${fileType || unknownLabel}\n${sizeLabel}: ${(file.size / 1024 / 1024).toFixed(2)} MB`;
  } catch (error) {
    console.error('파일 내용 추출 중 오류:', error);
    throw error;
  }
};


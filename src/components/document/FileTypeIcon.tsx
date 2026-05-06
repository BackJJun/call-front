import { FileType } from '../../types';
import { FiFile, FiFileText } from 'react-icons/fi';

interface FileTypeIconProps {
  fileType: FileType;
  size?: number;
}

export const FileTypeIcon = ({ fileType, size = 20 }: FileTypeIconProps) => {
  const iconStyle = { fontSize: size };
  const imageStyle = {
    width: size,
    height: size,
    objectFit: 'contain' as const,
    display: 'block',
    flexShrink: 0,
  };

  switch (fileType) {
    case 'xlsx':
      // Excel 아이콘
      return (
        <img 
          src="/excelLogo.png" 
          alt="Excel" 
          style={imageStyle}
        />
      );
    case 'docx':
      // Word 아이콘
      return (
        <img 
          src="/wordLogo.png" 
          alt="Word" 
          style={imageStyle}
        />
      );
    case 'pdf':
      return <FiFile style={{ ...iconStyle, color: '#F44336' }} />;
    case 'txt':
      return <FiFileText style={{ ...iconStyle, color: '#757575' }} />;
    default:
      return <FiFile style={iconStyle} />;
  }
};


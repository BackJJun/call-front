import { InputHTMLAttributes } from 'react';
import { FiSearch } from 'react-icons/fi';
import './SearchInput.css';

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
}

export const SearchInput = ({
  placeholder = '검색어 입력',
  className = '',
  ...props
}: SearchInputProps) => {
  return (
    <div className={`search-input ${className}`}>
      <FiSearch className="search-input__icon" />
      <input
        type="text"
        className="search-input__field"
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
};


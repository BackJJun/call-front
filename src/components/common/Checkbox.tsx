import { InputHTMLAttributes } from 'react';
import { FiCheck } from 'react-icons/fi';
import './Checkbox.css';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const Checkbox = ({ label, className = '', id, ...props }: CheckboxProps) => {
  const inputId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={`checkbox ${className}`}>
      <input
        type="checkbox"
        id={inputId}
        className="checkbox__input"
        {...props}
      />
      <label htmlFor={inputId} className="checkbox__label">
        <span className="checkbox__box">
          <FiCheck className="checkbox__icon" />
        </span>
        {label && <span className="checkbox__text">{label}</span>}
      </label>
    </div>
  );
};


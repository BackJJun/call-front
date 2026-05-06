import { FiCheck } from 'react-icons/fi';
import { ListNoNumberActionType, ListNumberActionType, OperatorListType } from '../common/serviceFormTypes';

interface OperatorOptionsSectionProps {
  errors: Record<string, boolean>;
  t: (key: string) => string;
  useSecondaryPhone: boolean;
  useStartConfirmMent: boolean;
  startConfirmMent: string;
  useFinalConfirmMent: boolean;
  useSimilarConfirmMent: boolean;
  operatorListType: OperatorListType;
  whiteHasNumberAction: ListNumberActionType;
  whiteNoNumberAction: ListNoNumberActionType;
  blackHasNumberAction: ListNoNumberActionType;
  blackNoNumberAction: ListNumberActionType;
  whiteRejectMent: string;
  blackRejectMent: string;
  setUseStartConfirmMent: (value: boolean) => void;
  setStartConfirmMent: (value: string) => void;
  setUseFinalConfirmMent: (value: boolean) => void;
  setUseSimilarConfirmMent: (value: boolean) => void;
  setOperatorListType: (value: OperatorListType) => void;
  setWhiteHasNumberAction: (value: ListNumberActionType) => void;
  setWhiteNoNumberAction: (value: ListNoNumberActionType) => void;
  setBlackHasNumberAction: (value: ListNoNumberActionType) => void;
  setBlackNoNumberAction: (value: ListNumberActionType) => void;
  setWhiteRejectMent: (value: string) => void;
  setBlackRejectMent: (value: string) => void;
}

export const OperatorOptionsSection = ({
  errors,
  t,
  useSecondaryPhone,
  useStartConfirmMent,
  startConfirmMent,
  useFinalConfirmMent,
  useSimilarConfirmMent,
  operatorListType,
  whiteHasNumberAction,
  whiteNoNumberAction,
  blackHasNumberAction,
  blackNoNumberAction,
  whiteRejectMent,
  blackRejectMent,
  setUseStartConfirmMent,
  setStartConfirmMent,
  setUseFinalConfirmMent,
  setUseSimilarConfirmMent,
  setOperatorListType,
  setWhiteHasNumberAction,
  setWhiteNoNumberAction,
  setBlackHasNumberAction,
  setBlackNoNumberAction,
  setWhiteRejectMent,
  setBlackRejectMent,
}: OperatorOptionsSectionProps) => {
  return (
    <div className="operator-contact-options">
      {errors.contacts && <div className="operator-option-error">{t('contactsRequired')}</div>}

      <div className="operator-option-row">
        <div className="operator-option-title">화이트리스트 및 블랙리스트 사용 여부</div>
        <div className={`operator-radio-inline ${errors.operator_list_type ? 'error' : ''}`}>
          <button type="button" className={`operator-radio-option ${operatorListType === 'white' ? 'selected' : ''}`} onClick={() => setOperatorListType('white')}>
            <span className={`operator-radio-dot ${operatorListType === 'white' ? 'selected' : ''}`} />
            화이트리스트 사용
          </button>
          <button type="button" className={`operator-radio-option ${operatorListType === 'black' ? 'selected' : ''}`} onClick={() => setOperatorListType('black')}>
            <span className={`operator-radio-dot ${operatorListType === 'black' ? 'selected' : ''}`} />
            블랙리스트 사용
          </button>
          <button type="button" className={`operator-radio-option ${operatorListType === 'none' ? 'selected' : ''}`} onClick={() => setOperatorListType('none')}>
            <span className={`operator-radio-dot ${operatorListType === 'none' ? 'selected' : ''}`} />
            둘다 사용안함
          </button>
        </div>
        {errors.operator_list_type && <div className="operator-option-error">{t('operatorListTypeRequired')}</div>}
      </div>

      {operatorListType === 'white' && (
        <div className="operator-option-row">
          <div className="operator-option-title">화이트리스트 사용 (번호있음)</div>
          <div className={`operator-radio-inline ${errors.white_has_number_action ? 'error' : ''}`}>
            <button type="button" className={`operator-radio-option ${whiteHasNumberAction === 'group_connect' ? 'selected' : ''}`} onClick={() => setWhiteHasNumberAction('group_connect')}>
              <span className={`operator-radio-dot ${whiteHasNumberAction === 'group_connect' ? 'selected' : ''}`} />
              대표번호 or 그룹으로 연결
            </button>
            <button type="button" className={`operator-radio-option ${whiteHasNumberAction === 'bot_connect' ? 'selected' : ''}`} onClick={() => setWhiteHasNumberAction('bot_connect')}>
              <span className={`operator-radio-dot ${whiteHasNumberAction === 'bot_connect' ? 'selected' : ''}`} />
              콜봇 교환수 연결
            </button>
          </div>
          {errors.white_has_number_action && <div className="operator-option-error">화이트리스트(번호있음) 옵션을 선택해주세요.</div>}

          <div className="operator-option-title">화이트리스트 사용 (번호없음)</div>
          <div className={`operator-radio-inline ${errors.white_no_number_action ? 'error' : ''}`}>
            <button type="button" className={`operator-radio-option ${whiteNoNumberAction === 'reject' ? 'selected' : ''}`} onClick={() => setWhiteNoNumberAction('reject')}>
              <span className={`operator-radio-dot ${whiteNoNumberAction === 'reject' ? 'selected' : ''}`} />
              연결거절
            </button>
            <button type="button" className={`operator-radio-option ${whiteNoNumberAction === 'receive' ? 'selected' : ''}`} onClick={() => setWhiteNoNumberAction('receive')}>
              <span className={`operator-radio-dot ${whiteNoNumberAction === 'receive' ? 'selected' : ''}`} />
              문의사항 접수
            </button>
          </div>
          {errors.white_no_number_action && <div className="operator-option-error">화이트리스트(번호없음) 옵션을 선택해주세요.</div>}
          {whiteNoNumberAction === 'reject' && (
            <>
              <input
                type="text"
                className={`form-input ${errors.white_reject_ment ? 'error' : ''}`}
                placeholder="화이트리스트 연결거절 멘트를 입력해주세요."
                value={whiteRejectMent}
                onChange={(e) => setWhiteRejectMent(e.target.value)}
              />
              {errors.white_reject_ment && <div className="operator-option-error">화이트리스트 연결거절 멘트를 입력해주세요.</div>}
            </>
          )}
        </div>
      )}

      {operatorListType === 'black' && (
        <div className="operator-option-row">
          <div className="operator-option-title">블랙리스트 사용 (번호있음)</div>
          <div className={`operator-radio-inline ${errors.black_has_number_action ? 'error' : ''}`}>
            <button type="button" className={`operator-radio-option ${blackHasNumberAction === 'reject' ? 'selected' : ''}`} onClick={() => setBlackHasNumberAction('reject')}>
              <span className={`operator-radio-dot ${blackHasNumberAction === 'reject' ? 'selected' : ''}`} />
              연결거절
            </button>
            <button type="button" className={`operator-radio-option ${blackHasNumberAction === 'receive' ? 'selected' : ''}`} onClick={() => setBlackHasNumberAction('receive')}>
              <span className={`operator-radio-dot ${blackHasNumberAction === 'receive' ? 'selected' : ''}`} />
              문의사항 접수
            </button>
          </div>
          {errors.black_has_number_action && <div className="operator-option-error">블랙리스트(번호있음) 옵션을 선택해주세요.</div>}
          {blackHasNumberAction === 'reject' && (
            <>
              <input
                type="text"
                className={`form-input ${errors.black_reject_ment ? 'error' : ''}`}
                placeholder="블랙리스트 연결거절 멘트를 입력해주세요."
                value={blackRejectMent}
                onChange={(e) => setBlackRejectMent(e.target.value)}
              />
              {errors.black_reject_ment && <div className="operator-option-error">블랙리스트 연결거절 멘트를 입력해주세요.</div>}
            </>
          )}

          <div className="operator-option-title">블랙리스트 사용 (번호없음)</div>
          <div className={`operator-radio-inline ${errors.black_no_number_action ? 'error' : ''}`}>
            <button type="button" className={`operator-radio-option ${blackNoNumberAction === 'group_connect' ? 'selected' : ''}`} onClick={() => setBlackNoNumberAction('group_connect')}>
              <span className={`operator-radio-dot ${blackNoNumberAction === 'group_connect' ? 'selected' : ''}`} />
              대표번호 or 그룹으로 연결
            </button>
            <button type="button" className={`operator-radio-option ${blackNoNumberAction === 'bot_connect' ? 'selected' : ''}`} onClick={() => setBlackNoNumberAction('bot_connect')}>
              <span className={`operator-radio-dot ${blackNoNumberAction === 'bot_connect' ? 'selected' : ''}`} />
              콜봇 교환수 연결
            </button>
          </div>
          {errors.black_no_number_action && <div className="operator-option-error">블랙리스트(번호없음) 옵션을 선택해주세요.</div>}
        </div>
      )}

      <div className="operator-option-row">
        <label className="checkbox-label checkbox-label-disabled">
          <div className={`custom-checkbox ${useSecondaryPhone ? 'checked' : ''}`}>
            {useSecondaryPhone && <FiCheck size={14} />}
          </div>
          {t('useSecondaryPhone')}
          <span className="operator-option-desc">{t('useSecondaryPhoneDesc')}</span>
        </label>
      </div>

      <div className="operator-option-row">
        <label className="checkbox-label" onClick={() => setUseStartConfirmMent(!useStartConfirmMent)}>
          <div className={`custom-checkbox ${useStartConfirmMent ? 'checked' : ''}`}>
            {useStartConfirmMent && <FiCheck size={14} />}
          </div>
          {t('useStartConfirmMent')}
        </label>
        {useStartConfirmMent && (
          <input
            type="text"
            className={`form-input ${errors.start_confirm_ment ? 'error' : ''}`}
            placeholder={t('startConfirmMentPlaceholder')}
            value={startConfirmMent}
            onChange={(e) => setStartConfirmMent(e.target.value)}
          />
        )}
      </div>

      <div className="operator-option-row">
        <label className="checkbox-label" onClick={() => setUseFinalConfirmMent(!useFinalConfirmMent)}>
          <div className={`custom-checkbox ${useFinalConfirmMent ? 'checked' : ''}`}>
            {useFinalConfirmMent && <FiCheck size={14} />}
          </div>
          {t('useFinalConfirmMent')}
        </label>
      </div>

      <div className="operator-option-row">
        <label className="checkbox-label" onClick={() => setUseSimilarConfirmMent(!useSimilarConfirmMent)}>
          <div className={`custom-checkbox ${useSimilarConfirmMent ? 'checked' : ''}`}>
            {useSimilarConfirmMent && <FiCheck size={14} />}
          </div>
          {t('useSimilarConfirmMent')}
        </label>
        <div className="operator-option-desc">{t('similarConfirmMentPlaceholder')}</div>
      </div>
    </div>
  );
};

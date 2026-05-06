// import { Checkbox } from '../common/Checkbox';
import { useLanguage } from '../../hooks';

export const DocumentTableHeader = () => {
  const { t } = useLanguage();
  // const { documents, checkedDocuments, toggleAllDocuments } = useDocument();

  // const allChecked = documents.length > 0 && checkedDocuments.length === documents.length;
  // const someChecked = checkedDocuments.length > 0 && checkedDocuments.length < documents.length;

  // const handleToggleAll = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   toggleAllDocuments(e.target.checked);
  // };

  return (
    <div className="document-table__header">
      {/* <div className="document-table__cell document-table__cell--checkbox">
        <Checkbox
          checked={allChecked}
          onChange={handleToggleAll}
          style={{ 
            opacity: someChecked ? 0.5 : 1 
          }}
        />
      </div> */}
      <div className="document-table__cell document-table__cell--name">
        {t('documentName')}
      </div>
      <div className="document-table__cell document-table__cell--type">
        {t('documentType')}
      </div>
      <div className="document-table__cell document-table__cell--datetime">
        {t('uploadTime')}
      </div>
    </div>
  );
};


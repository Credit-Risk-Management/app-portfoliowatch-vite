import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import { $form } from '@src/signals';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faTimes } from '@fortawesome/free-solid-svg-icons';

const Search = ({
  signal = $form,
  name = 'localSearch', // because 'search' is already reserved for nav search in $form
  placeholder = 'Search',
  hidden = false,
  onChange,
  onClear,
}) => {
  const raw = signal?.value?.[name];
  const showClear = typeof raw === 'string' ? raw.trim().length > 0 : Boolean(raw);

  const handleClear = () => {
    signal.update({ [name]: '' });
    if (onClear) {
      onClear();
    }
  };

  return (
    <div
      className="pw-field-shell pw-field-shell--search"
      hidden={hidden}
    >
      <div className="flex-grow-1">
        <UniversalInput
          name={name}
          signal={signal}
          type="text"
          placeholder={placeholder}
          controlClassName="bg-transparent border-0 text-dark shadow-none"
          onChange={(e) => {
            signal.update({ [name]: e.target.value });
            if (onChange) {
              onChange();
            }
          }}
        />
      </div>
      {showClear && (
        <button
          type="button"
          className="btn btn-link p-8 ms-4 lh-1 border-0 shadow-none text-muted"
          aria-label="Clear search"
          onClick={handleClear}
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      )}
      <FontAwesomeIcon icon={faSearch} className="ms-4 me-8 text-muted" />
    </div>
  );
};

export default Search;

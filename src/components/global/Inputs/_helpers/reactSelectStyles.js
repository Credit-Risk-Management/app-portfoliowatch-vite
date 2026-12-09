/** Shared react-select / react-select/async visual styles (light lender workspace). */
export const reactSelectStyles = {
  control: (base) => ({
    ...base,
    backgroundColor: 'transparent',
    boxShadow: 'none',
    border: 'none',
    minHeight: 40,
    paddingRight: 8,
  }),
  valueContainer: (base) => ({
    ...base,
    paddingLeft: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginLeft: '12px',
    color: '#494E57',
  }),
  placeholder: (base) => ({
    ...base,
    color: '#838994',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#3A3A3C',
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: '#E4DAFB',
    color: '#3A2D56',
    fontWeight: 600,
    borderRadius: 10,
    margin: 0,
    marginRight: 4,
    height: 22,
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: '#3A2D56',
    paddingLeft: 10,
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: '#3A2D56',
    borderRadius: 10,
    ':hover': {
      backgroundColor: '#DDD0FA',
      color: '#151517',
    },
  }),
  input: (base) => ({
    ...base,
    color: '#3A3A3C',
  }),
  clearIndicator: (base) => ({
    ...base,
    color: '#6B7280',
    ':hover': { color: '#3A3A3C' },
  }),
  dropdownIndicator: (base) => ({
    ...base,
    paddingTop: 0,
    paddingBottom: 0,
    paddingRight: 0,
    color: '#6B7280',
    ':hover': { color: '#3A3A3C' },
  }),
  indicatorSeparator: (base) => ({
    ...base,
    display: 'none',
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? '#E4DAFB'
      : state.isFocused
        ? '#F4F1FA'
        : '#FFFFFF',
    color: '#3A3A3C',
    ':active': {
      backgroundColor: '#DDD0FA',
    },
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E7EB',
    boxShadow: '0 8px 24px rgba(21, 21, 23, 0.08)',
    overflow: 'hidden',
  }),
  menuPortal: (base) => ({
    ...base,
    // Above slide-over (1055) and modals (1050)
    zIndex: 1100,
  }),
};

export default reactSelectStyles;
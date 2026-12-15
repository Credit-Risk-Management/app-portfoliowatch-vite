import { Link } from 'react-router-dom';

const CrumbSep = () => (
  <span className="borrower-detail-mobile-breadcrumb__sep" aria-hidden>
    /
  </span>
);

const BorrowerDetailMobileBreadcrumb = ({ navContext, activeLabel, onNavigate }) => {
  if (navContext.variant === 'borrowers') return null;

  const linkProps = (href, state) => ({
    to: href,
    state,
    onClick: (event) => onNavigate(event, href, state),
  });

  return (
    <nav
      className="borrower-detail-mobile-breadcrumb d-md-none mb-8"
      aria-label="Breadcrumb"
    >
      {navContext.variant === 'managerLoan' ? (
        <>
          <Link className="borrower-detail-mobile-breadcrumb__link" {...linkProps('/relationship-managers')}>
            Managers
          </Link>
          <CrumbSep />
          <Link
            className="borrower-detail-mobile-breadcrumb__link"
            {...linkProps(navContext.managerHref)}
          >
            {navContext.managerName}
          </Link>
          <CrumbSep />
          <Link
            className="borrower-detail-mobile-breadcrumb__link"
            {...linkProps(navContext.loanHref, navContext.loanBackState)}
          >
            {navContext.loanLabel}
          </Link>
          <CrumbSep />
          <span className="borrower-detail-mobile-breadcrumb__active text-truncate">
            {activeLabel}
          </span>
        </>
      ) : null}
      {navContext.variant === 'manager' ? (
        <>
          <Link className="borrower-detail-mobile-breadcrumb__link" {...linkProps('/relationship-managers')}>
            Managers
          </Link>
          <CrumbSep />
          <Link
            className="borrower-detail-mobile-breadcrumb__link"
            {...linkProps(navContext.managerHref)}
          >
            {navContext.managerName}
          </Link>
          <CrumbSep />
          <span className="borrower-detail-mobile-breadcrumb__active text-truncate">
            {activeLabel}
          </span>
        </>
      ) : null}
      {navContext.variant === 'loan' ? (
        <>
          <Link
            className="borrower-detail-mobile-breadcrumb__link"
            {...linkProps(navContext.loansListHref)}
          >
            Loans
          </Link>
          <CrumbSep />
          <Link
            className="borrower-detail-mobile-breadcrumb__link"
            {...linkProps(navContext.loanHref)}
          >
            {navContext.loanLabel}
          </Link>
          <CrumbSep />
          <span className="borrower-detail-mobile-breadcrumb__active text-truncate">
            {activeLabel}
          </span>
        </>
      ) : null}
    </nav>
  );
};

export default BorrowerDetailMobileBreadcrumb;
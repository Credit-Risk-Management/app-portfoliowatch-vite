import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { DetailSectionCardHeaderAction } from '@src/components/global/DetailSectionCard/DetailSectionCardHeader';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $managerDetail } from '@src/signals';
import { getWatchScoreColor } from '../../Dashboard/_helpers/dashboard.consts';
import { navigateToBorrowerDetail } from '@src/components/views/BorrowerDetails/_helpers/borrowerDetailNav.helpers';
import {
  buildManagerBorrowersUrl,
} from '../_helpers/managerDetail.events';
import {
  formatManagersTableCurrency,
  formatWatchScoreMiddleDotLabel,
  getManagerBorrowerRowTrailing,
} from '../_helpers/managers.helpers';
import './ManagerBorrowersSection.scss';

const BORROWERS_PREVIEW_LIMIT = 8;

const ManagerBorrowersSection = () => {
  const navigate = useNavigate();
  const managerDetail = useFycSignalValue($managerDetail);
  const manager = managerDetail?.manager;
  const borrowers = managerDetail?.borrowers || [];
  const preview = borrowers.slice(0, BORROWERS_PREVIEW_LIMIT);

  const headerAction = (
    <DetailSectionCardHeaderAction onClick={() => navigate(buildManagerBorrowersUrl())}>
      View all
    </DetailSectionCardHeaderAction>
  );

  const title = (
    <>
      Borrowers
      {borrowers.length > 0 ? (
        <span className="manager-detail-section-count">{borrowers.length}</span>
      ) : null}
    </>
  );

  const renderTrailing = (borrower) => {
    const trailing = getManagerBorrowerRowTrailing(borrower);
    if (!trailing) return null;

    if (trailing.type === 'watch') {
      return (
        <span className="manager-detail-card-list__trailing manager-detail-card-list__trailing--watch">
          <span
            className="manager-detail-card-list__dot"
            style={{ backgroundColor: getWatchScoreColor(trailing.rating) }}
          />
          {formatWatchScoreMiddleDotLabel(trailing.rating)}
        </span>
      );
    }

    return (
      <span className="manager-detail-card-list__trailing">
        <span className="manager-detail-card-list__metric">
          {formatManagersTableCurrency(trailing.value)}
        </span>
      </span>
    );
  };

  return (
    <DetailSectionCard
      title={title}
      action={headerAction}
      className="w-100 manager-detail-section-card manager-borrowers-section"
      contentClassName="manager-detail-section-card__content--stack manager-borrowers-section__content"
    >
      {borrowers.length === 0 ? (
        <p className="text-muted mb-0">No borrowers assigned to this manager.</p>
      ) : (
        <>
          <ul className="list-unstyled mb-0 manager-detail-card-list manager-borrowers-section__list">
            {preview.map((borrower) => {
              const trailing = renderTrailing(borrower);
              return (
                <li
                  key={borrower.id}
                  className="manager-detail-card-list__row manager-borrowers-section__row"
                >
                  <button
                    type="button"
                    className="manager-borrowers-section__row-btn"
                    onClick={() => navigateToBorrowerDetail(navigate, borrower.id, { manager })}
                  >
                    <span className="manager-borrowers-section__name">
                      {borrower.name || '—'}
                    </span>
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className="manager-borrowers-section__chevron d-md-none"
                      aria-hidden
                    />
                  </button>
                  {trailing ? (
                    <span className="manager-borrowers-section__trailing d-none d-md-inline-flex">
                      {trailing}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {borrowers.length > preview.length ? (
            <p className="manager-borrowers-section__footer d-none d-md-block mb-0">
              Showing
              {' '}
              {preview.length}
              {' '}
              of
              {' '}
              {borrowers.length}
            </p>
          ) : null}
        </>
      )}
    </DetailSectionCard>
  );
};

export default ManagerBorrowersSection;
import { useNavigate } from 'react-router-dom';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { DetailSectionCardHeaderAction } from '@src/components/global/DetailSectionCard/DetailSectionCardHeader';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $managerDetail } from '@src/signals';
import { getWatchScoreColor } from '../../Dashboard/_helpers/dashboard.consts';
import {
  buildManagerBorrowersUrl,
} from '../_helpers/managerDetail.events';
import {
  formatManagersTableCurrency,
  formatWatchScoreMiddleDotLabel,
  getManagerBorrowerRowTrailing,
} from '../_helpers/managers.helpers';
import './ManagerBorrowersSection.scss';

const ManagerBorrowersSection = () => {
  const navigate = useNavigate();
  const borrowers = useFycSignalValue($managerDetail)?.borrowers || [];
  const preview = borrowers.slice(0, 8);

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
      className="w-100 manager-detail-section-card"
      contentClassName="manager-detail-section-card__content--stack"
    >
      {borrowers.length === 0 ? (
        <p className="text-muted mb-0">No borrowers assigned to this manager.</p>
      ) : (
        <>
          <ul className="list-unstyled mb-0 manager-detail-card-list">
            {preview.map((borrower) => {
              const trailing = renderTrailing(borrower);
              return (
                <li key={borrower.id} className="manager-detail-card-list__row">
                  <button
                    type="button"
                    className="p-0 border-0 bg-transparent manager-borrowers-section__name text-start"
                    onClick={() => navigate(`/borrowers/${borrower.id}`)}
                  >
                    {borrower.name || '—'}
                  </button>
                  {trailing}
                </li>
              );
            })}
          </ul>
          {borrowers.length > preview.length ? (
            <p className="manager-borrowers-section__footer mb-0">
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
import { useNavigate } from 'react-router-dom';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $managerDetail } from '@src/signals';
import { navigateToLoanDetail } from '@src/components/views/Loans/_helpers/loanDetailNav.helpers';
import { getWatchScoreColor } from '../../Dashboard/_helpers/dashboard.consts';
import { formatWatchScoreMiddleDotLabel } from '../_helpers/managers.helpers';

const formatLoanLinkLabel = (loan) => {
  const num = loan.loanNumber || loan.loanId || loan.id;
  return num ? `L-${num}` : 'Loan';
};

const ManagerRecentLoanActivity = () => {
  const navigate = useNavigate();
  const managerDetail = useFycSignalValue($managerDetail);
  const manager = managerDetail?.manager;
  const recentLoans = managerDetail?.recentLoans || [];

  return (
    <DetailSectionCard
      title="Recent loan activity"
      className="w-100 manager-detail-section-card"
      contentClassName="manager-detail-section-card__content--stack"
    >
      {recentLoans.length === 0 ? (
        <p className="text-muted mb-0">No recent loan activity.</p>
      ) : (
        <ul className="list-unstyled mb-0 manager-detail-card-list">
          {recentLoans.map((loan) => {
            const watchScore = loan.watchScore != null ? Number(loan.watchScore) : null;
            const rating = watchScore != null && watchScore >= 1 && watchScore <= 5
              ? Math.round(watchScore)
              : null;
            const watchLabel = rating
              ? formatWatchScoreMiddleDotLabel(rating)
              : null;

            return (
              <li key={loan.id} className="manager-detail-card-list__row">
                <button
                  type="button"
                  className="portfolio-table-view-link manager-recent-loans__id btn btn-link p-0 border-0 align-baseline"
                  onClick={() => navigateToLoanDetail(navigate, loan.id, { manager })}
                >
                  {formatLoanLinkLabel(loan)}
                </button>
                {rating ? (
                  <span className="manager-detail-card-list__trailing manager-detail-card-list__trailing--watch">
                    <span
                      className="manager-detail-card-list__dot"
                      style={{ backgroundColor: getWatchScoreColor(rating) }}
                    />
                    {watchLabel}
                  </span>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DetailSectionCard>
  );
};

export default ManagerRecentLoanActivity;
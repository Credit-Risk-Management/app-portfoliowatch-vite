import { useNavigate } from 'react-router-dom';
import StatusBadge from '@src/components/global/StatusBadge';
import { buildAttentionItems } from '../_helpers/borrowerAttention.helpers';

const DISPLAY_LIMIT = 3;

const BorrowerAttentionQueue = ({ borrowers = [] }) => {
  const navigate = useNavigate();
  const items = buildAttentionItems(borrowers);

  if (!items.length) {
    return null;
  }

  const visible = items.slice(0, DISPLAY_LIMIT);
  const overflow = items.length - visible.length;

  return (
    <div className="attention-queue-compact mt-12 pt-12 border-top border-light-subtle">
      <div className="d-flex flex-wrap align-items-center gap-8 mb-8">
        <span className="small fw-semibold text-dark">Needs attention</span>
        <span className="text-muted small">
          {items.length}
          {' '}
          borrower
          {items.length === 1 ? '' : 's'}
        </span>
      </div>
      <div className="d-flex flex-wrap align-items-center gap-8">
        {visible.map(({ borrower, tone, label }) => (
          <button
            key={borrower.id}
            type="button"
            className={`attention-chip attention-chip--${tone}`}
            onClick={() => navigate(`/borrowers/${borrower.id}`)}
          >
            <span className="fw-semibold">{borrower.name}</span>
            <span className="attention-chip__dot" aria-hidden>·</span>
            <span className="text-muted">{label}</span>
            <StatusBadge status={borrower.clientRiskRating} type="risk" />
          </button>
        ))}
        {overflow > 0 && (
          <span className="text-muted small">
            +
            {overflow}
            {' '}
            more in the list above
          </span>
        )}
      </div>
    </div>
  );
};

export default BorrowerAttentionQueue;
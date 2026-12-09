import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $managerDetail, $managerDetailView } from '@src/signals';
import { WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import { formatMoneyShorthand } from '@src/utils/currency';
import {
  formatManagerWatchScoreCardFooter,
  formatWatchScoreMiddleDotLabel,
} from '../_helpers/managers.helpers';
import { getWatchScoreColor } from '../../Dashboard/_helpers/dashboard.consts';
import * as events from '../_helpers/managerDetail.events';

const RATINGS = [1, 2, 3, 4, 5];

const ManagerWatchScoreCard = () => {
  const navigate = useNavigate();
  const { metrics } = useFycSignalValue($managerDetail);
  const { watchScoreMetric: metric = 'count' } = useFycSignalValue($managerDetailView);
  const isCount = metric === 'count';
  const countData = metrics?.watchScoreCountData || [];
  const amountData = metrics?.watchScoreAmountData || [];
  const data = isCount ? countData : amountData;
  const total = data.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0);

  const footerText = formatManagerWatchScoreCardFooter({
    isCount,
    distribution: data,
    formatPrincipal: (value) => formatMoneyShorthand(value),
  });

  const toggle = (
    <div className="manager-watch-score-toggle" role="group" aria-label="WATCH score metric">
      <Button
        type="button"
        size="sm"
        variant="link"
        className={`manager-watch-score-toggle__btn ${isCount ? 'manager-watch-score-toggle__btn--active' : ''}`}
        onClick={() => $managerDetailView.update({ watchScoreMetric: 'count' })}
      >
        Count
      </Button>
      <Button
        type="button"
        size="sm"
        variant="link"
        className={`manager-watch-score-toggle__btn ${!isCount ? 'manager-watch-score-toggle__btn--active' : ''}`}
        onClick={() => $managerDetailView.update({ watchScoreMetric: 'principal' })}
      >
        Principal
      </Button>
    </div>
  );

  return (
    <DetailSectionCard
      title="Loans by WATCH score"
      action={toggle}
      className="w-100 manager-detail-section-card"
      contentClassName="manager-detail-section-card__content--stack manager-watch-score-card__body"
    >
      <div className="manager-watch-score-card__main">
        <div className="manager-watch-bar" aria-hidden={total === 0}>
          {RATINGS.map((rating) => {
            const entry = data.find((d) => Number(d.rating) === rating);
            const value = Number(entry?.value) || 0;
            const widthPct = total > 0 ? (value / total) * 100 : 0;
            if (widthPct <= 0) return null;
            return (
              <button
                key={rating}
                type="button"
                className="manager-watch-bar__seg"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: getWatchScoreColor(rating),
                }}
                onClick={() => navigate(events.buildManagerLoansUrl(rating))}
                aria-label={WATCH_SCORE_OPTIONS[rating]?.label}
              />
            );
          })}
        </div>

        <ul className="list-unstyled mb-0 manager-detail-card-list manager-watch-score-card__legend">
          {RATINGS.map((rating) => {
            const entry = data.find((d) => Number(d.rating) === rating);
            const value = Number(entry?.value) || 0;
            const percent = total > 0 ? Math.round((value / total) * 100) : 0;
            const label = formatWatchScoreMiddleDotLabel(rating);

            return (
              <li
                key={rating}
                className="manager-detail-card-list__row manager-detail-card-list__row--interactive"
                role="button"
                tabIndex={0}
                onClick={() => navigate(events.buildManagerLoansUrl(rating))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    navigate(events.buildManagerLoansUrl(rating));
                  }
                }}
              >
                <span className="manager-detail-card-list__leading">
                  <span
                    className="manager-detail-card-list__dot"
                    style={{ backgroundColor: getWatchScoreColor(rating) }}
                    aria-hidden
                  />
                  {label}
                </span>
                <span className="manager-detail-card-list__trailing">
                  <span className="manager-detail-card-list__metric">
                    {isCount ? value : formatMoneyShorthand(value)}
                  </span>
                  <span className="manager-detail-card-list__metric-muted">
                    {percent}
                    %
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="manager-watch-score-card__footer mb-0">
        {footerText}
      </p>
    </DetailSectionCard>
  );
};

export default ManagerWatchScoreCard;
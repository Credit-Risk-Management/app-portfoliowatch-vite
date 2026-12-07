import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import * as events from '../_helpers/reports.events';
import {
  formatReportFiltersLine,
  formatReportSavedMeta,
} from '../_helpers/reportsFilterUi.helpers';
import { applyFilters } from '../_helpers/reports.helpers';

const SavedReportsList = ({ reportsList, loans, managers, selectedReportId }) => {
  if (!reportsList.length) {
    return null;
  }

  return (
    <ul className="reports-saved-list list-unstyled mb-0">
      {reportsList.map((report) => {
        const isSelected = selectedReportId === report.id;
        const count = applyFilters(loans, report.parameters || {}).length;
        return (
          <li key={report.id}>
            <button
              type="button"
              className={`reports-saved-list__item w-100 text-start border-0 bg-transparent${isSelected ? ' reports-saved-list__item--selected' : ''}`}
              onClick={() => events.handleSelectReport(report.id)}
            >
              <div className="d-flex align-items-start justify-content-between gap-8">
                <div className="min-w-0 flex-grow-1">
                  <div className="reports-saved-list__name">{report.reportName}</div>
                  <div className="reports-saved-list__filters">
                    {formatReportFiltersLine(report.parameters, managers)}
                  </div>
                  <div className="reports-saved-list__meta">
                    {formatReportSavedMeta(count, report.createdAt)}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="link"
                  className="reports-saved-list__delete p-0 flex-shrink-0"
                  aria-label={`Delete ${report.reportName}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    events.handleDeleteReport(report.id);
                  }}
                >
                  <FontAwesomeIcon icon={faTrash} />
                </Button>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export default SavedReportsList;
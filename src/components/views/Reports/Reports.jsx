import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { Container } from 'react-bootstrap';
import { PortfolioPageHeader } from '@src/components/global/PortfolioTableShell';
import { $reports, $reportsView, $loans, $relationshipManagers } from '@src/signals';
import SavedReportsList from './_components/SavedReportsList';
import ReportDetailPanel from './_components/ReportDetailPanel';
import ReportsPageEmptyState from './_components/ReportsPageEmptyState';
import * as resolvers from './_helpers/reports.resolvers';
import * as helpers from './_helpers/reports.helpers';

const Reports = () => {
  useEffectAsync(async () => {
    await resolvers.loadReportsData();
  }, []);

  const reportsList = $reports.value.list || [];
  const loans = $loans.value?.list || [];
  const managers = $relationshipManagers.value?.list || [];
  const hasReports = reportsList.length > 0;

  const selectedReport = $reportsView.value.selectedReportId
    ? reportsList.find((r) => r.id === $reportsView.value.selectedReportId)
    : null;

  const filteredLoans = selectedReport
    ? helpers.applyFilters(loans, selectedReport.parameters || {})
    : [];

  return (
    <Container fluid className="portfolio-page px-16 px-md-24 pb-16 pb-md-24">
      <PortfolioPageHeader title="Reports" />

      {!hasReports ? (
        <ReportsPageEmptyState />
      ) : (
        <div className="reports-workspace reports-workspace--split d-flex flex-column flex-lg-row gap-12">
          <aside className="reports-saved-card portfolio-surface-card bg-white flex-shrink-0">
            <div className="reports-saved-card__header">
              <span className="reports-saved-card__title">Saved reports</span>
              <span className="reports-saved-card__count">{reportsList.length}</span>
            </div>
            <div className="reports-saved-card__body">
              <SavedReportsList
                reportsList={reportsList}
                loans={loans}
                managers={managers}
                selectedReportId={$reportsView.value.selectedReportId}
              />
            </div>
          </aside>

          <section className="reports-detail-card portfolio-surface-card bg-white flex-grow-1 min-w-0">
            <ReportDetailPanel
              report={selectedReport}
              filteredLoans={filteredLoans}
              managers={managers}
            />
          </section>
        </div>
      )}
    </Container>
  );
};

export default Reports;
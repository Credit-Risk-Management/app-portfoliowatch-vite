import { useNavigate } from 'react-router-dom';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { formatCurrency } from '@src/utils/formatCurrency';
import { GuarantorNetWorthWithMemoFlag } from '@src/components/views/GuarantorDetails/_utils/GuarantorNetWorthWithMemoFlag';
import { $loanDetailGuarantors } from '../../_helpers/loans.consts';
import '../LoanDetailOverview.scss';
import LoanGuarantorsMobile from './LoanGuarantorsMobile';

const LoanGuarantorsTab = () => {
  const navigate = useNavigate();
  const guarantors = useFycSignalValue($loanDetailGuarantors) || [];

  const rows = guarantors.map((guarantor) => {
    const financials = guarantor.financials?.sort(
      (a, b) => new Date(b.asOfDate) - new Date(a.asOfDate),
    )[0] || {};

    return {
      ...guarantor,
      guarantor: (
        <div className="loan-guarantors-table-name-cell">
          <div className="loan-guarantors-table-name-cell__title">
            {guarantor.name || '—'}
          </div>
          <div className="loan-guarantors-table-name-cell__email">
            {guarantor.email || '—'}
          </div>
        </div>
      ),
      phone: (
        <span className="loan-guarantors-table__phone">
          {guarantor.phone || '—'}
        </span>
      ),
      totalAssets: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatCurrency(financials.totalAssets || 0)}
        </span>
      ),
      totalLiabilities: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatCurrency(financials.totalLiabilities || 0)}
        </span>
      ),
      netWorth: (
        <div className="loan-guarantors-table__net-worth text-end">
          <GuarantorNetWorthWithMemoFlag
            netWorth={financials.netWorth}
            notes={financials.notes}
            compact
          />
        </div>
      ),
      liquidity: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatCurrency(financials.liquidity || 0)}
        </span>
      ),
      annualDebtService: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatCurrency(financials.annualDebtService || 0)}
        </span>
      ),
    };
  });

  const headers = [
    { key: 'guarantor', value: 'Guarantor', sortKey: 'name' },
    { key: 'phone', value: 'Phone', sortKey: 'phone' },
    { key: 'totalAssets', value: 'Total assets', align: 'end', sortKey: 'totalAssets' },
    { key: 'totalLiabilities', value: 'Total liabilities', align: 'end', sortKey: 'totalLiabilities' },
    { key: 'netWorth', value: 'Net worth', align: 'end', sortKey: 'netWorth' },
    { key: 'liquidity', value: 'Liquidity', align: 'end', sortKey: 'liquidity' },
    { key: 'annualDebtService', value: 'Annual debt service', align: 'end', sortKey: 'annualDebtService' },
  ];

  const entityLabel = rows.length === 1 ? 'guarantor' : 'guarantors';

  return (
    <>
      <LoanGuarantorsMobile />

      <div className="d-none d-md-block">
        <DetailSectionCard
          title="Guarantors"
          className="loan-guarantors-card"
          contentClassName="p-0"
        >
          <PortfolioTableShell flush className="loans-list-shell loan-guarantors-table-shell">
            <SignalTable
              embedded
              hasPagination={rows.length > 0}
              totalCount={rows.length}
              currentPage={1}
              currentPageItemsCount={rows.length}
              itemsPerPageAmount={25}
              paginationLayout="portfolio"
              paginationEntityLabel={entityLabel}
              paginationTone="light"
              headers={headers}
              rows={rows}
              onRowClick={(guarantor) => navigate(`/guarantors/${guarantor.id}`)}
              rowCursor={rows.length ? 'pointer' : 'default'}
            />
          </PortfolioTableShell>
        </DetailSectionCard>
      </div>
    </>
  );
};

export default LoanGuarantorsTab;
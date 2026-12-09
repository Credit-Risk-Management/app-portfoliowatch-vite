import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import LoanComments from '../LoanComments';
import '../LoanDetailOverview.scss';

const LoanCommentsTab = ({ loanId }) => (
  <DetailSectionCard
    title="Comments"
    className="loan-comments-card"
    contentClassName="loan-comments-card__content p-0"
  >
    <LoanComments loanId={loanId} />
  </DetailSectionCard>
);

export default LoanCommentsTab;
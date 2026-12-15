import { Form, Button, ListGroup } from 'react-bootstrap';
import { $comments } from '@src/signals';
import MentionInput from '@src/components/global/MentionInput';
import CommentItem from '@src/components/global/CommentItem';
import { $loanDetailNewComment, $loanDetailNewCommentLoading } from '../_helpers/loans.consts';
import { handleAddComment } from '../_helpers/loans.events';

const LoanComments = ({ loanId }) => {
  const localComments = $comments.value?.list || [];

  return (
    <>
      <Form
        className="loan-comments-compose loan-comments-compose--stacked"
        onSubmit={(e) => { e.preventDefault(); handleAddComment(loanId); }}
      >
        <div className="loan-comments-compose__label">Add a comment</div>
        <MentionInput
          value={$loanDetailNewComment.value}
          onChange={(value) => { $loanDetailNewComment.value = value; }}
          placeholder="Add a comment... (type @ to mention someone)"
          rows={4}
          isLoading={$loanDetailNewCommentLoading.value}
        />
        <div className="loan-comments-compose__actions">
          <Button
            type="submit"
            variant="primary"
            className="pw-btn pw-btn--primary"
            disabled={!$loanDetailNewComment.value.trim() || $loanDetailNewCommentLoading.value}
          >
            {$loanDetailNewCommentLoading.value ? 'Adding…' : 'Add comment'}
          </Button>
        </div>
      </Form>

      {!localComments.length ? (
        <div className="loan-comments-empty">
          <div className="loan-comments-empty__title">No comments yet</div>
          <p className="loan-comments-empty__hint mb-0">
            Notes and @mentions about this loan will show up here.
          </p>
        </div>
      ) : (
        <ListGroup variant="flush" className="loan-comments-list">
          {localComments.map((c) => (
            <CommentItem
              key={c.id}
              userName={c.userName}
              createdAt={c.createdAt}
              text={c.text}
              dateFormat="date"
            />
          ))}
        </ListGroup>
      )}
    </>
  );
};

export default LoanComments;
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { Table, Button } from 'react-bootstrap';
import { faPlus, faTimes, faTrash, faPaperPlane, faUserSlash, faUserCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { $users, $settingsView, $user } from '@src/signals';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import ContextMenu from '@src/components/global/ContextMenu';
import UniversalModal from '@src/components/global/UniversalModal';
import {
  fetchUsers,
  handleResendInvitation,
  handleRevokeInvitation,
  handleSuspendUser,
  handleUnsuspendUser,
  handleDeleteUser,
} from '@src/components/views/Users/_helpers/users.events';
import * as consts from '@src/components/views/Users/_helpers/users.consts';
import * as helpers from '@src/components/views/Users/_helpers/users.helpers';

const RolePill = ({ role }) => (
  <span
    className={`account-user-pill ${role === 'ADMIN' ? 'account-user-pill--admin' : 'account-user-pill--user'}`}
  >
    {helpers.getRoleLabel(role)}
  </span>
);

const MemberStatusPill = ({ isSuspended }) => (
  <span
    className={`account-user-pill ${isSuspended ? 'account-user-pill--suspended' : 'account-user-pill--active'}`}
  >
    {isSuspended ? 'Suspended' : 'Active'}
  </span>
);

const InvitationStatusPill = ({ label }) => {
  const modifier = label === 'Pending'
    ? 'account-user-pill--pending'
    : label === 'Expired'
      ? 'account-user-pill--expired'
      : 'account-user-pill--accepted';
  return (
    <span className={`account-user-pill ${modifier}`}>
      {label}
    </span>
  );
};

const UsersInvitationsTab = () => {
  useEffectAsync(async () => {
    await fetchUsers();
  }, []);

  const members = $users.value.list || [];
  const invitations = $users.value.invitations || [];
  const currentUserId = $user.value?.id;
  const confirmModal = $settingsView.value.confirmModal || {
    show: false,
    type: null,
    userId: null,
    userName: '',
  };

  const handleSuspendClick = (userId, userName) => {
    $settingsView.update({
      confirmModal: {
        show: true,
        type: 'suspend',
        userId,
        userName,
      },
    });
  };

  const handleUnsuspendClick = (userId, userName) => {
    $settingsView.update({
      confirmModal: {
        show: true,
        type: 'unsuspend',
        userId,
        userName,
      },
    });
  };

  const handleDeleteClick = (userId, userName) => {
    $settingsView.update({
      confirmModal: {
        show: true,
        type: 'delete',
        userId,
        userName,
      },
    });
  };

  const handleConfirmAction = async () => {
    const { type, userId } = confirmModal;

    if (type === 'suspend') {
      await handleSuspendUser(userId);
    } else if (type === 'unsuspend') {
      await handleUnsuspendUser(userId);
    } else if (type === 'delete') {
      await handleDeleteUser(userId);
    }

    $settingsView.update({
      confirmModal: {
        show: false,
        type: null,
        userId: null,
        userName: '',
      },
    });
  };

  const handleCloseModal = () => {
    $settingsView.update({
      confirmModal: {
        show: false,
        type: null,
        userId: null,
        userName: '',
      },
    });
  };

  const getModalContent = () => {
    const { type, userName } = confirmModal;

    switch (type) {
      case 'suspend':
        return {
          title: 'Suspend user',
          message: `Are you sure you want to suspend ${userName}? They will no longer be able to access the application.`,
          rightBtnClass: 'pw-btn pw-btn--primary',
          btnText: 'Suspend',
        };
      case 'unsuspend':
        return {
          title: 'Unsuspend user',
          message: `Are you sure you want to unsuspend ${userName}? They will regain access to the application.`,
          rightBtnClass: 'pw-btn pw-btn--primary',
          btnText: 'Unsuspend',
        };
      case 'delete':
        return {
          title: 'Delete user',
          message: `Are you sure you want to delete ${userName}? This action cannot be undone and will permanently remove all their data.`,
          rightBtnClass: 'pw-btn pw-btn--danger',
          btnText: 'Delete',
        };
      default:
        return { title: '', message: '', rightBtnClass: 'pw-btn pw-btn--primary', btnText: '' };
    }
  };

  const modalContent = getModalContent();

  const inviteAction = (
    <Button
      type="button"
      variant="primary"
      className="pw-btn pw-btn--primary"
      size="sm"
      onClick={() => $settingsView.update({ showInviteModal: true })}
    >
      <FontAwesomeIcon icon={faPlus} className="me-8" />
      Invite user
    </Button>
  );

  return (
    <>
      <DetailSectionCard
        title="Organization users"
        action={inviteAction}
        className="mb-16"
        contentClassName="account-users-table-content p-0"
      >
        <div className="table-responsive">
          <Table hover className="primary-table signal-table align-middle mb-0">
            <thead>
              <tr>
                {consts.TABLE_HEADERS.map((header) => (
                  <th key={header.key}>{header.label}</th>
                ))}
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan={consts.TABLE_HEADERS.length + 2} className="text-center text-muted py-24">
                    No members found
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id}>
                    <td className="fw-medium text-dark">{member.user?.name || '—'}</td>
                    <td>{member.user?.email || '—'}</td>
                    <td>
                      <RolePill role={member.role} />
                    </td>
                    <td>{helpers.formatDate(member.createdAt)}</td>
                    <td>
                      <MemberStatusPill isSuspended={member.isSuspended} />
                    </td>
                    <td className="text-end">
                      {member.userId !== currentUserId && (
                        <ContextMenu
                          tone="light"
                          items={[
                            member.isSuspended
                              ? { label: 'Unsuspend', icon: faUserCheck, action: 'unsuspend' }
                              : { label: 'Suspend', icon: faUserSlash, action: 'suspend' },
                            { label: 'Delete user', icon: faTrash, action: 'delete' },
                          ]}
                          onItemClick={(item) => {
                            if (item.action === 'suspend') {
                              handleSuspendClick(member.userId, member.user?.name);
                            } else if (item.action === 'unsuspend') {
                              handleUnsuspendClick(member.userId, member.user?.name);
                            } else if (item.action === 'delete') {
                              handleDeleteClick(member.userId, member.user?.name);
                            }
                          }}
                        />
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      </DetailSectionCard>

      <DetailSectionCard
        title="Pending invitations"
        contentClassName="account-users-table-content p-0"
      >
        <div className="table-responsive">
          <Table hover className="primary-table signal-table align-middle mb-0">
            <thead>
              <tr>
                {consts.INVITATION_TABLE_HEADERS.filter((h) => h.key !== 'actions').map((header) => (
                  <th key={header.key}>{header.label}</th>
                ))}
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invitations.filter((inv) => !inv.acceptedAt).length === 0 ? (
                <tr>
                  <td colSpan={consts.INVITATION_TABLE_HEADERS.length} className="text-center text-muted py-24">
                    No pending invitations
                  </td>
                </tr>
              ) : (
                invitations
                  .filter((inv) => !inv.acceptedAt)
                  .map((invitation) => {
                    const status = helpers.getInvitationStatus(invitation);
                    return (
                      <tr key={invitation.id}>
                        <td>{invitation.email}</td>
                        <td>
                          <RolePill role={invitation.role} />
                        </td>
                        <td>{helpers.formatDate(invitation.createdAt)}</td>
                        <td>
                          <InvitationStatusPill label={status.label} />
                        </td>
                        <td className="text-end">
                          {status.label === 'Pending' ? (
                            <div className="d-inline-flex flex-wrap justify-content-end gap-8">
                              <Button
                                type="button"
                                variant="outline-secondary"
                                className="pw-btn pw-btn--secondary"
                                size="sm"
                                onClick={() => handleResendInvitation(invitation.id)}
                                title="Resend invitation email"
                              >
                                <FontAwesomeIcon icon={faPaperPlane} className="me-8" />
                                Resend
                              </Button>
                              <Button
                                type="button"
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleRevokeInvitation(invitation.id)}
                                title="Revoke invitation"
                              >
                                <FontAwesomeIcon icon={faTimes} className="me-8" />
                                Revoke
                              </Button>
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </Table>
        </div>
      </DetailSectionCard>

      <UniversalModal
        show={confirmModal.show}
        onHide={handleCloseModal}
        headerText={modalContent.title}
        size="md"
        leftBtnText="Cancel"
        leftBtnClass="pw-btn pw-btn--secondary"
        leftBtnOnClick={handleCloseModal}
        rightBtnText={modalContent.btnText}
        rightBtnClass={modalContent.rightBtnClass}
        rightBtnOnClick={handleConfirmAction}
      >
        <p className="mb-0">{modalContent.message}</p>
      </UniversalModal>
    </>
  );
};

export default UsersInvitationsTab;
import { Link } from 'react-router-dom';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $managerDetail } from '@src/signals';
import { formatDateNumeric } from '@src/utils/formatDate';
import { formatManagerPositionLabel } from '../_helpers/managers.helpers';
import { useMemo } from 'react';

const Field = ({ label, children, className = '' }) => (
  <div className={`manager-detail-field ${className}`.trim()}>
    <div className="portfolio-field-label">{label}</div>
    <div className="portfolio-field-value">{children}</div>
  </div>
);

const ManagerDetailsPanel = () => {
  const { manager, allManagers } = useFycSignalValue($managerDetail);

  const directReports = useMemo(() => {
    if (!manager) return [];
    return allManagers.filter(
      (m) => (m.managerId || m.manager_id) === manager.id,
    );
  }, [manager, allManagers]);

  if (!manager) return null;

  const isActive = manager.isActive !== undefined ? manager.isActive : manager.is_active;

  return (
    <DetailSectionCard
      title="Manager details"
      className="w-100 manager-detail-section-card"
    >
      <div className="manager-detail-fields">
        <Field label="Position">
          {formatManagerPositionLabel(manager.positionTitle || manager.position_title) || '—'}
        </Field>
        <Field label="Office">
          {manager.officeLocation || manager.office_location || '—'}
        </Field>
        <Field label="Email" className="manager-detail-field--full">
          {manager.email ? (
            <a href={`mailto:${manager.email}`} className="portfolio-table-view-link">
              {manager.email}
            </a>
          ) : (
            '—'
          )}
        </Field>
        <Field label="Phone">
          {manager.phone || '—'}
        </Field>
        <Field label="Status">
          <span
            className={`borrower-status-pill ${
              isActive !== false
                ? 'borrower-status-pill--success'
                : 'borrower-status-pill--muted'
            }`}
          >
            {isActive !== false ? 'Active' : 'Inactive'}
          </span>
        </Field>
        <Field label="Member since">
          {formatDateNumeric(manager.createdAt || manager.created_at) || '—'}
        </Field>
        <Field label="Direct reports">
          {directReports.length === 0 ? (
            'None'
          ) : (
            <ul className="list-unstyled mb-0 manager-detail-direct-reports">
              {directReports.map((report) => (
                <li key={report.id}>
                  <Link
                    to={`/relationship-managers/${report.id}`}
                    className="portfolio-table-view-link"
                  >
                    {report.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Field>
      </div>
    </DetailSectionCard>
  );
};

export default ManagerDetailsPanel;
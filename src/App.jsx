
import React, { useState, useEffect } from 'react';

// --- RBAC Configuration ---
const ROLES = {
  ADMIN: 'Admin',
  VEHICLE_OWNER: 'Owner',
  DEALER: 'Dealer',
};

// --- Helper Functions ---
const getStatusColorClass = (status) => {
  switch (status) {
    case 'APPROVED': return 'status-approved';
    case 'IN_PROGRESS': return 'status-in-progress';
    case 'PENDING': return 'status-pending';
    case 'REJECTED': return 'status-rejected';
    case 'EXCEPTION': return 'status-exception';
    default: return '';
  }
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const generateUniqueId = () => `VC${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

// --- Mock Data ---
const SAMPLE_CONTRACTS = [
  {
    id: 'VC001',
    title: 'Toyota Camry Lease',
    owner: 'Alice Smith',
    dealer: 'Mega Motors Inc.',
    status: 'APPROVED',
    startDate: '2023-01-15',
    endDate: '2025-01-14',
    amount: 25000,
    vehicleVIN: '1HFYR4E0XF751790',
    vehicleMake: 'Toyota',
    vehicleModel: 'Camry',
    milestones: [
      { id: 1, name: 'Contract Drafted', status: 'COMPLETED', date: '2022-12-20', slaDue: '2023-01-01', slaBreached: false },
      { id: 2, name: 'Owner Review', status: 'COMPLETED', date: '2023-01-05', slaDue: '2023-01-10', slaBreached: false },
      { id: 3, name: 'Dealer Review', status: 'COMPLETED', date: '2023-01-10', slaDue: '2023-01-12', slaBreached: false },
      { id: 4, name: 'Final Approval', status: 'COMPLETED', date: '2023-01-15', slaDue: '2023-01-15', slaBreached: false },
      { id: 5, name: 'Vehicle Handover', status: 'IN_PROGRESS', date: null, slaDue: '2023-01-20', slaBreached: false },
    ],
    auditLog: [
      { timestamp: '2023-01-15T10:30:00Z', user: 'Admin User', action: 'Status Updated', details: 'Contract approved.' },
      { timestamp: '2023-01-10T14:00:00Z', user: 'Dealer Representative', action: 'Contract Edited', details: 'Updated payment terms.' },
      { timestamp: '2023-01-05T09:15:00Z', user: 'Alice Smith', action: 'Document Uploaded', details: 'Proof of insurance.' },
    ],
    documents: [
      { name: 'Lease Agreement_VC001.pdf', type: 'PDF', url: '#', uploadedBy: 'Admin User', date: '2023-01-15' },
      { name: 'Insurance_AliceSmith.pdf', type: 'PDF', url: '#', uploadedBy: 'Alice Smith', date: '2023-01-05' },
    ],
    notes: "Initial payment received. Customer pickup scheduled for Jan 20.",
  },
  {
    id: 'VC002',
    title: 'Ford F-150 Purchase',
    owner: 'Bob Johnson',
    dealer: 'Truck World',
    status: 'IN_PROGRESS',
    startDate: '2023-02-01',
    endDate: '2028-02-01',
    amount: 55000,
    vehicleVIN: '1FTFW1ET7LFE45678',
    vehicleMake: 'Ford',
    vehicleModel: 'F-150',
    milestones: [
      { id: 1, name: 'Contract Drafted', status: 'COMPLETED', date: '2023-01-20', slaDue: '2023-01-25', slaBreached: false },
      { id: 2, name: 'Owner Review', status: 'COMPLETED', date: '2023-01-28', slaDue: '2023-01-30', slaBreached: true, slaBreachReason: 'Late owner signature' },
      { id: 3, name: 'Dealer Review', status: 'IN_PROGRESS', date: null, slaDue: '2023-02-02', slaBreached: false },
      { id: 4, name: 'Final Approval', status: 'PENDING', date: null, slaDue: '2023-02-05', slaBreached: false },
    ],
    auditLog: [
      { timestamp: '2023-02-01T11:00:00Z', user: 'Dealer Representative', action: 'Contract Edited', details: 'Added financing details.' },
      { timestamp: '2023-01-28T16:00:00Z', user: 'Bob Johnson', action: 'Document Uploaded', details: 'Financing pre-approval.' },
    ],
    documents: [
      { name: 'Purchase Agreement_VC002.pdf', type: 'PDF', url: '#', uploadedBy: 'Dealer Representative', date: '2023-02-01' },
    ],
    notes: "Awaiting final dealer sign-off for discount.",
  },
  {
    id: 'VC003',
    title: 'Honda Civic Service Plan',
    owner: 'Charlie Brown',
    dealer: 'Reliable Rides',
    status: 'PENDING',
    startDate: '2023-03-01',
    endDate: '2026-03-01',
    amount: 1200,
    vehicleVIN: '3HGFC1G0XF751790',
    vehicleMake: 'Honda',
    vehicleModel: 'Civic',
    milestones: [
      { id: 1, name: 'Contract Drafted', status: 'COMPLETED', date: '2023-02-10', slaDue: '2023-02-15', slaBreached: false },
      { id: 2, name: 'Owner Review', status: 'IN_PROGRESS', date: null, slaDue: '2023-02-20', slaBreached: false },
    ],
    auditLog: [
      { timestamp: '2023-02-10T15:30:00Z', user: 'Admin User', action: 'Contract Created', details: 'New service plan contract.' },
    ],
    documents: [],
    notes: "Owner requested additional details on tire rotation frequency.",
  },
  {
    id: 'VC004',
    title: 'BMW X5 Lease',
    owner: 'Diana Prince',
    dealer: 'Luxury Autos',
    status: 'REJECTED',
    startDate: '2023-04-01',
    endDate: '2026-04-01',
    amount: 60000,
    vehicleVIN: 'WBAXXE0XF751790',
    vehicleMake: 'BMW',
    vehicleModel: 'X5',
    milestones: [
      { id: 1, name: 'Contract Drafted', status: 'COMPLETED', date: '2023-03-01', slaDue: '2023-03-05', slaBreached: false },
      { id: 2, name: 'Owner Review', status: 'COMPLETED', date: '2023-03-07', slaDue: '2023-03-10', slaBreached: false },
      { id: 3, name: 'Dealer Review', status: 'COMPLETED', date: '2023-03-12', slaDue: '2023-03-15', slaBreached: false },
      { id: 4, name: 'Final Approval', status: 'REJECTED', date: '2023-03-18', slaDue: '2023-03-17', slaBreached: true, slaBreachReason: 'Credit check failed' },
    ],
    auditLog: [
      { timestamp: '2023-03-18T09:00:00Z', user: 'Admin User', action: 'Status Updated', details: 'Contract rejected due to credit.' },
      { timestamp: '2023-03-15T11:45:00Z', user: 'Dealer Representative', action: 'Credit Check Initiated', details: 'Experian report pulled.' },
    ],
    documents: [],
    notes: "Customer planning to reapply with co-signer.",
  },
  {
    id: 'VC005',
    title: 'Tesla Model 3 Purchase',
    owner: 'Eve Adams',
    dealer: 'EV Motors',
    status: 'EXCEPTION',
    startDate: '2023-05-01',
    endDate: '2028-05-01',
    amount: 48000,
    vehicleVIN: '5YJSA1CNXMF751790',
    vehicleMake: 'Tesla',
    vehicleModel: 'Model 3',
    milestones: [
      { id: 1, name: 'Contract Drafted', status: 'COMPLETED', date: '2023-04-01', slaDue: '2023-04-05', slaBreached: false },
      { id: 2, name: 'Owner Review', status: 'COMPLETED', date: '2023-04-08', slaDue: '2023-04-10', slaBreached: false },
      { id: 3, name: 'Dealer Review', status: 'EXCEPTION', date: null, slaDue: '2023-04-15', slaBreached: true, slaBreachReason: 'System error during upload' },
    ],
    auditLog: [
      { timestamp: '2023-04-12T10:00:00Z', user: 'Admin User', action: 'System Error', details: 'Document upload failed for dealer review.' },
    ],
    documents: [],
    notes: "Technical issue preventing dealer document upload. Escalated to IT.",
  },
];

// --- Components (defined locally for single-file output) ---

const Header = ({ onSearch, searchQuery, currentUserRole, onSwitchRole }) => {
  return (
    <header className="header">
      <div className="header-brand">
        <span role="img" aria-label="car-icon">🚗</span> Vehicle CMS
      </div>
      <div className="header-search">
        <span className="header-search-icon" role="img" aria-label="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Global search for contracts, owners, vehicles..."
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <div className="header-user-menu">
        <span>Hello, {currentUserRole}!</span>
        <select
          value={currentUserRole}
          onChange={(e) => onSwitchRole(e.target.value)}
          style={{
            padding: 'var(--spacing-xs)',
            borderRadius: 'var(--border-radius-md)',
            border: '1px solid var(--color-gray-light)',
            backgroundColor: 'var(--color-white)',
            fontSize: 'var(--font-size-sm)',
          }}
        >
          {Object.values(ROLES).map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>
    </header>
  );
};

const Breadcrumbs = ({ path, onNavigate }) => {
  return (
    <div className="breadcrumbs">
      {path.map((item, index) => (
        <React.Fragment key={index}>
          <span onClick={() => onNavigate(item.screen, item.params)}>{item.label}</span>
          {index < path.length - 1 && <span className="separator">/</span>}
        </React.Fragment>
      ))}
    </div>
  );
};

const ContractCard = ({ contract, onClick, currentUserRole }) => {
  const handleCardClick = () => {
    onClick(contract?.id);
  };

  const showActions = currentUserRole === ROLES.ADMIN || currentUserRole === ROLES.DEALER;

  return (
    <div className="card" onClick={handleCardClick}>
      <div className="card-header">
        <h3 className="card-title">{contract?.title}</h3>
        <span className={`card-status ${getStatusColorClass(contract?.status)}`}>{contract?.status.replace('_', ' ')}</span>
      </div>
      <div className="card-body">
        <p><strong>Owner:</strong> {contract?.owner}</p>
        <p><strong>Dealer:</strong> {contract?.dealer}</p>
        <p><strong>Vehicle:</strong> {contract?.vehicleMake} {contract?.vehicleModel}</p>
      </div>
      <div className="card-footer">
        <span>ID: {contract?.id}</span>
        {showActions && (
          <div className="card-actions" style={{ display: 'flex', gap: 'var(--spacing-xs)' }}>
            {/* Example of hover actions, not implemented as swipe actions for web */}
            <button
              className="button button-secondary"
              style={{ padding: 'var(--spacing-xxs) var(--spacing-sm)', fontSize: 'var(--font-size-xs)' }}
              onClick={(e) => { e.stopPropagation(); alert(`Editing ${contract?.id}`); }}
            >
              Edit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const ChartPlaceholder = ({ title, type }) => {
  return (
    <div className="chart-placeholder">
      <h3>{title}</h3>
      <div className="chart-mock">
        {type} Chart Placeholder
      </div>
      <div style={{ marginTop: 'var(--spacing-md)', fontSize: 'var(--font-size-sm)', color: 'var(--color-gray-medium)' }}>
        Real-time {type} data visualization with historical trends.
      </div>
    </div>
  );
};

const EmptyState = ({ message, onAction, actionLabel }) => (
  <div className="empty-state">
    <span className="empty-state-icon" role="img" aria-label="empty-icon">📂</span>
    <p className="empty-state-message">{message}</p>
    {onAction && actionLabel && (
      <button className="button button-primary" onClick={onAction}>{actionLabel}</button>
    )}
  </div>
);

const Dashboard = ({ contracts, currentUserRole, onViewContract, onCreateContract, onFilterChange, filters, searchQuery }) => {
  const totalContracts = contracts.length;
  const approvedContracts = contracts.filter(c => c.status === 'APPROVED').length;
  const pendingContracts = contracts.filter(c => c.status === 'PENDING').length;
  const rejectedContracts = contracts.filter(c => c.status === 'REJECTED').length;

  const [kpiData, setKpiData] = useState({
    total: totalContracts,
    approved: approvedContracts,
    pending: pendingContracts,
    rejected: rejectedContracts,
    totalTrend: 0, // 0: no change, 1: up, -1: down
    approvedTrend: 1,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time updates for KPIs
      const newTotal = contracts.length + Math.floor(Math.random() * 3) - 1; // +/- 1 or 0
      const newApproved = contracts.filter(c => c.status === 'APPROVED').length + Math.floor(Math.random() * 2) - 1;
      setKpiData(prev => ({
        total: newTotal,
        approved: newApproved,
        pending: contracts.filter(c => c.status === 'PENDING').length,
        rejected: contracts.filter(c => c.status === 'REJECTED').length,
        totalTrend: newTotal > prev.total ? 1 : (newTotal < prev.total ? -1 : 0),
        approvedTrend: newApproved > prev.approved ? 1 : (newApproved < prev.approved ? -1 : 0),
      }));
    }, 5000); // Every 5 seconds
    return () => clearInterval(interval);
  }, [contracts]);

  const getTrendIcon = (trend) => {
    if (trend === 1) return '▲';
    if (trend === -1) return '▼';
    return '—';
  };

  const getTrendClass = (trend) => {
    if (trend === 1) return 'up';
    if (trend === -1) return 'down';
    return '';
  };

  const canCreateContract = currentUserRole === ROLES.ADMIN || currentUserRole === ROLES.DEALER;

  return (
    <div>
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="dashboard-filters">
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          >
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
            <option value="EXCEPTION">Exception</option>
          </select>
          <select
            value={filters.owner}
            onChange={(e) => onFilterChange({ ...filters, owner: e.target.value })}
          >
            <option value="ALL">All Owners</option>
            {Array.from(new Set(SAMPLE_CONTRACTS.map(c => c.owner))).map(owner => (
              <option key={owner} value={owner}>{owner}</option>
            ))}
          </select>
          {canCreateContract && (
            <button className="button button-primary" onClick={onCreateContract}>
              <span role="img" aria-label="plus-icon">➕</span> Create New Contract
            </button>
          )}
        </div>
      </div>

      <div className="dashboard-kpis">
        <div className={`kpi-card ${kpiData.totalTrend !== 0 ? 'kpi-pulse' : ''}`}>
          <div className="kpi-card-title">Total Contracts</div>
          <div className="kpi-card-value">{kpiData.total}</div>
          <div className={`kpi-card-trend ${getTrendClass(kpiData.totalTrend)}`}>
            {getTrendIcon(kpiData.totalTrend)} since last update
          </div>
        </div>
        <div className={`kpi-card ${kpiData.approvedTrend !== 0 ? 'kpi-pulse' : ''}`}>
          <div className="kpi-card-title">Approved Contracts</div>
          <div className="kpi-card-value">{kpiData.approved}</div>
          <div className={`kpi-card-trend ${getTrendClass(kpiData.approvedTrend)}`}>
            {getTrendIcon(kpiData.approvedTrend)} this month
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-title">Pending Approvals</div>
          <div className="kpi-card-value">{kpiData.pending}</div>
          <div className="kpi-card-trend">
            — stable
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-title">Rejected Contracts</div>
          <div className="kpi-card-value">{kpiData.rejected}</div>
          <div className="kpi-card-trend down">
            ▼ this quarter
          </div>
        </div>
      </div>

      <div className="dashboard-charts">
        <ChartPlaceholder title="Contract Status Distribution" type="Donut" />
        <ChartPlaceholder title="Contracts Over Time" type="Line" />
        <ChartPlaceholder title="Contracts by Dealer" type="Bar" />
        <ChartPlaceholder title="Average Contract Value" type="Gauge" />
      </div>

      <h2>Recent Contracts</h2>
      {contracts.length === 0 ? (
        <EmptyState
          message="No contracts found matching your criteria."
          onAction={canCreateContract ? onCreateContract : null}
          actionLabel={canCreateContract ? "Create First Contract" : null}
        />
      ) : (
        <div className="dashboard-content-grid">
          {contracts?.map((contract) => (
            <ContractCard
              key={contract?.id}
              contract={contract}
              onClick={onViewContract}
              currentUserRole={currentUserRole}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const MilestoneTracker = ({ milestones }) => {
  if (!milestones || milestones.length === 0) {
    return <p style={{ color: 'var(--color-gray-medium)' }}>No workflow milestones defined for this contract.</p>;
  }

  const getMilestoneIndicatorClass = (status) => {
    switch (status) {
      case 'COMPLETED': return 'completed';
      case 'IN_PROGRESS': return 'in-progress';
      case 'PENDING': return 'pending';
      case 'EXCEPTION': return 'exception';
      default: return '';
    }
  };

  return (
    <div className="milestone-tracker">
      <h2>Workflow Progress</h2>
      <div className="milestone-tracker-steps">
        {milestones.map((milestone, index) => (
          <div key={milestone?.id} className="milestone-step">
            <div className={`milestone-indicator ${getMilestoneIndicatorClass(milestone?.status)}`}>
              {milestone?.status === 'COMPLETED' ? '✓' : index + 1}
            </div>
            <div className="milestone-content">
              <div className="milestone-title">{milestone?.name} <span className={`card-status ${getStatusColorClass(milestone?.status)}`} style={{marginLeft: 'var(--spacing-xs)', fontSize: 'var(--font-size-xs)'}}>{milestone?.status.replace('_', ' ')}</span></div>
              <div className={`milestone-details ${milestone?.slaBreached ? 'sla-breached' : ''}`}>
                {milestone?.date ? `Completed: ${formatDate(milestone?.date)}` : `Due: ${formatDate(milestone?.slaDue)}`}
                {milestone?.slaBreached && (
                  <span style={{marginLeft: 'var(--spacing-xs)'}} role="img" aria-label="alert">🚨 SLA Breached: {milestone?.slaBreachReason || 'Reason not specified.'}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AuditFeed = ({ auditLog, currentUserRole }) => {
  // RBAC for audit logs: only Admin can see full details, others see summary
  const displayFullDetails = currentUserRole === ROLES.ADMIN;

  if (!auditLog || auditLog.length === 0) {
    return <p style={{ color: 'var(--color-gray-medium)' }}>No audit entries found for this contract.</p>;
  }

  return (
    <div className="detail-audit-feed">
      <h2>News / Audit Feed</h2>
      <div className="audit-log-entries">
        {auditLog
          ?.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .map((entry, index) => (
            <div key={index} className="audit-entry">
              <div className="audit-timestamp">
                {formatDate(entry?.timestamp)} <br />
                {new Date(entry?.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="audit-details">
                <strong>{entry?.user}</strong> {entry?.action}
                {displayFullDetails && entry?.details && `: ${entry?.details}`}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};


const ContractDetail = ({ contract, onBack, currentUserRole, onEditContract, onApproveContract, onRejectContract }) => {
  if (!contract) {
    return <EmptyState message="Contract not found." onAction={onBack} actionLabel="Go Back to Dashboard" />;
  }

  const canEdit = currentUserRole === ROLES.ADMIN || currentUserRole === ROLES.DEALER;
  const canApprove = currentUserRole === ROLES.ADMIN || currentUserRole === ROLES.DEALER; // Example: Admin/Dealer for approval
  const canReject = currentUserRole === ROLES.ADMIN || currentUserRole === ROLES.DEALER;

  return (
    <div className="detail-view">
      <div className="detail-header">
        <div className="detail-header-left">
          <Breadcrumbs path={[{ label: 'Dashboard', screen: 'DASHBOARD' }, { label: contract?.id, screen: 'DETAIL', params: { id: contract?.id } }]} onNavigate={(screen, params) => onBack(screen, params)} />
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
            {contract?.title}
            <span className={`card-status ${getStatusColorClass(contract?.status)}`}>{contract?.status.replace('_', ' ')}</span>
          </h1>
        </div>
        <div className="detail-actions">
          {canEdit && (
            <button className="button button-secondary" onClick={() => onEditContract(contract?.id)}>
              <span role="img" aria-label="edit-icon">✍️</span> Edit
            </button>
          )}
          {canApprove && contract?.status === 'PENDING' && (
            <button className="button button-primary" onClick={() => onApproveContract(contract?.id)}>
              <span role="img" aria-label="approve-icon">✅</span> Approve
            </button>
          )}
          {canReject && (contract?.status === 'PENDING' || contract?.status === 'IN_PROGRESS') && (
            <button className="button button-danger" onClick={() => onRejectContract(contract?.id)}>
              <span role="img" aria-label="reject-icon">❌</span> Reject
            </button>
          )}
          <button className="button button-secondary" onClick={onBack}>
            <span role="img" aria-label="back-icon">↩️</span> Back
          </button>
        </div>
      </div>

      <div className="detail-content">
        <div className="detail-main-info">
          <div className="detail-summary-section">
            <h2>Contract Summary</h2>
            <div className="summary-grid">
              <div className="summary-item">
                <span className="summary-item-label">Contract ID</span>
                <span className="summary-item-value">{contract?.id}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Owner</span>
                <span className="summary-item-value">{contract?.owner}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Dealer</span>
                <span className="summary-item-value">{contract?.dealer}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Status</span>
                <span className={`card-status ${getStatusColorClass(contract?.status)}`}>{contract?.status.replace('_', ' ')}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Start Date</span>
                <span className="summary-item-value">{formatDate(contract?.startDate)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">End Date</span>
                <span className="summary-item-value">{formatDate(contract?.endDate)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Amount</span>
                <span className="summary-item-value">{formatCurrency(contract?.amount)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Vehicle Make</span>
                <span className="summary-item-value">{contract?.vehicleMake}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Vehicle Model</span>
                <span className="summary-item-value">{contract?.vehicleModel}</span>
              </div>
              <div className="summary-item">
                <span className="summary-item-label">Vehicle VIN</span>
                <span className="summary-item-value">{contract?.vehicleVIN}</span>
              </div>
            </div>
          </div>

          <MilestoneTracker milestones={contract?.milestones} />

          <div className="detail-documents">
            <h2>Related Documents</h2>
            {contract?.documents && contract.documents.length > 0 ? (
              <div className="documents-list">
                {contract.documents.map((doc, index) => (
                  <div key={index} className="document-item">
                    <a href={doc?.url} target="_blank" rel="noopener noreferrer">
                      <span role="img" aria-label="document-icon">📄</span> {doc?.name}
                    </a>
                    <span className="document-meta">Uploaded by {doc?.uploadedBy} on {formatDate(doc?.date)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-gray-medium)' }}>No documents uploaded for this contract.</p>
            )}
          </div>

          <div className="detail-notes">
            <h2>Notes</h2>
            <p>{contract?.notes || 'No additional notes.'}</p>
          </div>
        </div>

        <div className="detail-sidebar">
          <AuditFeed auditLog={contract?.auditLog} currentUserRole={currentUserRole} />
        </div>
      </div>
    </div>
  );
};

const ContractForm = ({ contract, onSave, onCancel, currentUserRole, isNew }) => {
  const [formData, setFormData] = useState(
    contract || {
      id: generateUniqueId(),
      title: '',
      owner: '',
      dealer: '',
      status: 'PENDING',
      startDate: '',
      endDate: '',
      amount: '',
      vehicleVIN: '',
      vehicleMake: '',
      vehicleModel: '',
      milestones: [],
      auditLog: [],
      documents: [],
      notes: '',
    }
  );
  const [errors, setErrors] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    if (errors[name]) { // Clear error on change
      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e) => {
    setUploadedFiles((prevFiles) => [...prevFiles, ...Array.from(e.target.files)]);
  };

  const handleRemoveFile = (fileName) => {
    setUploadedFiles((prevFiles) => prevFiles.filter((file) => file.name !== fileName));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title) newErrors.title = 'Title is mandatory.';
    if (!formData.owner) newErrors.owner = 'Owner is mandatory.';
    if (!formData.dealer) newErrors.dealer = 'Dealer is mandatory.';
    if (!formData.startDate) newErrors.startDate = 'Start Date is mandatory.';
    if (!formData.endDate) newErrors.endDate = 'End Date is mandatory.';
    if (new Date(formData.startDate) > new Date(formData.endDate)) newErrors.endDate = 'End Date cannot be before Start Date.';
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) newErrors.amount = 'Valid amount is mandatory.';
    if (!formData.vehicleMake) newErrors.vehicleMake = 'Vehicle Make is mandatory.';
    if (!formData.vehicleModel) newErrors.vehicleModel = 'Vehicle Model is mandatory.';
    if (!formData.vehicleVIN) newErrors.vehicleVIN = 'Vehicle VIN is mandatory.';
    // Add more field-level validations as needed

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const newDocuments = uploadedFiles.map(file => ({
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file), // Mock URL
        uploadedBy: currentUserRole,
        date: new Date().toISOString().split('T')[0],
      }));
      onSave({ ...formData, documents: [...(contract?.documents || []), ...newDocuments] }, isNew);
    } else {
      alert('Please correct the form errors.');
    }
  };

  // Auto-populate example: If owner is selected, auto-fill some default notes or dealer relationship (simplified for mock)
  useEffect(() => {
    if (formData.owner === 'Alice Smith' && isNew) {
      setFormData(prev => ({ ...prev, notes: 'VIP customer, ensure smooth process.' }));
    } else if (formData.owner === 'Bob Johnson' && isNew) {
      setFormData(prev => ({ ...prev, dealer: 'Truck World' }));
    }
  }, [formData.owner, isNew]);

  const formTitle = isNew ? 'Create New Contract' : `Edit Contract: ${formData.title}`;

  return (
    <div className="form-container">
      <h1>{formTitle}</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="title">Contract Title <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="owner">Vehicle Owner <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="text"
              id="owner"
              name="owner"
              value={formData.owner}
              onChange={handleInputChange}
              required
            />
            {errors.owner && <span className="error-message">{errors.owner}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="dealer">Dealership <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="text"
              id="dealer"
              name="dealer"
              value={formData.dealer}
              onChange={handleInputChange}
              required
            />
            {errors.dealer && <span className="error-message">{errors.dealer}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              disabled={!isNew && currentUserRole !== ROLES.ADMIN} // Status editable only by Admin for existing contracts
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="EXCEPTION">Exception</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="startDate">Start Date <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={formData.startDate}
              onChange={handleInputChange}
              required
            />
            {errors.startDate && <span className="error-message">{errors.startDate}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="endDate">End Date <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={formData.endDate}
              onChange={handleInputChange}
              required
            />
            {errors.endDate && <span className="error-message">{errors.endDate}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="amount">Contract Amount <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              min="0.01"
              step="0.01"
              required
            />
            {errors.amount && <span className="error-message">{errors.amount}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="vehicleMake">Vehicle Make <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="text"
              id="vehicleMake"
              name="vehicleMake"
              value={formData.vehicleMake}
              onChange={handleInputChange}
              required
            />
            {errors.vehicleMake && <span className="error-message">{errors.vehicleMake}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="vehicleModel">Vehicle Model <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="text"
              id="vehicleModel"
              name="vehicleModel"
              value={formData.vehicleModel}
              onChange={handleInputChange}
              required
            />
            {errors.vehicleModel && <span className="error-message">{errors.vehicleModel}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="vehicleVIN">Vehicle VIN <span style={{ color: 'var(--status-rejected-border)' }}>*</span></label>
            <input
              type="text"
              id="vehicleVIN"
              name="vehicleVIN"
              value={formData.vehicleVIN}
              onChange={handleInputChange}
              required
            />
            {errors.vehicleVIN && <span className="error-message">{errors.vehicleVIN}</span>}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
            ></textarea>
          </div>

          <div className="form-field form-field-full">
            <label>Upload Documents</label>
            <div className="file-upload-area">
              <input type="file" multiple onChange={handleFileChange} id="file-upload" />
              <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'block', padding: 'var(--spacing-md)' }}>
                <span role="img" aria-label="upload-icon">⬆️</span> Drag &amp; drop files here or click to browse
              </label>
            </div>
            {uploadedFiles.length > 0 && (
              <div className="uploaded-files-list">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="uploaded-file-item">
                    <span>{file.name}</span>
                    <button type="button" onClick={() => handleRemoveFile(file.name)}>
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="button button-primary">
            {isNew ? 'Create Contract' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};


// --- Main App Component ---
function App() {
  const [view, setView] = useState({ screen: 'DASHBOARD', params: {} });
  const [currentUserRole, setCurrentUserRole] = useState(ROLES.ADMIN); // Default role
  const [contracts, setContracts] = useState(SAMPLE_CONTRACTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ status: 'ALL', owner: 'ALL' });

  // Handlers
  const handleViewContract = (contractId) => {
    setView({ screen: 'DETAIL', params: { id: contractId } });
  };

  const handleBack = () => {
    setView({ screen: 'DASHBOARD', params: {} });
  };

  const handleCreateNewContract = () => {
    setView({ screen: 'CREATE_EDIT_FORM', params: { isNew: true } });
  };

  const handleEditContract = (contractId) => {
    setView({ screen: 'CREATE_EDIT_FORM', params: { id: contractId, isNew: false } });
  };

  const handleSaveContract = (updatedContract, isNew) => {
    if (isNew) {
      setContracts((prevContracts) => [
        {
          ...updatedContract,
          auditLog: [{ timestamp: new Date().toISOString(), user: currentUserRole, action: 'Contract Created', details: 'New contract initiated.' }],
          milestones: [{ id: 1, name: 'Contract Drafted', status: 'COMPLETED', date: new Date().toISOString().split('T')[0], slaDue: '', slaBreached: false }],
        },
        ...prevContracts,
      ]);
      alert('Contract created successfully!');
    } else {
      setContracts((prevContracts) =>
        prevContracts.map((contract) =>
          contract.id === updatedContract.id
            ? {
                ...updatedContract,
                auditLog: [...(contract?.auditLog || []), { timestamp: new Date().toISOString(), user: currentUserRole, action: 'Contract Updated', details: 'Contract details modified.' }],
              }
            : contract
        )
      );
      alert('Contract updated successfully!');
    }
    setView({ screen: 'DASHBOARD', params: {} });
  };

  const handleApproveContract = (contractId) => {
    setContracts((prevContracts) =>
      prevContracts.map((contract) =>
        contract.id === contractId
          ? {
              ...contract,
              status: 'APPROVED',
              milestones: contract?.milestones?.map(m =>
                m.name === 'Final Approval' ? { ...m, status: 'COMPLETED', date: new Date().toISOString().split('T')[0] } : m
              ),
              auditLog: [...(contract?.auditLog || []), { timestamp: new Date().toISOString(), user: currentUserRole, action: 'Status Updated', details: 'Contract approved.' }],
            }
          : contract
      )
    );
    alert('Contract approved!');
    setView({ screen: 'DASHBOARD', params: {} });
  };

  const handleRejectContract = (contractId) => {
    setContracts((prevContracts) =>
      prevContracts.map((contract) =>
        contract.id === contractId
          ? {
              ...contract,
              status: 'REJECTED',
              milestones: contract?.milestones?.map(m =>
                m.name === 'Final Approval' ? { ...m, status: 'REJECTED', date: new Date().toISOString().split('T')[0] } : m
              ),
              auditLog: [...(contract?.auditLog || []), { timestamp: new Date().toISOString(), user: currentUserRole, action: 'Status Updated', details: 'Contract rejected.' }],
            }
          : contract
      )
    );
    alert('Contract rejected!');
    setView({ screen: 'DASHBOARD', params: {} });
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSwitchRole = (newRole) => {
    setCurrentUserRole(newRole);
    // Optionally reset view or clear filters when role changes
    setView({ screen: 'DASHBOARD', params: {} });
  };

  // Filtered and searched contracts
  const filteredAndSearchedContracts = contracts.filter((contract) => {
    const matchesSearch = contract?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract?.owner?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract?.dealer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract?.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract?.vehicleMake?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract?.vehicleModel?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filters.status === 'ALL' || contract?.status === filters.status;
    const matchesOwner = filters.owner === 'ALL' || contract?.owner === filters.owner;

    // RBAC for record-level security: Vehicle Owners only see their contracts
    if (currentUserRole === ROLES.VEHICLE_OWNER) {
      return matchesSearch && matchesStatus && matchesOwner && contract?.owner === 'Alice Smith'; // Example: Alice Smith is the current owner logged in.
    }

    return matchesSearch && matchesStatus && matchesOwner;
  });

  const currentContract = contracts.find((c) => c.id === view.params.id);

  return (
    <div className="app">
      <Header
        onSearch={handleSearch}
        searchQuery={searchQuery}
        currentUserRole={currentUserRole}
        onSwitchRole={handleSwitchRole}
      />
      <main className="app-main">
        {view.screen === 'DASHBOARD' && (
          <Dashboard
            contracts={filteredAndSearchedContracts}
            currentUserRole={currentUserRole}
            onViewContract={handleViewContract}
            onCreateContract={handleCreateNewContract}
            onFilterChange={handleFilterChange}
            filters={filters}
            searchQuery={searchQuery}
          />
        )}
        {view.screen === 'DETAIL' && (
          <ContractDetail
            contract={currentContract}
            onBack={handleBack}
            currentUserRole={currentUserRole}
            onEditContract={handleEditContract}
            onApproveContract={handleApproveContract}
            onRejectContract={handleRejectContract}
          />
        )}
        {view.screen === 'CREATE_EDIT_FORM' && (
          <ContractForm
            contract={view.params.isNew ? null : currentContract}
            onSave={handleSaveContract}
            onCancel={handleBack}
            currentUserRole={currentUserRole}
            isNew={view.params.isNew}
          />
        )}
      </main>
    </div>
  );
}

export default App;
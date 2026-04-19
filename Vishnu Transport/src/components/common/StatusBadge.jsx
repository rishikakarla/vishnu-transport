import React from 'react';
import { Clock, CheckCircle, XCircle, Bus, AlertCircle } from 'lucide-react';

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    icon: Clock,
    className: 'badge badge-pending',
  },
  coordinator_approved: {
    label: 'Coordinator Approved',
    icon: CheckCircle,
    className: 'badge bg-blue-100 text-blue-800',
  },
  coordinator_rejected: {
    label: 'Coordinator Rejected',
    icon: XCircle,
    className: 'badge badge-rejected',
  },
  accounts_approved: {
    label: 'Payment Verified',
    icon: CheckCircle,
    className: 'badge bg-teal-100 text-teal-800',
  },
  accounts_rejected: {
    label: 'Payment Rejected',
    icon: XCircle,
    className: 'badge badge-rejected',
  },
  seat_allotted: {
    label: 'Seat Allotted',
    icon: Bus,
    className: 'badge badge-allotted',
  },
  cancelled: {
    label: 'Cancelled',
    icon: AlertCircle,
    className: 'badge badge-info',
  },
  // Payment statuses
  verified: {
    label: 'Verified',
    icon: CheckCircle,
    className: 'badge badge-approved',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    className: 'badge badge-rejected',
  },
  partial: {
    label: 'Partial',
    icon: AlertCircle,
    className: 'badge bg-orange-100 text-orange-800',
  },
};

const StatusBadge = ({ status, showIcon = true }) => {
  const config = STATUS_CONFIG[status] || { label: status, icon: AlertCircle, className: 'badge badge-info' };
  const Icon = config.icon;

  return (
    <span className={config.className}>
      {showIcon && <Icon className="w-3 h-3" />}
      {config.label}
    </span>
  );
};

export default StatusBadge;
